---
title: "Getting Started with Google Cloud NetApp Volumes"
date: 2024-03-12
description: "Step-by-step hands-on guide to deploying a Google Cloud NetApp Volumes storage pool, creating an NFSv3 volume, and mounting it on a Linux VM."
summary: "Step-by-step hands-on guide to deploying a Google Cloud NetApp Volumes storage pool, creating an NFSv3 volume, and mounting it on a Linux VM."
categories: ["Cloud", "Storage"]
tags: ["google-cloud", "netapp-volumes", "nfs", "linux", "storage"]
---

> **Original hands-on lab (GSP1261):** [https://www.cloudskillsboost.google/focuses/124544?parent=catalog](https://www.cloudskillsboost.google/focuses/124544?parent=catalog)

Google Cloud NetApp Volumes is a fully managed data storage service that lets you move file-based applications to Google Cloud. It includes built-in support for Network File System (NFSv3 and NFSv4.1) and Server Message Block (SMB) protocols, so you do not need to re-architect your applications while continuing to get enterprise-grade persistent storage.

This guide walks through creating a storage pool, provisioning an NFSv3 volume, and mounting it on a Linux virtual machine.

### Objectives

- Deploy a NetApp Volumes storage pool.
- Create an NFS volume.
- Mount the NFS volume on a Linux virtual machine.

### Prerequisites

- A basic understanding of [Private Services Access](https://cloud.google.com/vpc/docs/configure-private-services-access) on Google Cloud.

## Task 1. Create a Storage Pool

Storage pools act as containers for volumes. All volumes in a storage pool share the following configuration:

- Location
- Service level
- Virtual Private Cloud (VPC) network
- Active Directory policy
- LDAP use for NFS volumes, if applicable
- Customer-managed encryption key (CMEK) policy
- Zonal or regional pool availability

1. In the Google Cloud console search bar, type **NetApp Volumes** and select the service.
2. Click **Enable** to enable the NetApp API if it is not already enabled.
3. In the navigation pane, click **Storage pools**, then click **Create**.
4. Configure the storage pool with the following settings:
   - **Storage pool name**: `pool1`
   - **Location → Region**: `<REGION>`
   - **Service level**: `Premium`
   - **Capacity**: `2048` (GiB)
   - **Set up connections → Network**: `default`

NetApp Volumes uses **Private Services Access** to communicate with your VPC resources. If a connection has not yet been established:

5. Under **Private services access connection required**, click **Set up connection**.
6. For **Allocate an IP range**, select **Use an automatically allocated IP range**, then click **Continue**.
7. Click **Create connection** and wait for the peering connection to complete (this can take several minutes).
8. Under **Active Directory policy**, uncheck **Assign an Active Directory policy to...**
9. Leave the remaining options at their defaults and click **Create**.

> **Note:** Provisioning the storage pool can take several minutes. Periodically click **Refresh** until the **Status** changes from *Creating* to *Ready*.

## Task 2. Create a Volume

A volume is a file system container inside a storage pool that stores applications, databases, and user data.

1. In the navigation pane, click **Volumes**, then click **Create**.
2. Configure the volume with the following settings:
   - **Volume name**: `volume1`
   - **Storage pool details**: Select `pool1`
   - **Share name**: `share1`
   - **Capacity**: `100` (GiB)
   - **Protocol(s)**: `NFSv3`
   - Under **Configuration for selected protocol(s)**, ensure **Block volume from deletion when clients are connected** is unchecked.
3. Expand the **Export rules** section and click **Add Rule**.
4. Configure the export rule:
   - **Allowed Clients**: `10.128.0.0/9`
   - **Access**: `Read & Write`
   - **Root Access**: `On`
5. Click **Done**, skip the remaining options, and click **Create**.

> **Note:** Volume creation can take several minutes. Refresh the view until the volume status becomes *Ready*.

## Task 3. Mount the Volume

1. In the Google Cloud console, open **Compute Engine → VM Instances** in a new tab and click **SSH** on your Linux VM (for example, `vm1`).
2. Return to **NetApp Volumes → Volumes**. In the row for `volume1`, open the overflow menu and select **Mount Instructions**.
3. Run the mount instructions in the VM's SSH terminal in the following order:

Install the NFS client utilities on the Linux VM:

```bash
sudo apt-get install nfs-common -y
```

Create a mount directory on the VM:

```bash
sudo mkdir /share1
```

Mount the volume using the exact `sudo mount` command from the **Mount instructions** panel (substituting the unique IP address assigned to your volume):

```bash
sudo mount -t nfs -o rw,hard,rsize=65536,wsize=65536,vers=3,tcp <IP_ADDRESS>:/share1 /share1
```

Verify that the volume is mounted:

```bash
df -h | grep share1
```

## Summary

You have created a Google Cloud NetApp Volumes storage pool, provisioned an NFSv3 volume with export rules, and mounted it on a Linux Compute Engine VM. For more information, explore the official [Google Cloud NetApp Volumes documentation](https://cloud.google.com/netapp/volumes/docs/discover/overview).
