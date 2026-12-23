---
title: "Managing Azure NetApp Files with Azure CLI"
date: 2020-02-11
description: "Step-by-step guide to managing Azure NetApp Files accounts, capacity pools, volumes, and snapshots using Azure CLI."
summary: "Step-by-step guide to managing Azure NetApp Files accounts, capacity pools, volumes, and snapshots using Azure CLI."
categories: ["Cloud", "Storage"]
tags: ["azure", "azure-netapp-files", "azure-cli", "netapp", "storage"]
---

Azure NetApp Files is Microsoft Azure's enterprise-grade, high-performance managed file storage service. Within your Azure subscription, you first need to create an Azure NetApp account before you can provision a capacity pool. Each pool has a service level—Standard, Premium, or Ultra—providing up to 16 MiB/s, 64 MiB/s, or 128 MiB/s of throughput respectively per 1 TiB of volume capacity. The minimum capacity for each pool is 4 TiB. From each pool, you can create as many volumes as needed, ranging from a minimum of 100 GiB up to a maximum of 100 TiB.

![](/img/Gestionar-Azure-NetApp-Files-con-Azure-CLI-001.png)

Before getting started, update Azure CLI to the latest version:

```powershell
Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows \
   -OutFile .\AzureCLI.msi; Start-Process msiexec.exe \
   -Wait -ArgumentList '/I AzureCLI.msi /quiet'
```

### Account Management

After signing in with your credentials, create an Azure NetApp account and verify its status:

```powershell
az login

$RESOURCE_GROUP="Mi_Grupo_Recurso"
$ANF_ACCOUNT_NAME="Mi_Cuenta_ANF"
$LOCATION="eastus"

az netappfiles account create --resource-group $RESOURCE_GROUP \
   --location $LOCATION --account-name $ANF_ACCOUNT_NAME

az netappfiles account list --resource-group $RESOURCE_GROUP
```

### Capacity Pool Management

Once the account is created, you can provision a capacity pool. In this example, we create a 4 TiB Standard capacity pool and then list it to verify its status:

```powershell
az netappfiles pool create --resource-group $RESOURCE_GROUP \
   --location $LOCATION --account-name $ANF_ACCOUNT_NAME \
   --pool-name anf_standard --size 4 --service-level Standard

az netappfiles pool list -g $RESOURCE_GROUP --account-name $ANF_ACCOUNT_NAME
```

### Volume Management

On top of the capacity pool created above, you can create file volumes with the required capacity. In this example, we create a 100 GiB volume accessible over NFS:

```powershell
az netappfiles volume create -g $RESOURCE_GROUP 
   --account-name $ANF_ACCOUNT_NAME --pool-name anf_standard \
   --name mi_volumen --location $LOCATION --service-level Standard \
   --usage-threshold 100 --file-path "mi_volumen" --vnet mi_red_virtual \
   --subnet default --protocol-types NFSv3

az netappfiles volume list -g $RESOURCE_GROUP \
   --account-name $ANF_ACCOUNT_NAME --pool-name anf_standard
```

### Snapshot Management

To create and list a snapshot of an existing volume, run the following commands:

```powershell
az netappfiles snapshot create -g $RESOURCE_GROUP \
   --account-name $ANF_ACCOUNT_NAME --pool-name anf_standard \
   --volume-name mi_volumen --name mi_snapshot1 -l $LOCATION

az netappfiles snapshot list -g $RESOURCE_GROUP \
   --account-name $ANF_ACCOUNT_NAME --pool-name anf_standard \
   --volume-name mi_volumen
```
