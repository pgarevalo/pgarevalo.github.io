---
title: "Upgrading VMFS3 Volumes to VMFS5 Using vSphere CLI"
date: 2011-10-18
description: "How to check existing VMFS versions and upgrade a VMFS3 datastore to VMFS5 using vSphere CLI."
summary: "How to check existing VMFS versions and upgrade a VMFS3 datastore to VMFS5 using vSphere CLI."
categories: ["Virtualization", "Storage"]
tags: ["vmware", "vsphere", "storage", "virtualization", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshots were not archived.

vSphere 5 introduces a new VMFS version: **VMFS5**. For an overview of VMFS5 enhancements and upgrading with `vmkfstools`, see VMware's post *vSphere 5.0 Storage Features Part 1 – VMFS-5*.

You can also upgrade a VMFS3 volume to VMFS5 directly using **vSphere CLI**:

1. Check the current VMFS versions on your host with:

   ```text
   storage filesystem list
   ```

2. Run the upgrade command specifying the target volume label:

   ```text
   storage vmfs upgrade <volume-label>
   ```

3. Run `storage filesystem list` again to check the volume's properties and verify that the upgrade completed successfully.
