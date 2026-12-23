---
title: "Resizing a Google Cloud NetApp Volumes Volume"
date: 2024-04-04
description: "Hands-on guide to growing and shrinking a Google Cloud NetApp Volumes volume without downtime and measuring the throughput impact with fio."
summary: "Hands-on guide to growing and shrinking a Google Cloud NetApp Volumes volume without downtime and measuring the throughput impact with fio."
categories: ["Cloud", "Storage"]
tags: ["google-cloud", "netapp-volumes", "performance", "nfs", "storage"]
---

> **Original hands-on lab (GSP1310):** [https://www.cloudskillsboost.google/focuses/124382?parent=catalog](https://www.cloudskillsboost.google/focuses/124382?parent=catalog)

Google Cloud NetApp Volumes is a fully managed data storage service for file-based workloads supporting NFSv3, NFSv4.1, and SMB. For the Premium and Extreme service levels, volume throughput scales dynamically with provisioned volume capacity—and you can grow or shrink volumes on the fly with zero downtime.

This guide shows how to mount a NetApp Volumes NFS share, benchmark its throughput with `fio`, and dynamically grow and shrink the volume while observing the real-time performance change.

### Objectives

- Grow the capacity of a Google Cloud NetApp Volumes volume.
- Shrink the capacity of a Google Cloud NetApp Volumes volume.
- Understand the throughput performance impact of resizing a volume.

### Prerequisites

- Familiarity with creating and mounting volumes in [Getting Started with Google Cloud NetApp Volumes](/posts/2024-03-12-getting-started-with-google-cloud-netapp-volumes/).

## Task 1. Mount the Volume

Assuming you have an existing 1 TiB Premium volume (`volume1`, share `share1`) and a Linux VM (`vm1`):

1. In the Google Cloud console, navigate to **NetApp Volumes → Volumes**.
2. Open **Compute Engine → VM Instances** in another tab and click **SSH** on `vm1`.
3. Back on **NetApp Volumes → Volumes**, open the overflow menu for `volume1` and select **Mount Instructions**.
4. In the SSH session on `vm1`, install the NFS utilities, create the mount point, and mount the volume using the exact IP address shown in the **Mount Instructions** panel:

```bash
sudo apt-get install nfs-common -y
sudo mkdir /share1
sudo mount -t nfs -o rw,hard,rsize=65536,wsize=65536,vers=3,tcp <IP_ADDRESS>:/share1 /share1
df -h | grep share1
```

## Task 2. Test Baseline Performance

The NetApp Volumes **Premium** and **Extreme** service levels determine throughput limits based on provisioned volume capacity, independent of storage pool capacity. Adding or removing volume capacity immediately increases or decreases the volume's maximum throughput limit.

1. Run `fio` in the SSH terminal to measure the maximum write throughput of the existing **1 TiB (1024 GiB)** Premium volume:

```bash
sudo fio --directory=/share1 --ioengine=libaio --rw=write --bs=64k \
  --iodepth=24 --size=50g --fallocate=none --direct=1 --runtime=9000 \
  --time_based --ramp_time=5 --numjobs=8 --name=netappvolumes
```

The output shows maximum throughput around **64 MiB/s** (`[w=64.0MiB/s]`), because the **Premium** service level provides **up to 64 KiB/s per GiB** of provisioned volume capacity:

- `Performance = Volume capacity × Service Level throughput`
- `Performance = 1024 GiB × 64 KiB/s/GiB = 64 MiB/s`

2. Press `Ctrl+C` to stop the benchmark.

## Task 3. Grow the Volume Capacity

1. In the Google Cloud console, navigate to **NetApp Volumes → Volumes**.
2. Click `volume1`, then click **Edit**.
3. Under **Volume details**, set the **Capacity** to `2048` (GiB) and click **Save**.
4. Verify in the VM SSH terminal that Linux immediately sees the new **2 TiB** capacity without remounting or downtime:

```bash
df -h | grep share1
```

5. Re-run the `fio` benchmark:

```bash
sudo fio --directory=/share1 --ioengine=libaio --rw=write --bs=64k \
  --iodepth=24 --size=50g --fallocate=none --direct=1 --runtime=9000 \
  --time_based --ramp_time=5 --numjobs=8 --name=netappvolumes
```

The throughput now doubles to around **128 MiB/s** (`[w=128.0MiB/s]`):

- `Performance = 2048 GiB × 64 KiB/s/GiB = 128 MiB/s`

6. Press `Ctrl+C` to stop the test.

## Task 4. Shrink the Volume Capacity

1. In the Google Cloud console, navigate to **NetApp Volumes → Volumes**.
2. Click `volume1`, then click **Edit**.
3. Under **Volume details**, reduce the **Capacity** to `512` (GiB) and click **Save**.
4. Verify that the VM reflects the updated **512 GiB** capacity immediately with no downtime:

```bash
df -h | grep share1
```

5. Run `fio` once more:

```bash
sudo fio --directory=/share1 --ioengine=libaio --rw=write --bs=64k \
  --iodepth=24 --size=50g --fallocate=none --direct=1 --runtime=9000 \
  --time_based --ramp_time=5 --numjobs=8 --name=netappvolumes
```

Throughput now caps at approximately **32 MiB/s** (`[w=32.0MiB/s]`):

- `Performance = 512 GiB × 64 KiB/s/GiB = 32 MiB/s`

6. Press `Ctrl+C` to stop the test.

## Summary

You have dynamically grown and shrunk a Google Cloud NetApp Volumes volume without downtime or client reconfiguration, and verified how provisioned volume capacity directly scales throughput on the Premium service level. Learn more in the [Google Cloud NetApp Volumes documentation](https://cloud.google.com/netapp/volumes/docs/discover/overview).
