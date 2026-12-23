---
title: "ONTAP as a DR Solution for a Docker Web Server"
date: 2019-02-18
description: "Use case for deploying ONTAP on AWS for disaster recovery of a Docker container-based web server."
summary: "Use case for deploying ONTAP on AWS for disaster recovery of a Docker container-based web server."
categories: ["Storage", "Containers"]
tags: ["ontap", "aws", "docker", "snapmirror", "disaster-recovery"]
---

One of the many use cases for Cloud Volumes ONTAP is the ability to run the same ONTAP storage system in the public cloud that you already have on-premises. Using it for disaster recovery helps reduce costs, since the public cloud storage system only needs to be powered on while the daily replication is running.

An architecture combining containers and ONTAP decouples the application layer from the data layer, allowing you to separate the lifecycle of both.

### Running a Web Server with Persistent Storage on an ONTAP Volume

In this simple example, an on-premises ONTAP storage array provides a volume where the content of a web service will be stored over NFS.

```shell
clusterlab::> volume show  -volume vol_website
Vserver   Volume       Aggregate    State      Type       Size  Available Used%
--------- ------------ ------------ ---------- ---- ---------- ---------- -----
capacity_server vol_website aggr_n4_DL_Data online RW      1GB    972.6MB    5%
```

From the Linux server, mount the NFS share and create a simple HTML page.

```shell
[root@docker]# mkdir -p /mnt/mi_website
[root@docker]# mount -t nfs 10.67.216.20:/vol_website /mnt/mi_website/

[root@vm-docker2 mi_website]# vi /mnt/mi_website/index.html
<html>
<body>
Hola !!! Esta es mi website
</body>
</html>
```

Start the web service using an Apache container, mapping the web content directory to the persistent volume hosted on ONTAP.

```shell
[root@docker]# docker run -dit --name mi_website -p 8080:80 -v /mnt/mi_website/:/usr/local/apache2/htdocs/ httpd

Unable to find image 'httpd:latest' locally
latest: Pulling from library/httpd
6ae821421a7d: Pull complete
0ceda4df88c8: Pull complete
24f08eb4db68: Pull complete
c3c78f43bd0f: Pull complete
bd71aacd8d1e: Pull complete
Digest: sha256:d12c036427f436978f2d4397ad2bd6b5b8f7b03003b7a1da084eb228ef25b7d2
Status: Downloaded newer image for httpd:latest
a4d54577c05abfd9d8c5e3bfb2a1339598f3079295b264e901293f679eb7578d
```

```shell
[root@docker]# docker ps
CONTAINER ID        IMAGE               COMMAND              CREATED             STATUS              PORTS                  NAMES
a4d54577c05a        httpd               "httpd-foreground"   10 seconds ago      Up 9 seconds        0.0.0.0:8080->80/tcp   mi_website
```

You can verify that the web content is accessible on the appropriate port.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-001.png)

### Replicating the Web Service Data

Because the application is decoupled from the data using Docker, you only need to replicate the data to another system. After [deploying AWS Cloud Volumes ONTAP](/posts/2019-01-29-deploying-aws-cloud-volumes-ontap/), we will use this system together with ONTAP's efficient SnapMirror replication technology.

In OnCommand Cloud Manager, add the on-premises ONTAP system. To do this, you must first have a VPN or Direct Connect link established between your physical network and the AWS VPC.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-002.png)

Select a physical ONTAP system.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-003.png)

Specify the cluster management IP address and access credentials.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-004.png)

OnCommand Cloud Manager discovers and catalogs the physical ONTAP storage system.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-005.png)

To replicate data from a private cloud to a public cloud, simply drag and drop one environment onto the other.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-006.png)

From here, complete the required information through the wizard. Next, select the replication IP addresses (LIFs) to use.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-007.png)

Select the volume or volumes you want to replicate.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-008.png)

Choose the disk type where the replicated volume will be stored.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-009.png)

Set the replication transfer rate limit.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-010.png)

Select the replication policy.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-011.png)

Configure the replication schedule.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-012.png)

Review the configuration and confirm.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-013.png)

Once replication completes, the data between the private cloud and the public cloud will be synchronized.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-014.png)

You can then inspect the details of the replicated data.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-015.png)

### Replicating the Web Service Application

To deliver the service from AWS, you need to bring the application and the data together. Once the data is replicated, Docker makes replicating the application straightforward. Start by launching a Linux instance from an AWS AMI.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-016.png)

Once the instance is running, check its Security Group.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-017.png)

Allow access to the ports required by the application—in this example, the web service port and SSH for management.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-018.png)

### Running the Replicated Service on AWS

After verifying the NFS export policy on Cloud Volumes ONTAP, connect to the AWS Linux instance, mount the replicated volume, and inspect the application content.

```shell
[root@ip-172-30-14-247 ~]# mkdir -p /mnt/mi_website
# Hay que crear/modificar los export policy
[root@ip-172-30-14-247 ~]# mount -t nfs 172.30.14.246:/vol_website /mnt/mi_website/
[root@ip-172-30-14-247 ~]# cat /mnt/mi_website/index.html
<html>
<body>
Hola !!! Esta es mi mi_website
</body>
</html>
```

Using the exact same command that launches the web container on-premises, start the web container on AWS.

```shell
[root@ip-172-30-14-247 ~]# docker run -dit --name mi_website -p 8080:80 -v /mnt/mi_website/:/usr/local/apache2/htdocs/ httpd
Unable to find image 'httpd:latest' locally
latest: Pulling from library/httpd
6ae821421a7d: Pull complete
0ceda4df88c8: Pull complete
24f08eb4db68: Pull complete
c3c78f43bd0f: Pull complete
bd71aacd8d1e: Pull complete
Digest: sha256:d12c036427f436978f2d4397ad2bd6b5b8f7b03003b7a1da084eb228ef25b7d2
Status: Downloaded newer image for httpd:latest
5bcda071f7773f68865fb6a703af5490e3b8504ec6ba4a045aa4f60f57b25417


[root@ip-172-30-14-247 ~]# docker ps
CONTAINER ID        IMAGE               COMMAND              CREATED             STATUS              PORTS                  NAMES
5bcda071f777        httpd               "httpd-foreground"   15 seconds ago      Up 14 seconds       0.0.0.0:8080->80/tcp   mi_website
```

This allows you to serve the same application with the same data efficiently.

![](/img/ONTAP-as-a-DR-para-servidor-web-en-docker-019.png)
