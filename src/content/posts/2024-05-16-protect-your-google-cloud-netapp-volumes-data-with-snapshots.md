---
title: "Protect Your Google Cloud NetApp Volumes Data with Snapshots"
date: 2024-05-16
description: "Step-by-step guide to creating manual and scheduled snapshots, restoring individual files via .snapshot, and reverting volumes in Google Cloud NetApp Volumes."
summary: "Step-by-step guide to creating manual and scheduled snapshots, restoring individual files via .snapshot, and reverting volumes in Google Cloud NetApp Volumes."
categories: ["Cloud", "Backup", "Storage"]
tags: ["google-cloud", "netapp-volumes", "snapshots", "backup", "storage"]
---

> **Original hands-on lab (GSP1312):** [https://www.cloudskillsboost.google/focuses/124381?parent=catalog](https://www.cloudskillsboost.google/focuses/124381?parent=catalog)

Google Cloud NetApp Volumes is a fully managed data storage service with built-in support for NFSv3, NFSv4.1, and SMB protocols.

[Snapshots](https://cloud.google.com/netapp/volumes/docs/configure-and-use/volume-snapshots/overview) are virtual point-in-time versions of a volume that can be taken manually or on a schedule. They can be accessed using standard file system commands, provide an RPO as low as one hour, and only consume additional volume space for blocks modified after the snapshot is created. Snapshots also let users restore individual files and directories directly, significantly reducing RTO.

### Objectives

- Create manual snapshots.
- Restore specific files from a snapshot.
- Schedule automatic snapshots.
- Revert an entire volume from a snapshot.

### Prerequisites

- Familiarity with creating and mounting volumes in [Getting Started with Google Cloud NetApp Volumes](/posts/2024-03-12-getting-started-with-google-cloud-netapp-volumes/).

## Task 1. Mount the Volume

Assuming an existing volume (`volume1`, share `share1`) and Linux VM (`vm1`):

1. Open **Compute Engine → VM Instances** in the Google Cloud console and click **SSH** for `vm1`.
2. In **NetApp Volumes → Volumes**, open the overflow menu for `volume1` and select **Mount Instructions**.
3. Run the mount commands in your SSH terminal (using the unique IP address from your volume's Mount Instructions):

```bash
sudo apt-get install nfs-common -y
sudo mkdir /share1
sudo mount -t nfs -o rw,hard,rsize=65536,wsize=65536,vers=3,tcp <IP_ADDRESS>:/share1 /share1
df -h | grep share1
```

## Task 2. Create a Manual Snapshot

1. In `vm1`, create sample directories and files on the mounted volume:

```bash
sudo mkdir /share1/folder1
sudo mkdir /share1/folder2
sudo bash -c 'echo "important" > /share1/file1.txt'
sudo bash -c 'echo "top secret" > /share1/file2.txt'
```

2. Verify the contents of the volume:

```bash
sudo ls /share1
```

3. In the Google Cloud console, navigate to **NetApp Volumes → Volumes**.
4. In the row for `volume1`, open the overflow menu and select **Create snapshot**.
5. Set **Snapshot name** to `snapshot1`, leave the remaining options at their defaults, and click **Create**.
6. Click `volume1` and open the **Snapshots** tab to confirm `snapshot1` is listed.

## Task 3. Restore a File from a Snapshot

Snapshots allow self-service recovery of deleted or corrupted files and directories using standard OS commands on both Linux and Windows clients.

1. In **NetApp Volumes → Volumes**, click `volume1`, then click **Edit**.
2. Expand **Snapshot configuration** and verify that **Make snapshot directory visible** is enabled.
3. On `vm1`, delete `file1.txt` and verify it is gone:

```bash
sudo rm /share1/file1.txt
sudo ls /share1
```

4. List the mount point including hidden directories to inspect the `.snapshot` directory:

```bash
sudo ls -la /share1
sudo ls -la /share1/.snapshot
sudo ls -la /share1/.snapshot/snapshot1
```

You will see `file1.txt` preserved inside `snapshot1`.

5. Restore `file1.txt` back to the active filesystem and verify:

```bash
sudo cp /share1/.snapshot/snapshot1/file1.txt /share1/
sudo ls /share1
```

## Task 4. Schedule Snapshots for a Volume

In addition to manual snapshots, NetApp Volumes includes an integrated snapshot scheduler supporting hourly, daily, weekly, and monthly retention tiers.

1. In **NetApp Volumes → Volumes**, click `volume1` and click **Edit**.
2. Expand **Snapshot configuration** and check **Allow scheduled snapshots**.
3. Configure the schedule according to your RPO requirements—for example:
   - **Hourly**: Snapshots to keep = `24` (Minute = `0`)
   - **Daily**: Snapshots to keep = `7` (Hour = `0`, Minute = `0`)
   - **Weekly**: Snapshots to keep = `8` (Weekdays = `Sunday`, Hour = `0`, Minute = `0`)
   - **Monthly**: Snapshots to keep = `3` (Days of the month = `1`, Hour = `0`, Minute = `0`)
4. Click **Save**.

## Task 5. Restore the Entire Volume from a Snapshot

Google Cloud NetApp Volumes also supports instant volume reversion, rolling back all volume contents to the exact point in time a snapshot was captured.

1. On `vm1`, delete all the sample files and folders and verify the volume is empty:

```bash
sudo rm /share1/file1.txt
sudo rm /share1/file2.txt
sudo rm -rf /share1/folder1
sudo rm -rf /share1/folder2
sudo ls /share1
```

2. In the Google Cloud console, navigate to **NetApp Volumes → Volumes**, click `volume1`, and open the **Snapshots** tab.
3. In the row for `snapshot1`, open the overflow menu and select **Revert**.
4. Review the details, click **Revert**, type `volume1` to confirm, and click **Revert**.

> **Note:** Reverting a volume is a permanent operation that cannot be undone.

5. On `vm1`, confirm that all files and directories have been recovered:

```bash
sudo ls /share1
```

## Summary

You have created manual snapshots, recovered an individual deleted file via the `.snapshot` directory, configured automated snapshot schedules, and reverted an entire volume to a previous point in time. Explore more in the [Google Cloud NetApp Volumes documentation](https://cloud.google.com/netapp/volumes/docs/discover/overview).
