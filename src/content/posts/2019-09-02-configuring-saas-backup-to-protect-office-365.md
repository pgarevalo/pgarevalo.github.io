---
title: "Configuring SaaS Backup to Protect Office 365"
date: 2019-09-02
description: "Initial configuration of NetApp SaaS Backup to protect Microsoft Office 365."
summary: "Initial configuration of NetApp SaaS Backup to protect Microsoft Office 365."
categories: ["Backup", "Cloud"]
tags: ["netapp", "saas-backup", "office-365", "backup"]
---

After completing the SaaS Backup [registration](/posts/2019-08-04-registering-saas-backup-to-protect-office-365/), you simply need to apply a few configuration settings to tailor it to your Office 365 environment.

The first thing you will see is that several synchronization tasks for Exchange Online users and SharePoint sites have already completed.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-001.png)

### Synchronization

To synchronize the remaining services, go to the Services menu and select **Settings**.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-002.png)

Synchronize the OneDrive service.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-003.png)

Enable the Office 365 Groups service.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-004.png)

At the top, grant access consent using the service account.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-005.png)

You can customize the configuration for each individual service.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-006.png)

You can also view the details of each one.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-007.png)

### Account Settings

From the **Account Settings** menu, you can access the SaaS Backup account configuration.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-008.png)

You can create new users to access the SaaS Backup service.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-009.png)

And assign different roles to each user.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-010.png)

It is also possible to purge protected content and release unused SaaS Backup licenses—for example, when a user is offboarded.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-011.png)

SaaS Backup can automatically and unattendedly protect users belonging to an Office 365 group. In this example, an Office 365 security group is shown, which will later be used to add users automatically.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-012.png)

And here are the users belonging to that group.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-013.png)

Simply add that group so that it can be discovered later.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-014.png)

Once added, you can view and delete the configured groups.

![](/img/Configuracion-de-SaaS-Backup-para-proteger-Office-365-015.png)

### Backup and Restore

Once the backup configuration is customized, it is time to back up and restore:

- [Exchange Online](/posts/2019-10-17-exchange-office-365-backup-and-restore-with-saas-backup/)
- [OneDrive for Business](/posts/2019-10-28-onedrive-office-365-backup-and-restore-with-saas-backup/)
- [SharePoint Online](/posts/2019-12-08-sharepoint-office-365-backup-and-restore-with-saas-backup/)
