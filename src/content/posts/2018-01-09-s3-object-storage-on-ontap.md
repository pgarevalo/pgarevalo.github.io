---
title: "S3 Object Storage on ONTAP"
date: 2018-01-09
description: "Use case and configuration for providing S3 object storage access on NetApp ONTAP arrays using the open-source Minio software."
summary: "Use case and configuration for providing S3 object storage access on NetApp ONTAP arrays using the open-source Minio software."
categories: ["Storage", "Containers"]
tags: ["s3", "ontap", "netapp", "minio", "docker"]
---

The steady evolution from monolithic applications to [microservices](https://en.wikipedia.org/wiki/Microservices) architectures requires changing how data is accessed, splitting it into structured and unstructured data for different access patterns and processing. Unstructured data (flat files, images, audio, video, etc.) is experiencing massive capacity growth, forming repositories commonly known as [data lakes](https://en.wikipedia.org/wiki/Data_lake).

Neither the transition to microservices architectures nor the migration of existing data into an object storage format happens overnight. The [Amazon S3](https://aws.amazon.com/s3/) (Simple Storage Service) protocol has become a de facto standard for object storage access that many solutions implement.

NetApp [ONTAP](https://www.netapp.com/us/products/data-management-software/ontap.aspx) storage arrays do not currently offer native S3 protocol support, just as they do not natively provide [other transfer protocols](https://en.wikipedia.org/wiki/List_of_file_transfer_protocols). If a development team wants to start testing data access from new applications using the S3 protocol—while evaluating enterprise object storage alternatives like [StorageGRID Webscale](https://www.netapp.com/us/products/data-management-software/object-storage-grid-sds.aspx)—you can quickly spin up an S3 service taking advantage of ONTAP's features by running [Minio](https://minio.io/) in "gateway mode," just as you would for other protocols. Minio is an open-source object storage server compatible with the Amazon S3 API and known for its simplicity.

### Architecture

The diagram below shows an architecture where legacy applications and new applications under test coexist, accessing the same ONTAP storage array:

![S3 object storage architecture on NetApp ONTAP](/img/Almacenamiento-de-objetos-S3-en-netapp-ontap-001.png)

The three layers (from top to bottom) in the diagram represent:

* On the left, legacy applications. On the right, new applications.
* On the left, legacy applications access data via an NFS export. On the right, new applications access S3 object storage through a [load balancer](https://en.wikipedia.org/wiki/Load_balancing_(computing)) backed by two Docker containers running Minio.
* The NFS export and Minio can access different datasets or the exact same dataset using [FlexClone](http://community.netapp.com/t5/Tech-OnTap-Articles/Back-to-Basics-FlexClone/ta-p/84874).

Two possible use cases arise from this architecture, detailed below:

1. Using the same dataset that existing applications already access on ONTAP.
2. Creating new volumes while keeping the benefits provided by ONTAP, so the development team can copy over whatever data they need.

### Configuration Using Existing Data

If you want to use the same dataset currently served to applications over NFS, simply create a FlexClone of the volume in use, mount the cloned volume on the servers running Docker, and run Minio as a container. You also create a separate volume where Minio stores its configuration.

##### 1. FlexClone

```shell
cluster1::> volume clone create -vserver svm1 -flexclone new_app_vol -parent-volume legacy_app_vol -type RW -junction-active true -junction-path /new_app_vol
cluster1::> volume create -vserver svm1 -volume new_app_config -aggregate aggr1 -size 5g -state online -junction-path /new_app_config
```

##### 2. NFS Mount on the Hosts

```shell
$ mount 192.168.0.132:/new_app_vol /mnt/new_app_vol
$ mount 192.168.0.132:/new_app_vol /mnt/new_app_config
```

##### 3. Run Minio as a Container

```shell
$ docker run -p 9000:9000 --name minio1 -e "MINIO_ACCESS_KEY=MYS3ACCESSKEY" -e "MINIO_SECRET_KEY=MYS3SECRETKEY" -v /mnt/new_app_vol:/data -v /mnt/new_app_config:/root/.miniominio/minio server /data
```

### Configuration with New Volumes

If you want to create a new volume for the S3 object storage service and populate it later by other means, volume provisioning can be delegated entirely to the development team through the Docker volume plugin. See [My First Docker Volume Plugin with ONTAP](/posts/2017-12-26-my-first-docker-volume-plugin-with-ontap/) for setup details.

##### 1. Create Volumes

```shell
$ docker volume create -d netapp --name my_data -o size=100g
$ docker volume create -d netapp --name my_config -o size=5g
```

##### 2. Run Minio as a Container

```shell
$ docker run -p 9000:9000 --name minio1 -e "MINIO_ACCESS_KEY=MYS3ACCESSKEY" -e "MINIO_SECRET_KEY=MYS3SECRETKEY" -v my_data:/data -v my_config:/root/.minio minio/minio server /data
```

### Access Example

To test S3 object storage access, the [AWS CLI](https://aws.amazon.com/cli/) was installed on a Windows machine and the data volume was also mounted via NFS on a Linux host. Since Minio operates directly on top of the host filesystem in this setup, you can verify both file reads/writes over NFS and object reads/writes over S3 against the same repository.

```shell
$ mkdir /mnt/minio
$ mount 192.168.0.132:/netappdvp_my_data /mnt/minio/
```

On the Windows machine, configure the AWS client and verify access against `host1`, confirming it is empty:

```powershell
C:\>aws configure
AWS Access Key ID [****************]: MYS3ACCESSKEY
AWS Secret Access Key [****************]: MYS3SECRETKEY
Default region name [None]:
Default output format [None]:

C:\>aws s3 ls --endpoint-url http://host1.mydomain.local:9000

```

Create a bucket via `host1` and verify via `host2` that it was created properly:

```powershell
C:\>aws s3 mb s3://new-bucket --endpoint-url http://host1.mydomain.local:9000
make_bucket: new-bucket

C:\>aws s3 ls --endpoint-url http://host2.mydomain.local:9000
2017-12-28 19:09:43 new-bucket
```

Upload a file as an object via `host1`:

```powershell
C:\>aws s3 cp ./Downloads/myFile.txt s3://new-bucket--endpoint-url http://host1.mydomain.local:9000
upload: Downloads\myFile.txt to s3://new-bucket/myFile.txt
```

Verify from the NFS mount that the file appears inside the new bucket's directory:

```shell
$ ls -altr /mnt/minio/new-bucket/
total 8
drwxrwxrwx 5 root root 4096 Dec 28 19:09 ..
-rw-r--r-- 1 root root    0 Dec 28 19:12 myFile.txt
drwxr-xr-x 2 root root 4096 Dec 28 19:12 .
```

Write a new file directly from the NFS mount:

```powershell
$ echo 'blablabla' > /mnt/minio/new-bucket/myOtherFile.txt
$ ls -altr
total 8
drwxrwxrwx 5 root root 4096 Dec 28 19:09 ..
-rw-r--r-- 1 root root    0 Dec 28 19:12 myFile.txt
drwxr-xr-x 2 root root 4096 Dec 28 19:16 .
-rw-r--r-- 1 root root   10 Dec 28 19:16 myOtherFile.txt
```

Finally, verify access from both `host1` and `host2`:

```powershell
C:\>aws s3 ls s3://new-bucket --endpoint-url http://host1.mydomain.local:9000
2017-12-28 19:12:43          0 myFile.txt
2017-12-28 19:16:13         10 myOtherFile.txt

C:\>aws s3 ls s3://new-bucket --endpoint-url http://host2.mydomain.local:9000
2017-12-28 19:12:43          0 myFile.txt
2017-12-28 19:16:13         10 myOtherFile.txt
```
