---
title: "My First Docker Volume Plugin with ONTAP"
date: 2017-12-26
description: "How to install the NetApp Docker Volume Plugin, verify the prerequisites on ONTAP storage arrays, and run a basic NFS example."
summary: "How to install the NetApp Docker Volume Plugin, verify the prerequisites on ONTAP storage arrays, and run a basic NFS example."
categories: ["Containers", "Storage"]
tags: ["docker", "netapp", "ontap", "nfs", "storage"]
---

The container platform [Docker](https://www.docker.com/) supports integrating volumes with external data storage systems, enabling persistent data through [volume plugins](https://docs.docker.com/engine/extend/plugins_volume/).

There is a volume plugin for [NetApp](https://store.docker.com/plugins/netapp-docker-volume-plugin-ndvp) ONTAP, E-Series, and SolidFire storage arrays. This plugin is open source, and its code is available on [GitHub](https://github.com/NetApp/netappdvp).

### Installation

The first step is installing Docker on your operating system. The procedure for each platform is detailed in the official Docker [documentation](https://docs.docker.com/engine/installation/). On Fedora, you can install it with:

```shell
$ yum install docker
```

Before integrating the Docker plugin with ONTAP, it is always a good idea to verify that Docker works with a simple [Hello World](https://hub.docker.com/_/hello-world/) container and to test [mounting an NFS volume](https://library.netapp.com/ecm/ecm_download_file/ECMLP2495188) from the ONTAP array you plan to use.

### Prerequisites

To delegate volume management to applications, the storage administrator only needs to verify the following on the ONTAP array once:

- A user with the required permissions exists and is enabled on the SVM (Storage Virtual Machine):

```shell
cluster1::> security login show -vserver svm1 -user-or-group-name vsadmin

                             Authentication             Acct   Is-Nsswitch
User/Group Name  Application Method    Role Name        Locked Group
---------------- ----------- --------- ---------------- ------ -----------
vsadmin          http        password  vsadmin          no     no
vsadmin          ontapi      password  vsadmin          no     no
vsadmin          ssh         password  vsadmin          no     no
```

- The target SVM has a management LIF (Logical Interface) and a data LIF:

```shell
cluster1::> network interface show -vserver svm1 -fields address,data-protocol,firewall-policy

vserver lif                     data-protocol address       firewall-policy
------- ----------------------- ------------- ------------- ---------------
svm1    svm1_admin_lif1         none          192.168.0.130 mgmt
svm1    svm1_cifs_nfs_lif1      nfs,cifs      192.168.0.135 data
```

- Existing volumes and the applied NFS export policy are properly configured:

```shell
cluster1::> volume show -vserver svm1 -fields junction-path, policy

vserver volume            policy  junction-path
------- ----------------- ------- ------------------
svm1    svm1_root         default /
```

- The applied export policy includes the necessary rules to allow mounting NFS volumes:

```shell
cluster1::> export-policy rule show -vserver svm1 -policyname default
             Policy          Rule    Access   Client                RO
Vserver      Name            Index   Protocol Match                 Rule
------------ --------------- ------  -------- --------------------- ---------
svm1         default         1       nfs      0.0.0.0/0             any
```

### Example

Next, as described in the NetApp volume plugin [documentation](http://netappdvp.readthedocs.io/en/latest/quick_start.html), create the working directory for the plugin and a [JSON](https://en.wikipedia.org/wiki/JSON) configuration file:

```shell
$ mkdir /etc/netappdvp

$ cat << EOF > /etc/netappdvp/config.json
{
    "version": 1,
    "storageDriverName": "ontap-nas",
    "managementLIF": "192.168.0.101",
    "dataLIF": "192.168.0.135",
    "svm": "svm1",
    "username": "admin",
    "password": "Netapp1!",
    "aggregate": "aggr1_01"
}
EOF
```

Now you can install the NetApp plugin as shown below:

```shell
$ docker plugin install netapp/ndvp-plugin:17.07 --alias netapp --grant-all-permissions
```

Verify that the plugin is enabled and healthy with the following command:

```shell
$ docker plugin ls
ID                  NAME                DESCRIPTION                          ENABLED
0f7575ad513c        netapp:latest       nDVP - NetApp Docker Volume Plugin   true
```

Now create a volume using the configuration defined in the JSON file:

```shell
docker volume create -d netapp --name my_data -o size=10g
```

You can list the existing volumes:

```shell
$ docker volume ls
DRIVER              VOLUME NAME
netapp:latest       my_data
```

And inspect the details of a specific volume:

```shell
$ docker volume inspect my_data
[
    {
        "CreatedAt": "0001-01-01T00:00:00Z",
        "Driver": "netapp:latest",
        "Labels": {},
        "Mountpoint": "/var/lib/docker/plugins/0f7575ad513c26bb75843bd7650dfa2d90cb083e1136e5a716de71093b3566f9/rootfs",
        "Name": "my_data",
        "Options": {
            "size": "10g"
        },
        "Scope": "global",
        "Status": {
            "Snapshots": null
        }
    }
]
```

From the ONTAP array, you can verify that the volume was provisioned properly:

```shell
cluster1::> volume show -vserver svm1 -volume *my_data*
Vserver   Volume       Aggregate    State      Type       Size  Available Used%
--------- ------------ ------------ ---------- ---- ---------- ---------- -----
svm1      netappdvp_my_data aggr1_01 online    RW         10GB     9.50GB    5%
```

Once the persistent volume has been created on the ONTAP array, you can run one or more containers mounting this persistent volume across one or multiple hosts.

In the example below, a container is launched using the newly created volume mounted at `/data`. We can verify that the volume is mounted from inside the container:

```shell
$ docker run -it --name mycont -v my_data:/data busybox /bin/sh

$ mount | grep my_data
192.168.0.135:/netappdvp_my_data on /data type nfs (rw,relatime,vers=3,rsize=65536,wsize=65536,namlen=255,hard,proto=tcp,timeo=600,retrans=2,sec=sys,mountaddr=192.168.0.135,mountvers=3,mountport=635,mountproto=udp,local_lock=none,addr=192.168.0.135)
```
