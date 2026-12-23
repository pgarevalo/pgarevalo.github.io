---
title: "Using CentOS Repositories on RHEL"
date: 2020-02-08
description: "How to configure CentOS 7 repositories on Red Hat Enterprise Linux (RHEL)."
summary: "How to configure CentOS 7 repositories on Red Hat Enterprise Linux (RHEL)."
categories: ["Linux"]
tags: ["rhel", "centos", "yum", "linux", "repositories"]
---

Review and remove any unnecessary files from the `/etc/yum.repos.d/` directory. Then create a new `centos1.repo` file in `/etc/yum.repos.d/` with the following content:

```powershell
[centos]
name=CentOS-7
baseurl=http://ftp.heanet.ie/pub/centos/7/os/x86_64/
enabled=1
gpgcheck=1
gpgkey=http://ftp.heanet.ie/pub/centos/7/os/x86_64/RPM-GPG-KEY-CentOS-7
```

Run the following command to verify the configured repositories:

```powershell
yum repolist
```

Check whether you want to update the operating system or install a specific package:

```powershell
yum update -y
yum install -y <nombre_paquete>
```
