---
title: "Initial Full Veeam Replication"
date: 2011-02-17
description: "How to seed an initial full Veeam VM replica using removable storage so you avoid saturating your inter-site WAN link."
summary: "How to seed an initial full Veeam VM replica using removable storage so you avoid saturating your inter-site WAN link."
categories: ["Backup", "Virtualization"]
tags: ["backup", "veeam", "disaster-recovery", "virtualization", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshot was not archived.

One advantage of Veeam is that incremental replicas work very well. But what about the initial full copy? If you want Veeam to run incremental replicas ongoing, do you need a huge inter-site WAN link just for that first full copy?

Veeam has a built-in way around this. When configuring the replication job, check the option **Perform initial replication over this removable storage**. This lets you perform the initial replica locally without saturating your inter-site link.

Follow these steps:

1. Configure the initial replication to local or removable storage on your Veeam server, checking **Perform initial replication over this removable storage**. Veeam saves the initial replica to the selected device.
2. Disable the replication job.
3. Transfer the replication files to the location specified in the generated `README.txt` file (the path you configured in the Replica destination section).
4. Once the files are copied onto the storage of your DR server, uncheck **Perform initial replication over this removable storage**.
5. Re-enable the job to resume incremental replication.
