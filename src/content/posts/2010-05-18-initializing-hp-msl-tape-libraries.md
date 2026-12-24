---
title: "Initializing HP MSL Tape Libraries"
date: 2010-05-18
description: "Initial setup steps for HP StorageWorks MSL2024, MSL4048, and MSL8096 tape libraries, including OCP network setup and firmware updates."
summary: "Initial setup steps for HP StorageWorks MSL2024, MSL4048, and MSL8096 tape libraries, including OCP network setup and firmware updates."
categories: ["Backup", "Storage"]
tags: ["backup", "storage", "hp", "tape-library", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshots were not archived.

HP offers the MSL2024, MSL4048, and MSL8096 tape library family for SMB environments.

### Hardware Preparation

Before powering on a new tape library, make sure to remove the shipping lock. You can store the shipping lock on the rear of the tape library so you do not lose it.

For physical rack installation, refer to HP's document *HP StorageWorks MSL2024 Tape Libraries – Rackmounting the Library* (`c00575048`). Once the hardware is installed, power on the tape library.

### Initial Configuration via the OCP

Configure the following settings from the Operator Control Panel (OCP):

- **Change the admin password:** `Configuration / Change Admin Password`
- **Disable DHCP:** `Configuration / Configure Network Setting / IPv4 Networking / DHCP (IPv4)` → `Disabled`
- **Set the IP address:** `Configuration / Configure Network Setting / IPv4 Networking / IP Address and Subnet Mask`

### Command View MSL & Firmware Update

Once an IP address is configured, connect to **Command View MSL** from a web browser.

The first thing you should do with a new tape library is update the firmware. There are two components to update: the **Autochanger (library) firmware** and the **Drive firmware**. You can check the current versions and perform the upgrade under **Support → Firmware**.
