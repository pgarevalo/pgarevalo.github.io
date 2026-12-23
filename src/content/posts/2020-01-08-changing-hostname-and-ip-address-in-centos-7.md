---
title: "Changing Hostname and IP Address in CentOS 7"
date: 2020-01-08
description: "Customize a CentOS 7 server with a new hostname and IP address."
summary: "Customize a CentOS 7 server with a new hostname and IP address."
categories: ["Linux"]
tags: ["centos", "centos-7", "linux", "networking", "sysadmin"]
---

### Change the Hostname

```bash
hostnamectl set-hostname <new-hostname>
```

### Change the IP Address

Edit the network configuration file:

```bash
vi /etc/sysconfig/network-scripts/<network-interface-name>
```

### Reboot

```bash
init 6
```
