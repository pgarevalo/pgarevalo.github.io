---
title: "Shrinking the SQL Server Log"
date: 2010-03-15
description: "How to back up and shrink oversized SQL Server transaction logs using SQL Server Management Studio or a quick osql.exe script."
summary: "How to back up and shrink oversized SQL Server transaction logs using SQL Server Management Studio or a quick osql.exe script."
categories: ["Backup", "Storage"]
tags: ["sql-server", "microsoft", "backup", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine. The original screenshots were not archived.

Unfortunately, many customers run small databases that are not regularly backed up. I am not a DBA, but I have had to explain these steps several times over the last few months. If you have a SQL Server database with an overgrown transaction log, you can back up the transaction logs using Microsoft SQL Server Management Studio.

### Using SQL Server Management Studio

1. Open **Microsoft SQL Server Management Studio**, right-click your database, and select **Tasks → Back Up**.
2. Choose **Transaction Log** as the backup type.
3. Add a destination file on disk and click **OK**.

### Using the Command Line (`osql.exe`)

The other option is to create a SQL script file (for example, `C:\Red_LOG.sql`) with the following content:

```sql
CHECKPOINT
BACKUP LOG DATABASE_NAME WITH TRUNCATE_ONLY
DBCC SHRINKDATABASE (DATABASE_NAME, TRUNCATEONLY)
```

Replace `DATABASE_NAME` with the name of your database.

Then run the following command from `cmd.exe`:

```cmd
osql.exe -E -S localhost -i C:\Red_LOG.sql
```
