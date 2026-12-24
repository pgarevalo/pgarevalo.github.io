---
title: "Checking SnapMirrored LUN Serial Numbers in NetApp ONTAP"
date: 2016-04-05
description: "A PowerShell script using the NetApp PowerShell Toolkit to verify that SnapMirrored destination LUN serial numbers match their source LUNs and generate remediation commands on mismatch."
summary: "A PowerShell script using the NetApp PowerShell Toolkit to verify that SnapMirrored destination LUN serial numbers match their source LUNs and generate remediation commands on mismatch."
categories: ["Storage", "Automation"]
tags: ["netapp", "ontap", "snapmirror", "powershell", "automation"]
---

> **GitHub repository:** [https://github.com/pgarevalo/check-netapp-snapmirrored-luns](https://github.com/pgarevalo/check-netapp-snapmirrored-luns)

When replicating LUNs between two NetApp clustered Data ONTAP (cDOT) clusters with SnapMirror, keeping the destination LUN's serial number identical to the source LUN's serial number is critical for clean disaster recovery failovers. If a mismatch goes unnoticed, hosts or hypervisors may not recognize the replicated LUN as the same device when failing over.

To automate this check, I wrote a PowerShell script using the **NetApp Data ONTAP PowerShell Toolkit** that compares the serial number of every SnapMirrored destination LUN against its corresponding source LUN and outputs the exact remediation commands whenever a mismatch is found.

### Target Scenario & Prerequisites

This script was built for the following SnapMirror topology:

- One source SVM hosting the production LUNs.
- One destination SVM hosting only SnapMirror destination volumes replicated from that source SVM (no local production volumes).
- One LUN per volume.
- The **NetApp Data ONTAP PowerShell Toolkit** installed on the host running the script (`Connect-NcController`, `Get-NcSnapmirror`, `Get-NcLun`, `Get-NcLunSerialNumber`).

### Setup

First, run `create_securestring_file.ps1` once per cluster to save encrypted credential files (`.\<ClusterName>.txt`) using PowerShell `SecureString`:

```powershell
.\create_securestring_file.ps1
```

Next, edit the runtime variables at the top of `check_snapmirrored_luns.ps1` to match your source and destination clusters and SVMs:

```powershell
$username = "admin"
$sourceClusterName = "MySourceCDOT"
$sourceClusterIP = "192.168.0.5"
$sourceSVM = "mySourceSVM"
$destinationClusterName = "myDestinationCDOT"
$destinationClusterIP = "192.168.0.6"
$destinationSVM = "myDestinationSVM"
```

### Usage & How It Works

Run the verification script:

```powershell
.\check_snapmirrored_luns.ps1
```

The script performs the following steps:

1. Connects over HTTPS to the destination cluster and enumerates SnapMirror relationships for `$destinationSVM` via `Get-NcSnapmirror`.
2. Collects the LUN path and serial number for each replicated destination volume.
3. Connects to the source cluster and compares each destination LUN serial number against the source LUN in `$sourceSVM`.
4. Reports `OK` for matching LUNs. If any serial number does not match, it prints the exact ONTAP CLI commands needed to fix it on the destination cluster:

```text
snapmirror break -destination-path <destinationSVM>:<volume>
lun offline -vserver <destinationSVM> -path <lunPath>
lun modify -vserver <destinationSVM> -path <lunPath> -serial <sourceLunSerial>
lun online -vserver <destinationSVM> -path <lunPath>
snapmirror resync -destination-path <destinationSVM>:<volume> -force true
```

Once those commands have been applied on the destination cluster, re-run `check_snapmirrored_luns.ps1` to confirm all LUN serial numbers match.

The complete source code (`check_snapmirrored_luns.ps1` and `create_securestring_file.ps1`) is available on GitHub at [pgarevalo/check-netapp-snapmirrored-luns](https://github.com/pgarevalo/check-netapp-snapmirrored-luns).
