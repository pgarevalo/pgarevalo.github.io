---
title: "Mail Notifications on EMC VNX for Block"
date: 2011-08-19
description: "Step-by-step guide to configuring email alert notifications on an EMC VNX block storage array in Unisphere Manager."
summary: "Step-by-step guide to configuring email alert notifications on an EMC VNX block storage array in Unisphere Manager."
categories: ["Storage"]
tags: ["storage", "emc", "vnx", "monitoring", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine.

Follow these steps to configure email notifications on an EMC VNX array for block storage:

1. Log in to **Unisphere Manager** and go to **VNX → System → Monitoring and Alerts → Notifications for Block**.
2. Click **Configuration Wizard**, then click **Next**.
3. Select **Distributed Monitoring** and click **Next**.
4. Select both Storage Processors and click **Next**.
5. Select **Basic Array Features Events** and **Alerts**, then click **Next**.
6. Select **All error conditions and warnings** and click **Next**.
7. Select **Send E-Mail** and click **Next**.
8. Fill in your SMTP/recipient details, click the **Default Message** button, and click **Next**.
9. Click **Finish**.

Afterward, you can send a test alert from **Notification Templates** to verify that email delivery works properly.
