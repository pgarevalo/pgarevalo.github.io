---
title: "Protect Your Google Cloud NetApp Volumes Data with Backup"
date: 2024-06-25
description: "Step-by-step guide to creating backup vaults, manual and scheduled backups, and restoring volumes in Google Cloud NetApp Volumes."
summary: "Step-by-step guide to creating backup vaults, manual and scheduled backups, and restoring volumes in Google Cloud NetApp Volumes."
categories: ["Cloud", "Backup", "Storage"]
tags: ["google-cloud", "netapp-volumes", "backup", "disaster-recovery", "storage"]
---

> **Original hands-on lab (GSP1313):** [https://www.cloudskillsboost.google/focuses/124383?parent=catalog](https://www.cloudskillsboost.google/focuses/124383?parent=catalog)

Google Cloud NetApp Volumes [volume backups](https://cloud.google.com/netapp/volumes/docs/protect-data/about-volume-backups) provide independent point-in-time copies of your volume stored outside the source volume in a backup vault. They serve as a reliable second copy of your data for long-term retention and disaster recovery. Daily, weekly, and monthly backup schedules support RPOs starting at one day, and backups are restored as a complete new volume.

### Objectives

- Create a backup vault.
- Create a manual backup.
- Configure a backup schedule with a backup policy.
- Restore a volume from a backup.

### Prerequisites

- Familiarity with creating and mounting volumes in [Getting Started with Google Cloud NetApp Volumes](/posts/2024-03-12-getting-started-with-google-cloud-netapp-volumes/).

## Task 1. Mount the Volume

Assuming an existing volume (`volume1`, share `share1`) and Linux VM (`vm1`):

1. Open **Compute Engine → VM Instances** and click **SSH** on `vm1`.
2. In **NetApp Volumes → Volumes**, open the overflow menu for `volume1` and select **Mount Instructions**.
3. Run the mount commands in the SSH terminal (using the unique IP address from your Mount Instructions):

```bash
sudo apt-get install nfs-common -y
sudo mkdir /share1
sudo mount -t nfs -o rw,hard,rsize=65536,wsize=65536,vers=3,tcp <IP_ADDRESS>:/share1 /share1
df -h | grep share1
```

## Task 2. Create a Backup Vault

A backup vault defines the destination repository where your volume backups are stored.

1. In the Google Cloud console, navigate to **NetApp Volumes**.
2. Under **Data protection**, click **Backup vaults**, then click **Create**.
3. Configure the vault:
   - **Name**: `vault1`
   - **Region**: `<REGION>`
4. Click **Create**.

## Task 3. Create a Manual Backup

1. On `vm1`, create sample directories and files on the mounted volume and verify them:

```bash
sudo mkdir /share1/folder1
sudo mkdir /share1/folder2
sudo bash -c 'echo "important" > /share1/file1.txt'
sudo bash -c 'echo "top secret" > /share1/file2.txt'
sudo ls /share1
```

2. In the Google Cloud console, go to **NetApp Volumes → Volumes**.
3. Click `volume1`, open the **Backups** tab, and click **Create backup**.
4. Configure the backup:
   - **Name**: `backup1`
   - **Backup source**: **Volume's current state**
   - **Backup location**: `vault1`
5. Click **Create**.

> **Note:** The first backup of a volume sends all used data to the backup vault. Subsequent backups of the same volume only transfer blocks that have changed since the previous backup, enabling fast incremental-forever backups while minimizing backup vault capacity consumption.

6. Under **Data protection → Backups**, monitor the backup status until it completes.

## Task 4. Set a Backup Schedule

Backup policies define automated retention schedules (daily, weekly, and monthly). Once attached to a volume, backups are created automatically according to the policy.

### Create a Backup Policy

1. In the navigation pane under **Policies**, click **Backup policies**, then click **Create**.
2. Configure the policy:
   - **Name**: `policy1`
   - **Region**: `<REGION>`
   - **Daily**: Backups to keep = `30`
   - **Weekly**: Backups to keep = `8`
   - **Monthly**: Backups to keep = `12`
3. Click **Create**.

### Attach the Backup Policy to the Volume

1. In the navigation pane, click **Volumes**, select `volume1`, and open the **Backups** tab.
2. Click **Manage Backup Policy**.
3. Check **Allow scheduled backups**.
4. Select **Backup policy**: `policy1` and **Backup vault**: `vault1`.
5. Click **Save**.

## Task 5. Restore a Backup

Restoring a NetApp Volumes backup creates a new volume populated with the backed-up data.

1. Navigate to **NetApp Volumes → Volumes**, click `volume1`, and open the **Backups** tab.
2. Wait until `backup1` is ready (no longer in *Creating* state).
3. In the row for `backup1`, open the overflow menu and select **Create new volume from backup**.
4. Configure the restored volume:
   - **Name**: `restore-from-volume1`
   - **Storage Pool**: `pool1`
   - **Share name**: `share1-restored`
5. Click **Create**.

> **Note:** Restore duration depends on the size of the backed-up volume.

## Summary

You have created a backup vault, captured an incremental-forever manual backup, attached a scheduled backup policy, and restored a backup into a new Google Cloud NetApp Volumes volume. For more details, see the [Google Cloud NetApp Volumes documentation](https://cloud.google.com/netapp/volumes/docs/discover/overview).
