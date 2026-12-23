---
title: "Automated StorageGRID Installation"
date: 2018-12-11
description: "Procedure for the automated, unattended installation of NetApp StorageGRID software-defined object storage."
summary: "Procedure for the automated, unattended installation of NetApp StorageGRID software-defined object storage."
categories: ["Storage", "Automation"]
tags: ["storagegrid", "netapp", "vsphere", "powercli", "automation"]
---

One of the key advantages of software-defined object storage is the ability to automate its deployment—for example, on top of a VMware vSphere platform.

### Prerequisites

You must have [VMware PowerCLI](https://my.vmware.com/web/vmware/details?downloadGroup=PCLI650R1&productId=614) for Windows installed beforehand.

### Installation

Follow these steps to download and import the PowerShell module hosted on GitHub:

```powershell
PS C:\> git clone https://github.com/NetApp-StorageGRID/Windows-Deployment-Tools.git
PS C:\> cd Windows-Deployment-Tools
PS C:\> Import-Module .\install-storagegrid.psm1
```

Next, create a configuration file specifying the parameters for the environment to be deployed. Below is a basic example ideal for a proof of concept, consisting of one Admin Node, one API Gateway Node, and three Storage Nodes, using a single network and deployed onto the same datastore with thin provisioning:

```shell
SOURCE                   = C:\StorageGRID-Webscale-11.1.1\vsphere
VCENTER                  = 192.168.0.10
PATH                     = /Mi_Datacenter/Mi_Cluster/Mi_App
USERNAME                 = administrator@vsphere.local
PASSWORD                 = password

OVFTOOL_ARGUMENTS        = --powerOn --noSSLVerify --diskMode=thin --datastore=Mi_Datastore

[dc1-adm1]
  NODE_TYPE = VM_Admin_Node
  ADMIN_ROLE = Primary
  GRID_NETWORK_CONFIG = STATIC
  GRID_NETWORK_TARGET = My_vNetwork
  GRID_NETWORK_IP = 192.168.0.11
  GRID_NETWORK_MASK = 255.255.255.0
  GRID_NETWORK_GATEWAY = 192.168.0.1

[dc1-sn1]
  NODE_TYPE = VM_Storage_Node
  ADMIN_IP = 192.168.0.11
  GRID_NETWORK_CONFIG = STATIC
  GRID_NETWORK_TARGET = My_vNetwork
  GRID_NETWORK_IP = 192.168.0.12
  GRID_NETWORK_MASK = 255.255.255.0
  GRID_NETWORK_GATEWAY = 192.168.0.1

[dc1-sn2]
  NODE_TYPE = VM_Storage_Node
  ADMIN_IP = 192.168.0.11
  GRID_NETWORK_CONFIG = STATIC
  GRID_NETWORK_TARGET = My_vNetwork
  GRID_NETWORK_IP = 192.168.0.13
  GRID_NETWORK_MASK = 255.255.255.0
  GRID_NETWORK_GATEWAY = 192.168.0.1

[dc1-sn3]
  NODE_TYPE = VM_Storage_Node
  ADMIN_IP = 192.168.0.11
  GRID_NETWORK_CONFIG = STATIC
  GRID_NETWORK_TARGET = My_vNetwork
  GRID_NETWORK_IP = 192.168.0.14
  GRID_NETWORK_MASK = 255.255.255.0
  GRID_NETWORK_GATEWAY = 192.168.0.1

[dc1-gw1]
  NODE_TYPE = VM_API_Gateway
  ADMIN_IP = 192.168.0.11
  GRID_NETWORK_CONFIG = STATIC
  GRID_NETWORK_TARGET = My_vNetwork
  GRID_NETWORK_IP = 192.168.0.15
  GRID_NETWORK_MASK = 255.255.255.0
  GRID_NETWORK_GATEWAY = 192.168.0.1

```

### Deployment

Run the following command to start deploying the StorageGRID object storage system:

```powershell
PS C:\> Deploy-StorageGRID -ConfigFile .\config.ini
```

![](/img/Instalacion-automatica-de-StorageGRID-001.png)

### NTP Configuration

The final configuration requires an accurate time service. If you do not have one available or lack outbound network access (UDP port 123), you can run the following container to provide a local NTP server with no external connectivity requirements:

```shell
$ docker run --name ntpd -d -p 123:123/udp pablogarciaarevalo/ntpd-local
```

### Installation Wizard

Once deployment completes, browse to the Admin Node's IP address to finish the installation wizard:

![](/img/Instalacion-automatica-de-StorageGRID-002.png)
