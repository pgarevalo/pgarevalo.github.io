---
title: "Should You Back Up Office 365?"
date: 2020-05-11
description: "Why Office 365 data remains the customer's responsibility under Microsoft's shared responsibility model and what Spain's CCN-STIC security guides recommend for backing up Exchange Online, SharePoint Online, OneDrive, and Teams."
summary: "Why Office 365 data remains the customer's responsibility under Microsoft's shared responsibility model and what Spain's CCN-STIC security guides recommend for backing up Exchange Online, SharePoint Online, OneDrive, and Teams."
categories: ["Backup", "Cloud"]
tags: ["office-365", "backup", "saas-backup", "netapp", "microsoft"]
---

> **Originally published (in Spanish) at:** [https://www.linkedin.com/pulse/hacer-backup-de-office-365-pablo-garcia-arevalo/](https://www.linkedin.com/pulse/hacer-backup-de-office-365-pablo-garcia-arevalo/)

![Should you back up Office 365?](/img/should-you-back-up-office-365/cover.png)

Almost 10 years have passed since Microsoft released Office 365 in beta, making it generally available on June 28, 2011. The success of the service is well known, surpassing 250 million active users worldwide.

Office 365, like any other cloud offering, operates under [Microsoft's Shared Responsibility Model in the cloud](https://docs.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility), which defines what Microsoft is responsible for versus what remains the customer's responsibility depending on the service model.

![Microsoft Shared Responsibility Model](/img/should-you-back-up-office-365/shared-responsibility.png)

One point is unmistakable: regardless of the cloud deployment model (IaaS, PaaS, or SaaS), **data is always the customer's responsibility**:

> For all cloud deployment types, you own your data and identities. You are responsible for protecting the security of your data and identities, on-premises resources, and the cloud components you control (which varies by service type).

Spain's National Cryptologic Center (CCN), part of the National Intelligence Center (CNI), published a set of security configuration guides for Microsoft cloud services defining the policies and procedures needed to comply with Spain's National Security Framework (*Esquema Nacional de Seguridad*, RD 3/2010).

![CCN-STIC security configuration guides for Microsoft Office 365 services](/img/should-you-back-up-office-365/ccn-stic-guides.png)

Across these guides, the conclusions regarding backups are explicit:

1. **CCN-STIC 885A — Secure Configuration Guide for Office 365** ([PDF](https://www.ccn-cert.cni.es/pdf/guias/series-ccn-stic/800-guia-esquema-nacional-de-seguridad/4256-ccn-stic-885a-guia-de-configuracion-segura-para-office-365/file.html)):
   > *3.2.3.4 Backups. Under Microsoft's Office 365 Shared Responsibility Model, which defines Microsoft's responsibilities versus the customer's responsibilities regarding backups, **there is no global backup solution for Office 365**.*

2. **CCN-STIC 885B — Secure Configuration Guide for SharePoint Online** ([PDF](https://www.ccn-cert.cni.es/pdf/guias/series-ccn-stic/800-guia-esquema-nacional-de-seguridad/4336-ccn-stic-885b-guia-de-configuracion-segura-para-sharepoint-online/file.html)):
   > *3.2.3.4 Backups. **There is no global backup solution for Office 365.** Related mechanisms exist—described in section [5. Other Security Considerations] of this guide—namely versioning and the recycle bin.*

3. **CCN-STIC 885C — Secure Configuration Guide for Exchange Online** ([PDF](https://www.ccn-cert.cni.es/pdf/guias/series-ccn-stic/guias-de-acceso-publico-ccn-stic/4516-ccn-stic-885c-guia-de-configuracion-segura-para-exchange-online/file.html)):
   > *3.2.3.3 Backups. **Office 365 provides only a very basic, time-limited backup service.***

4. **CCN-STIC 885D — Secure Configuration Guide for Microsoft Teams** ([PDF](https://www.ccn-cert.cni.es/pdf/guias/series-ccn-stic/guias-de-acceso-publico-ccn-stic/4519-ccn-stic-885d-guia-de-configuracion-segura-para-microsoft-teams/file.html)):
   > *3.2.3.4 Backups. **There is no global backup solution for Office 365.***

So, should you back up Office 365? There is no good reason to stop protecting business-critical data simply because it moved from on-premises servers to Office 365.

If you previously backed up your on-premises Exchange mailboxes, SharePoint portals, and file shares, why leave Exchange Online, SharePoint Online, and OneDrive unprotected?

NetApp offers **SaaS Backup**, a cloud-native, agentless service designed to protect SaaS data such as Microsoft Office 365. You can learn more and try it at [https://cloud.netapp.com/saas-backup](https://cloud.netapp.com/saas-backup) (and see my walkthroughs on [registering](/posts/2019-08-04-registering-saas-backup-to-protect-office-365/), [configuring](/posts/2019-09-02-configuring-saas-backup-to-protect-office-365/), and restoring [Exchange](/posts/2019-10-17-exchange-office-365-backup-and-restore-with-saas-backup/), [OneDrive](/posts/2019-10-28-onedrive-office-365-backup-and-restore-with-saas-backup/), and [SharePoint](/posts/2019-12-08-sharepoint-office-365-backup-and-restore-with-saas-backup/)).
