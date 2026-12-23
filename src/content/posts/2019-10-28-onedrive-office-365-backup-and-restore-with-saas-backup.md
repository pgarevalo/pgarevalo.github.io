---
title: "Office 365 OneDrive Backup and Restore with SaaS Backup"
date: 2019-10-28
description: "Example of backing up and restoring Office 365 OneDrive for Business with NetApp SaaS Backup."
summary: "Example of backing up and restoring Office 365 OneDrive for Business with NetApp SaaS Backup."
categories: ["Backup", "Cloud"]
tags: ["netapp", "saas-backup", "office-365", "onedrive", "backup"]
---

After completing the SaaS Backup [configuration](/posts/2019-09-02-configuring-saas-backup-to-protect-office-365/), simply navigate to the Services section and select **OneDrive for Business**.

The configuration is based on three backup policies: Tier 1, Tier 2, and Tier 3. Each policy defines a different RPO/RTO window (12 hours, 18 hours, and 24 hours, respectively) and a configurable retention period (1 year, 2 years, 3 years, 5 years, 7 years, or forever). SaaS Backup automatically schedules and runs jobs on time to meet each policy's target.

At the top, you will see a summary of protected, pending, and unprotected OneDrive drives.

### Backup

Opening the unprotected section displays a list of drives without backup. To back up a drive, simply select the desired user's drive and assign it to the target policy.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-001.png)

During initial setup, when adding users, SaaS Backup may not yet have a connection to a user's OneDrive drive.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-002.png)

In that case, simply go to **Manage Services > Microsoft OneDrive for Business** and click **Sync now**.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-003.png)

Once the drives are assigned to the desired backup policy, wait for the scheduled backup to run automatically based on the tier's window, or trigger a manual backup.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-004.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-005.png)

### Restore

Restoring content from a completed backup can be done in several ways. The first is at the full drive level.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-006.png)

This lets you restore the entire drive to the same location, to a different location, or download it as a ZIP file.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-007.png)

If you browse the drive contents, you can inspect the folder structure and perform granular file-level restores.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-008.png)

Choose where to restore the content—in this case, either the same drive or another one.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-009.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-010.png)

In the restored OneDrive, you will see a folder containing the restored content.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-011.png)

OneDrive tracks versions whenever changes are made to files. In this example, a new file is uploaded with the same name.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-012.png)

Next, run a backup of the drive.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-013.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-014.png)

When browsing the backed-up drive in SaaS Backup, you can see that the file now has multiple versions.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-015.png)

Opening the file lets you view each version and restore granularly down to a specific file version.

![](/img/Backup-y-restore-de-OneDrive-Office-365-con-SaaS-Backup-016.png)
