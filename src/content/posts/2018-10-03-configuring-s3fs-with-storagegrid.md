---
title: "Configuring S3FS with StorageGRID"
date: 2018-10-03
description: "Steps required to install and configure S3FS on Linux and integrate it with NetApp StorageGRID Webscale object storage."
summary: "Steps required to install and configure S3FS on Linux and integrate it with NetApp StorageGRID Webscale object storage."
categories: ["Storage"]
tags: ["storagegrid", "s3fs", "s3", "linux", "netapp"]
---

[S3FS](https://github.com/s3fs-fuse/s3fs-fuse) is a free, open-source command-line client that lets you mount an [S3](https://aws.amazon.com/documentation/s3/) bucket as a filesystem while preserving the native format of objects—just like [S3cmd](/posts/2018-01-22-configuring-s3cmd-with-storagegrid/).

### Installation

The official S3FS documentation provides installation instructions for various operating systems. Below are the steps for CentOS 7:

```shell
sudo yum install automake fuse fuse-devel gcc-c++ git libcurl-devel libxml2-devel make openssl-devel

git clone https://github.com/s3fs-fuse/s3fs-fuse.git
cd s3fs-fuse
./autogen.sh
./configure
make
sudo make install
```

### Configuration

Once installed, store your S3 credentials in a password file:

```shell
echo MYS3ACCESSKEY:MYS3SECRETKEY >  ~/.passwd-s3fs
chmod 600  ~/.passwd-s3fs
```

Then create a mount point for the S3 bucket:

```shell
mkdir /mnt/s3fs
```

### Example

Next, mount the S3 bucket onto the desired mount point using S3FS:

```shell
s3fs s3fs-bucket /mnt/s3fs \
-o passwd_file=~/.passwd-s3fs \
-o url=https://my_gateway_storagegrid.mydomain.com:8082 \
-o sigv2  -o no_check_certificate \
-o use_path_request_style
```

After copying several files into the directory, you can list them just like any standard filesystem:

```shell
[root@Linux1 ~]# cd /mnt/s3fs/
[root@Linux1 s3fs]# ls -al
total 219
drwx------. 1 root root      0 Dec 31  1969 .
drwxr-xr-x. 4 root root     28 Oct  3 01:29 ..
-rw-------. 1 root root   1044 Oct  3 02:20 anaconda-ks.cfg
-rwxr-xr-x. 1 root root 221483 Oct  3 02:20 configure
-rw-r--r--. 1 root root     10 Oct  3 01:39 file1.txt
```

You can also connect with the native AWS S3 CLI and list the bucket contents to verify the consistency of the stored files:

```shell
[root@Linux1]# cat ~/.aws/credentials
[storagegrid]
aws_access_key_id = MYS3ACCESSKEY
aws_secret_access_key = MYS3SECRETKEY

aws s3 ls s3://s3fs-bucket/ --profile storagegrid --endpoint-url  https://my_gateway_storagegrid.mydomain.com:8082 --no-verify-ssl
2018-10-03 02:20   1044 s3://s3fs-bucket/anaconda-ks.cfg
2018-10-03 02:20 221483 s3://s3fs-bucket/configure
2018-10-03 01:39     10 s3://s3fs-bucket/file1.txt
```
