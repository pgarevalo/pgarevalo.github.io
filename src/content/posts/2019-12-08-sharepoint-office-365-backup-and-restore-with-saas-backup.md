---
title: "Office 365 SharePoint Backup and Restore with SaaS Backup"
date: 2019-12-08
description: "Example of backing up and restoring Office 365 SharePoint Online with NetApp SaaS Backup."
summary: "Example of backing up and restoring Office 365 SharePoint Online with NetApp SaaS Backup."
categories: ["Backup", "Cloud"]
tags: ["netapp", "saas-backup", "office-365", "sharepoint", "backup"]
---

After completing the SaaS Backup [configuration](/posts/2019-09-02-configuring-saas-backup-to-protect-office-365/), simply navigate to the Services section and select **SharePoint Online**.

The configuration is based on three backup policies: Tier 1, Tier 2, and Tier 3. Each policy defines a different RPO/RTO window (12 hours, 18 hours, and 24 hours, respectively) and a configurable retention period (1 year, 2 years, 3 years, 5 years, 7 years, or forever). SaaS Backup automatically schedules and runs jobs on time to meet each policy's target.

In this example, a new SharePoint site has been created.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-001.png)

Once created, go to the Services section and open **Settings**.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-002.png)

Synchronize the SharePoint Online sites.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-003.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-004.png)

At the top, you will see a summary of protected, pending, and unprotected sites.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-005.png)

### Backup

Opening the unprotected sites section displays a list of sites without backup. To back up a site, simply select the site you want to protect and assign it to the desired backup policy/tier. Backups for that policy will run according to its configured schedule.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-006.png)

Additionally, you can trigger a manual backup for an entire tier, which will back up all sites assigned to that backup policy.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-007.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-008.png)

### Restore

To restore content, go to the protected sites section.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-009.png)

Restoring content from a completed backup can be done in several ways. The first is at the full site level.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-010.png)

This lets you restore the entire site to the same location, to a different location, or download it as a ZIP file.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-011.png)

If you browse the site contents, you can inspect the site structure and perform granular file-level restores.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-012.png)

In this example, a subsite is deleted.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-013.png)

As a result, it disappears from the home page.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-014.png)

Now restore the subsite that was just deleted.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-015.png)

Choose to restore it to its original location.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-016.png)

Wait for the job to complete.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-017.png)

Verify that the SharePoint portal appears just as it did originally.

![](/img/Backup-y-restore-de-SharePoint-Office-365-con-SaaS-Backup-018.png)
