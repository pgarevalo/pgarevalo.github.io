---
title: "Getting Started with the NetApp PowerShell Toolkit"
date: 2018-01-04
description: "Steps and a starter script example to get up and running with the NetApp PowerShell Toolkit."
summary: "Steps and a starter script example to get up and running with the NetApp PowerShell Toolkit."
categories: ["Automation", "Storage"]
tags: ["powershell", "netapp", "ontap", "automation"]
---

The NetApp [PowerShell Toolkit](https://mysupport.netapp.com/tools/info/ECMLP2310788I.html?productID=61926) bundles all NetApp PowerShell modules into a single package. It currently supports ONTAP storage systems across all variants (FAS, AFF, Cloud ONTAP) as well as E-Series arrays.

After running through the standard "Next, Next, Next" installer and opening a new PowerShell console, run the following command to open an HTML reference containing full details on the NetApp integration, every cmdlet, and usage examples:

```powershell
PS C:\> show-nchelp
```

Below is a first ["Hello World"](https://en.wikipedia.org/wiki/%22Hello,_World!%22_program)-style example script that lists all non-root volumes on an ONTAP array that do not have autosize enabled.

### Example Code

First, create a small script that prompts for the cluster password and saves it in encrypted form to a text file so you avoid storing plaintext passwords:

```powershell
# script name: create_securestring_file.ps1

$clusterName = Read-Host "What is the cluster's name?"
$password = Read-Host 'What is your password?' -AsSecureString

$PathFile = ".\$clusterName.txt"
$password | convertfrom-securestring | out-file $PathFile
```

The next script connects to an ONTAP array and lists all volumes that are not root volumes and do not have autosize enabled:

```powershell
# script name:  check_nonroot_vols_without_autosize.ps1

$clusterName = "cluster1"
$username = "admin"
$PathFile = ".\$clusterName.txt"

# Get the secured password from the cluster
$Secstr = cat $PathFile | convertto-securestring
$Cred = new-object -typename System.Management.Automation.PSCredential -argumentlist $username, $Secstr

# Connect to cluster
Write-Host "Connecting to cluster $destinationClusterName ... " -NoNewLine
$conn = Connect-NcController -Name $clusterName -HTTPS -Credential $Cred
if ($conn -eq $null)
    {
    Write-Host "Connection to host $destinationClusterName failed!" -foregroundcolor "red"
    break
    }
else {
    Write-Host "Done." -foregroundcolor "green"
}

Get-NcVol | ?{ ($_.VolumeStateAttributes.IsVserverRoot -eq $false) -and ($_.VolumeAutosizeAttributes.IsEnabled -eq $false) }
```

### Running the Example

Finally, here is the output from running both scripts:

```powershell
PS C:\> .\create_secure_password.ps1
What is the clusters name?: cluster1
What is your password?: ********
PS C:\>
PS C:\> .\check_nonroot_vols_without_autosize.ps1
Connecting to cluster  ... Done.

Name                      State       TotalSize  Used  Available Dedupe Aggregate                 Vserver
----                      -----       ---------  ----  --------- ------ ---------                 -------
myvol2                    online         1.0 GB    5%   972.3 MB False  aggr2_cluster1_01         svm1
svm1_vol01                online         1.0 GB    5%   971.4 MB False  aggr1_cluster1_01         svm1
```
