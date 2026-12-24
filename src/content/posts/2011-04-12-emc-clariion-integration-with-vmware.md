---
title: "EMC CLARiiON Integration with VMware"
date: 2011-04-12
description: "How to connect EMC Unisphere with VMware vCenter so VMware datastore names are visible directly in CLARiiON/VNX LUN properties."
summary: "How to connect EMC Unisphere with VMware vCenter so VMware datastore names are visible directly in CLARiiON/VNX LUN properties."
categories: ["Storage", "Virtualization"]
tags: ["storage", "emc", "vmware", "vsphere", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshots were not archived.

If you manage VMware vSphere alongside an EMC CLARiiON or VNX array, take advantage of the integration between the two vendors. In Unisphere, it is very common to have multiple LUNs of the exact same size, and once you have many of them it becomes difficult to tell which LUN backs which datastore.

By integrating Unisphere with vSphere, you can see the VMware datastore name directly inside the LUN properties in Unisphere.

### Configuration Steps

1. Log in to **Unisphere** and navigate to **Host → Virtualization → VMware Infrastructure**, then click **Add**.
2. Choose the first option if you have a **vCenter Server**, and click **Next**.
3. Enter the IP address of your vCenter Server along with the username and password, then click **OK**.
4. Accept the untrusted certificate prompt.
5. Review the discovered vCenter Server and ESX/ESXi hosts, then click **Next**.
6. Review the configuration summary and click **Finish**.

Once complete, your vCenter Server and ESX/ESXi hosts appear under **VMware Infrastructure**, and opening any mapped LUN's **Properties** in Unisphere displays the corresponding VMware datastore name (for example, `Storage_SAN1`).
