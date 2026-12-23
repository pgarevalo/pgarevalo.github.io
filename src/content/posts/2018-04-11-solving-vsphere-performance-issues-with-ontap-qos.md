---
title: "Solving vSphere Performance Issues with ONTAP QoS"
date: 2018-04-11
description: "A use case for ONTAP Quality of Service (QoS) when troubleshooting performance issues on a VMware vSphere virtual machine running over NFS."
summary: "A use case for ONTAP Quality of Service (QoS) when troubleshooting performance issues on a VMware vSphere virtual machine running over NFS."
categories: ["Storage", "Virtualization"]
tags: ["ontap", "qos", "vsphere", "nfs", "performance"]
---

In virtualized IT infrastructures, virtual machines share the physical resources of their host servers (CPU, RAM, network, and disk). When hypervisors connect to external storage arrays, those external storage resources are shared as well—including NICs or HBAs, switches, and volumes or LUNs. If one virtual machine increases its consumption of a shared physical resource, other virtual machines sharing that resource can suffer performance degradation due to congestion, typically manifesting as increased latency.

A very common architecture combines VMware vSphere virtualization with NetApp ONTAP storage over NFS. In this setup, the virtual disks (`vmdk` files) of each virtual machine are stored as files inside an ONTAP volume.

![](/img/Solucion-de-problema-de-rendimiento-de-vsphere-con-qos-de-ontap-001.png)

A "noisy neighbor" scenario—where a single virtual machine consumes excessive storage IOPS and degrades performance for other VMs sharing the same storage—can sometimes be difficult to diagnose. NetApp [OnCommand Insight](https://www.netapp.com/us/products/data-infrastructure-management/oncommand-insight-bi.aspx) is an ideal tool for these situations, among others. Below is an example correlating a latency spike on one virtual machine with an IOPS surge from another virtual machine.

![](/img/Solucion-de-problema-de-rendimiento-de-vsphere-con-qos-de-ontap-002.png)

Without OnCommand Insight—once you have identified the volume receiving the heavy workload, for example using [OnCommand Performance Manager](https://www.netapp.com/us/products/management-software/performance-manager.aspx)—you can still diagnose and resolve the issue manually with a bit more effort. Below are the steps to detect and remediate the problem. For this demonstration, [IOmeter](http://www.iometer.org) was run on a SQL Server VM to generate load against a virtual disk residing on an ONTAP NFS volume.

![](/img/Solucion-de-problema-de-rendimiento-de-vsphere-con-qos-de-ontap-003.png)

### Detection

Using the `qos statistics` command, you can view a summary of system performance. Since this is a lab example, there are no other significant workloads running.

```shell
cluster1::> qos statistics performance show -refresh-display true

Policy Group             IOPS      Throughput    Latency Is Adaptive?
-------------------- -------- --------------- ---------- ------------
-total-                   964       29.76MB/s   496.00us -
User-Best-Effort          952       29.76MB/s   503.00us false
_System-Work                7        2.71KB/s        0ms false
_System-Best-Effort         5           0KB/s        0ms false
```

Knowing which NFS volume is affected, use the `statistics top file` command to see the busiest files on the node owning that volume:

```shell
cluster1::> statistics top file show -node cluster1-01

cluster1 : 4/11/2018 07:23:41
*Estimated
     Total
      IOPS        Node Vserver Volume File
---------- ----------- ------- ------ ----------------------------------------------------------------------
       875 cluster1-01    svm1   nfs1 /Svr2012-SQL1/Svr2012-SQL1-flat.vmdk
       73 cluster1-01    svm1   nfs1 /Svr2016/Svr2016-flat.vmdk
       45 cluster1-01    svm1   nfs1 /Svr2012-1/Svr2012-1-flat.vmdk       
       11 cluster1-01    svm1   nfs1 /CentOS-1/CentOS-1-flat.vmdk
```

From the output above, one virtual disk clearly generates far more load than the rest, at 875 IOPS. Next, create a new QoS policy group to gather detailed metrics for this workload, setting a high ceiling of 20,000 IOPS—well above its current load:

```shell
cluster1::> qos policy-group create -policy-group svm1-sql -vserver svm1 -max-throughput 20000

cluster1::> qos policy-group show
Name             Vserver     Class        Wklds Throughput
---------------- ----------- ------------ ----- ------------
svm1-sql         svm1        user-defined 0     0-20000IOPS
```

Apply the newly created QoS policy group to the virtual disk file:

```shell
cluster1::> volume file modify -vserver svm1 -volume nfs1 -file "/Svr2012-SQL1/Svr2012-SQL1-flat.vmdk" -qos-policy-group svm1-sql
```

Running `qos statistics` again now isolates the metrics for the configured QoS policy group:

```shell
cluster1::> qos statistics performance show -refresh-display true
 Policy Group             IOPS      Throughput    Latency Is Adaptive?
-------------------- -------- --------------- ---------- ------------
-total-                  1000       30.82MB/s   507.00us -
svm1-sql                  986       30.82MB/s   512.00us false
_System-Work                5           0KB/s        0ms false
_System-Best-Effort         5           0KB/s        0ms false
User-Best-Effort            4        0.22KB/s   436.00us false
```

You can also inspect the latency breakdown per workload to see which layer is contributing to latency. Notice how the latency for the `svm1-sql` policy group comes from the `Network`, `Data`, and `Disk` columns:

```shell
cluster1::> qos statistics latency show -refresh-display true
Policy Group            Latency    Network    Cluster       Data       Disk        QoS      NVRAM      Cloud
-------------------- ---------- ---------- ---------- ---------- ---------- ---------- ---------- ----------
-total-                475.00us   108.00us        0ms   147.00us   220.00us        0ms        0ms        0ms
User-Best-Effort       787.00us   598.00us        0ms   176.00us        0ms        0ms    13.00us        0ms
svm1-sql               473.00us   105.00us        0ms   147.00us   221.00us        0ms        0ms        0ms
```

### Solution

Once the source of the problem is identified, you can prevent that VM's workload from impacting other VMs by capping the IOPS for its virtual disk, preventing storage congestion and restoring performance for the remaining servers.

To do this, simply modify the QoS policy group and lower its ceiling to a maximum of 200 IOPS:

```shell
cluster1::> qos policy-group modify -policy-group svm1-sql -max-throughput 200
```

Immediately, IOmeter reflects the reduced load on the virtual disk:

![](/img/Solucion-de-problema-de-rendimiento-de-vsphere-con-qos-de-ontap-004.png)

Using `qos statistics` again, you can see that the IOPS for this workload have been throttled, slowing its access and consequently increasing its latency:

```shell
cluster1::> qos statistics performance show -refresh-display true

Policy Group             IOPS      Throughput    Latency Is Adaptive?
-------------------- -------- --------------- ---------- ------------
-total-                   312        6.73MB/s     3.01ms -
svm1-sql                  215        6.73MB/s     4.32ms false
_System-Work               95        3.92KB/s   105.00us false
User-Best-Effort            2        0.14KB/s   173.00us false
```

Finally, checking the latency breakdown confirms that the latency for `svm1-sql` is now primarily coming from the `QoS` column:

```shell
cluster1::> qos statistics latency show -refresh-display true
Policy Group            Latency    Network    Cluster       Data       Disk        QoS      NVRAM      Cloud
-------------------- ---------- ---------- ---------- ---------- ---------- ---------- ---------- ----------
-total-                  4.27ms   113.00us        0ms   172.00us   342.00us     3.64ms        0ms        0ms
svm1-sql                 4.28ms   113.00us        0ms   172.00us   342.00us     3.65ms        0ms        0ms
User-Best-Effort       115.00us    70.00us        0ms    45.00us        0ms        0ms        0ms        0ms
```
