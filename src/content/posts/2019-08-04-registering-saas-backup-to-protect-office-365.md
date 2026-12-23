---
title: "Registering SaaS Backup to Protect Office 365"
date: 2019-08-04
description: "Procedure for signing up and registering with NetApp's SaaS Backup service to protect Office 365."
summary: "Procedure for signing up and registering with NetApp's SaaS Backup service to protect Office 365."
categories: ["Backup", "Cloud"]
tags: ["saas-backup", "office-365", "netapp", "storagegrid", "backup"]
---

Microsoft Office 365 is one of the most widely used SaaS cloud services. While SaaS cloud services offer organizations many advantages over traditional on-premises applications, eliminating data backup policies is not one of them. Whether data resides on-premises or in any public cloud model, protecting data and ensuring its integrity remains the organization's responsibility.

NetApp [SaaS Backup](https://cloud.netapp.com/saas-backup) is a service designed to protect SaaS cloud workloads against threats and accidental deletion. It protects Microsoft Office 365 services—Outlook, OneDrive, SharePoint, and OneNote—as well as Salesforce, backing them up to public cloud object storage such as Amazon S3 or Azure, or to private cloud object storage such as [StorageGRID](https://www.netapp.com/us/products/data-management-software/object-storage-grid-sds.aspx).

### Prerequisites

If you plan to back up Office 365 services to StorageGRID object storage, the following requirements must be met:

- StorageGRID must be accessible over the Internet.
- Access to StorageGRID requires a domain name with a valid certificate (for example, `sgws.mydomain.com`).
- TLS 1.2 enabled.
- Port 8082 open and forwarded.
- A bucket already created.

Although not strictly required, it is best practice in any backup platform to use a dedicated service account. For security reasons, enabling Azure Multi-Factor Authentication (MFA) is also recommended.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-001.png)

To protect Exchange Online, you must enable user impersonation from the [Exchange admin center](https://outlook.office365.com/ecp).

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-002.png)

### Registration

All NetApp cloud services offer a trial period. Simply navigate to the service you want to evaluate—in this case, SaaS Backup—and click the **Free Trial** link.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-003.png)

After filling in the required details, a trial access key will be emailed to you. Next, go to the [SaaS Backup registration page](https://saasbackup.netapp.com/register/selection) and sign in using the Office 365 credentials of the service account created earlier. Using an incognito/private browser window is recommended to avoid signing in with the wrong account.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-004.png)

Accept the required permissions for protecting and recovering the service.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-005.png)

This launches the setup wizard.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-006.png)

Select the services you want to protect.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-007.png)

Select your license. You can start with a trial license and later upgrade to a production license.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-008.png)

Configure the backup destination storage. You can either use storage provided by SaaS Backup itself (purchasing both the service and the backup storage from NetApp) or bring your own storage (purchasing only the service, which lowers the per-user cost of SaaS Backup). In all cases, the backup target is object storage.

If you choose **SaaS Backup Provided Storage**, you can store backups in NetApp-owned Azure Blob Storage and select your preferred Azure region.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-009.png)

Alternatively, you can store backups in a NetApp-owned AWS S3 bucket and choose the AWS region.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-010.png)

If you choose **Bring Your Own Storage**, you can use your own public cloud object storage on Azure Blob Storage:

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-011.png)

Public cloud object storage on an AWS S3 bucket:

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-012.png)

Or private cloud object storage powered by NetApp [StorageGRID](https://www.netapp.com/us/products/data-management-software/object-storage-grid-sds.aspx):

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-013.png)

Review and save the configuration.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-014.png)

Registration with the SaaS Backup service is now complete.

![](/img/Registro-de-SaaS-Backup-para-proteger-Office-365-015.png)

Once registration is finished, all that remains is to complete a few [configuration](/posts/2019-09-02-configuring-saas-backup-to-protect-office-365/) tasks.
