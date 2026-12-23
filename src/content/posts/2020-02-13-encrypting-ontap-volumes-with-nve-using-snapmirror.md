---
title: "Encrypting ONTAP Volumes with NVE and SnapMirror"
date: 2020-02-13
description: "Steps to encrypt NetApp ONTAP volumes replicated with SnapMirror using NetApp Volume Encryption (NVE)."
summary: "Steps to encrypt NetApp ONTAP volumes replicated with SnapMirror using NetApp Volume Encryption (NVE)."
categories: ["Storage"]
tags: ["netapp", "ontap", "nve", "snapmirror", "encryption"]
---

NetApp Volume Encryption (NVE) is a software-based technology that encrypts volume data at rest on ONTAP storage systems. When using DP-type SnapMirror replication, follow these steps to encrypt both the source and destination volumes:

### Stop Replication

```powershell
destino> snapmirror quiesce -destination-path svm_destino:volumen_destino

destino> snapmirror break -destination-path svm_destino:volumen_destino
```

### Encrypt Source and Destination Volumes

```powershell
origen> volume encryption conversion start -vserver svm_origen -volume volumen_origen

destino> volume encryption conversion start -vserver svm_destino -volume volumen_destino
```

### Resynchronize Replication

```powershell
destino> snapmirror resync -destination-path svm_destino:volumen_destino
```
