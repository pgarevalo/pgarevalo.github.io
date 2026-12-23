---
title: "Office 365 Exchange Online Backup and Restore with SaaS Backup"
date: 2019-10-17
description: "Example of backing up and restoring Office 365 Exchange Online with NetApp SaaS Backup."
summary: "Example of backing up and restoring Office 365 Exchange Online with NetApp SaaS Backup."
categories: ["Backup", "Cloud"]
tags: ["netapp", "saas-backup", "office-365", "exchange-online", "backup"]
---

After completing the SaaS Backup [configuration](/posts/2019-09-02-configuring-saas-backup-to-protect-office-365/), simply navigate to the Services section and select **Exchange Online**.

The configuration is based on three backup policies: Tier 1, Tier 2, and Tier 3. Each policy defines a different RPO/RTO window (12 hours, 18 hours, and 24 hours, respectively) and a configurable retention period (1 year, 2 years, 3 years, 5 years, 7 years, or forever). SaaS Backup automatically schedules and runs jobs on time to meet each policy's target.

At the top, you will see a summary of protected, pending, and unprotected mailboxes.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-001.png)

### Backup

Opening the unprotected mailboxes section displays a list of mailboxes without backup under the **User** tab.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-002.png)

SaaS Backup can also protect shared mailboxes. Here, two shared mailboxes have been created in Office 365, with three existing users granted access to them.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-003.png)

Under the **Shared** tab, the shared mailboxes shown above have been discovered.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-004.png)

To back up a mailbox, simply select the user you want to protect and assign them to the desired backup policy/tier. Backups for that policy will run according to its configured schedule.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-005.png)

Additionally, you can trigger a manual backup for an entire tier, which will back up all mailboxes assigned to that backup policy.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-006.png)

The backup task will launch a job where you can monitor its progress.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-007.png)

Finally, you will see the completed job status.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-008.png)

You can also run a manual backup on a specific mailbox.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-009.png)

### Adding Users Automatically

SaaS Backup allows you to automate onboarding new users into backup policies so that whenever new users are created in Office 365, their mailboxes are automatically protected. To do this, go to **Services > Exchange Online > Unprotected** and run a search based on a Security Group.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-010.png)

Select the security group containing the users you want to protect automatically.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-011.png)

Create a rule and select the backup policy/tier to which the mailboxes will be added automatically.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-012.png)

As an example, open the configured security group.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-013.png)

Add a new user, `User 5`.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-014.png)

On the next SaaS Backup scan, the newly added user appears as unprotected.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-015.png)

SaaS Backup automatically synchronizes users periodically. However, to observe the process immediately, manually synchronize users from service management.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-016.png)

You can then see that the user has been automatically added to the backup policy and is pending protection.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-017.png)

### Restore

Restoring content from a completed backup can be done in several ways. The first is at the full mailbox level.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-018.png)

This lets you restore the entire mailbox to the same mailbox, to a different mailbox, or download it as a PST file.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-019.png)

If you browse the mailbox contents, you can view its structure—email, tasks, calendar, contacts, and more—as well as the backup history.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-020.png)

You can also view the available backup restore points.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-021.png)

By browsing through the mailbox, you can perform granular restores at the level of an individual email, task, contact, or calendar appointment.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-022.png)

Choose where to restore the content—in this case, either the same mailbox or another one.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-023.png)

Once started, check the status of the restore job.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-024.png)

In Outlook for the restored mailbox, you will see a folder containing the restored content.

![](/img/Backup-y-restore-de-Exchange-Office-365-con-SaaS-Backup-025.png)
