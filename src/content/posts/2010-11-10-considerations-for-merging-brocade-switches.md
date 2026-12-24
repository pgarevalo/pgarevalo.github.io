---
title: "Considerations for Merging Brocade Switches"
date: 2010-11-10
description: "Key prerequisites and verification commands to check before merging Brocade Fibre Channel switches into a single SAN fabric."
summary: "Key prerequisites and verification commands to check before merging Brocade Fibre Channel switches into a single SAN fabric."
categories: ["Storage", "Networking"]
tags: ["storage", "networking", "san", "brocade", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine.

If you are going to merge two or more Brocade [Fibre Channel switches](https://en.wikipedia.org/wiki/Fibre_Channel_switch) into a single [fabric](https://en.wikipedia.org/wiki/Switched_fabric), keep these three requirements in mind to merge them cleanly:

- Firmware versions must be identical or compatible.
- The Domain ID must be unique for each switch in the fabric.
- There must be no zone configuration conflicts.

You can inspect your fabric state using the following commands:

```text
fabricshow
islshow
```
