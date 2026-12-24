---
title: "Deleting HP Data Protector Clients That Do Not Exist"
date: 2010-07-22
description: "How to manually remove decommissioned or unreachable HP Data Protector clients from the Cell Manager configuration."
summary: "How to manually remove decommissioned or unreachable HP Data Protector clients from the Cell Manager configuration."
categories: ["Backup"]
tags: ["backup", "data-protector", "hp", "sysadmin", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine.

Sometimes a production server is decommissioned and afterward you need to remove its Data Protector client from the Cell Console, but the host is no longer accessible.

To manually remove an unreachable client, follow these steps:

1. Close the Data Protector console.
2. Edit the `cell_info` file. On a Windows Server Cell Manager, the path is:

   ```text
   C:\Program Files\OmniBack\config\server\cell\cell_info
   ```

   You will see one row for each Data Protector client.
3. Delete the row corresponding to the client you want to remove.
4. Restart the Data Protector services. On Windows Server:

   ```cmd
   "C:\Program Files\OmniBack\bin\omnisv" -stop
   "C:\Program Files\OmniBack\bin\omnisv" -start
   ```

5. Open the Data Protector console and verify that the client is no longer listed.
