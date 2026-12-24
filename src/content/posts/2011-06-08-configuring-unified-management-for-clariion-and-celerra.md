---
title: "Configuring Unified Management for CLARiiON & Celerra"
date: 2011-06-08
description: "Steps to join an EMC Celerra NAS 6.0 Control Station to a CLARiiON Storage Domain using Unisphere for unified management."
summary: "Steps to join an EMC Celerra NAS 6.0 Control Station to a CLARiiON Storage Domain using Unisphere for unified management."
categories: ["Storage"]
tags: ["storage", "emc", "san", "nas", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshots were not archived.

Here are the steps to configure unified management for EMC CLARiiON and Celerra. This procedure is documented in the EMC paper *How to join NAS 6.0 Celerra to the CLARiiON Storage Domain using Unisphere* (EMC Powerlink ID `emc247281`).

### Joining Celerra to the CLARiiON Storage Domain

1. Launch **Unisphere** (web UI or Unisphere Client).
2. Log in to the CLARiiON array with a valid administrative username and password, setting **Scope** to **Global**.
3. Add the Celerra Control Station to the array domain:
   - Go to **Domains → Add/Remove Systems → Add → Connect** and enter the IP address of the Celerra Control Station.
   - Log in using the `root` username and password, with **Scope** set to **Global**.
   - Verify that the Celerra appears as a connected system in the domain list.

### Verification

On the Celerra Control Station, verify that it has joined the CLARiiON storage domain:

```bash
ls -la /nas/http/domain
```

You can also verify via **Navicli** that the Control Station is listed as a domain member.
