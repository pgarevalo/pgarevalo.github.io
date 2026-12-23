---
title: "Dynamic Volume Provisioning on GKE with Google Cloud NetApp Volumes"
date: 2024-08-08
description: "Step-by-step guide to deploying NetApp Trident on Google Kubernetes Engine (GKE) and dynamically provisioning Persistent Volumes backed by Google Cloud NetApp Volumes."
summary: "Step-by-step guide to deploying NetApp Trident on Google Kubernetes Engine (GKE) and dynamically provisioning Persistent Volumes backed by Google Cloud NetApp Volumes."
categories: ["Cloud", "Containers", "Storage"]
tags: ["google-cloud", "gke", "kubernetes", "netapp-volumes", "trident", "csi"]
---

> **Original hands-on lab (GSP1309):** [https://www.cloudskillsboost.google/focuses/124121?parent=catalog](https://www.cloudskillsboost.google/focuses/124121?parent=catalog)

NetApp Trident enables consumption and management of storage resources across NetApp storage platforms, including Google Cloud NetApp Volumes. Trident is a Container Storage Interface (CSI) compliant dynamic storage orchestrator that integrates natively with Kubernetes, running as a Controller Pod plus a Node Pod on each worker node in the cluster.

This guide walks through deploying NetApp Trident on Google Kubernetes Engine (GKE), configuring the `google-cloud-netapp-volumes` backend and StorageClass, and dynamically provisioning a ReadWriteMany Persistent Volume Claim (PVC).

### Objectives

- Deploy NetApp Trident on a GKE cluster.
- Configure IAM credentials, a Kubernetes Secret, a `TridentBackendConfig`, and a `StorageClass`.
- Dynamically provision a Persistent Volume with a Persistent Volume Claim.

### Prerequisites

- A GKE cluster (`cluster1`) and an existing Google Cloud NetApp Volumes Flex storage pool in the same VPC and zone.

## Task 1. Deploy NetApp Trident

### Connect to the Kubernetes Cluster

In Google Cloud Shell, fetch credentials for your GKE cluster and verify node connectivity:

```bash
gcloud container clusters get-credentials cluster1 \
  --zone <ZONE> \
  --project <PROJECT_ID>

kubectl get nodes
```

### Download and Install NetApp Trident

1. Download and extract the Trident installer:

```bash
wget https://github.com/NetApp/trident/releases/download/v26.06.2/trident-installer-26.06.2.tar.gz
tar -xf trident-installer-26.06.2.tar.gz
cd trident-installer
```

2. Install the Trident orchestrator Custom Resource Definition (CRD):

```bash
kubectl create -f deploy/crds/trident.netapp.io_tridentorchestrators_crd_post1.16.yaml
```

3. Create the `trident` namespace and deploy the Trident operator:

```bash
kubectl create ns trident
kubectl create -f deploy/bundle.yaml
```

4. Wait until the operator pod is `Running`:

```bash
kubectl get pods -n trident
```

```text
NAME                               READY   STATUS    RESTARTS   AGE
trident-operator-5867b7f94d-x7f4l  1/1     Running   0          18s
```

5. Deploy the `TridentOrchestrator` custom resource (which creates the controller pod and a node pod on each worker node):

```bash
kubectl apply -f deploy/crds/tridentorchestrator_cr.yaml
```

6. Verify that all Trident pods are `Running`:

```bash
kubectl get pods -n trident
```

```text
NAME                                  READY   STATUS    RESTARTS   AGE
trident-controller-6f766d985-cq288    6/6     Running   0          30s
trident-node-linux-2mhj6              2/2     Running   0          30s
trident-node-linux-jrl5q              2/2     Running   0          30s
trident-node-linux-rjnx4              2/2     Running   0          30s
trident-operator-5867b7f94d-x7f4l     1/1     Running   0          116s
```

## Task 2. Configure the Requirements

### Create and Configure a Google Cloud Service Account

1. Create a dedicated service account and grant it `roles/netapp.admin`:

```bash
gcloud iam service-accounts create netapp-trident \
  --description="Service account for NetApp Trident" \
  --display-name="NetApp Trident"

gcloud projects add-iam-policy-binding <PROJECT_ID> \
  --member="serviceAccount:netapp-trident@<PROJECT_ID>.iam.gserviceaccount.com" \
  --role=roles/netapp.admin
```

2. In the Google Cloud console, go to **IAM & Admin → Service Accounts**, select `netapp-trident`, open the **Keys** tab, and click **Add Key → Create new key** in **JSON** format to download the key file.

### Create a Kubernetes Secret

Create `gcnv-secret.yaml` containing the `private_key_id` and `private_key` values from your downloaded service account JSON key:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: gcnv-secret
type: Opaque
stringData:
  private_key_id: "<PRIVATE_KEY_ID>"
  private_key: "<PRIVATE_KEY>"
```

Apply and verify the secret in the `trident` namespace:

```bash
kubectl create -f gcnv-secret.yaml -n trident
kubectl get secrets -n trident
```

### Create a Trident Backend

A [Trident backend](https://docs.netapp.com/us-en/trident/trident-use/backends.html) defines how Trident communicates with the storage platform and provisions volumes from it.

1. Retrieve your Google Cloud project number:

```bash
gcloud projects describe --format='value(projectNumber)' $(gcloud config get-value project)
```

2. Create `gcnv-backend-zonal-flex.yaml`, replacing `<PROJECT_NUMBER>`, `<ZONE>`, `<PROJECT_ID>`, and `<CLIENT_ID>` (from your JSON key):

```yaml
apiVersion: trident.netapp.io/v1
kind: TridentBackendConfig
metadata:
  name: gcnv-zonal-flex
spec:
  version: 1
  storageDriverName: google-cloud-netapp-volumes
  backendName: gcnv-zonal-flex
  projectNumber: '<PROJECT_NUMBER>'
  location: <ZONE>
  apiKey:
    type: service_account
    project_id: <PROJECT_ID>
    client_email: netapp-trident@<PROJECT_ID>.iam.gserviceaccount.com
    client_id: '<CLIENT_ID>'
    auth_uri: https://accounts.google.com/o/oauth2/auth
    token_uri: https://oauth2.googleapis.com/token
    auth_provider_x509_cert_url: https://www.googleapis.com/oauth2/v1/certs
    client_x509_cert_url: https://www.googleapis.com/robot/v1/metadata/x509/netapp-trident@<PROJECT_ID>.iam.gserviceaccount.com
  credentials:
    name: gcnv-secret
  storage:
    - labels:
        performance: flex
        availability: zonal
      serviceLevel: flex
```

3. Apply and verify the backend configuration:

```bash
kubectl create -f gcnv-backend-zonal-flex.yaml -n trident
kubectl get tridentbackendconfig -n trident
```

### Create a Kubernetes StorageClass

Create `gcnv-storageclass-zonal-flex.yaml` to map a Kubernetes `StorageClass` to the zonal Flex backend:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gcnv-zonal-flex
provisioner: csi.trident.netapp.io
parameters:
  backendType: "google-cloud-netapp-volumes"
  selector: "performance=flex; availability=zonal"
allowVolumeExpansion: true
```

Create and verify the `StorageClass`:

```bash
kubectl create -f gcnv-storageclass-zonal-flex.yaml
kubectl get sc
```

## Task 3. Create a Persistent Volume Claim

1. Create `gcnv-pvc-zonal-flex.yaml` requesting a 1 GiB `ReadWriteMany` volume:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc-zonal-flex
spec:
  accessModes:
    - ReadWriteMany
  storageClassName: gcnv-zonal-flex
  resources:
    requests:
      storage: 1Gi
```

2. Create the PVC and verify that both the PVC and dynamically provisioned PV are bound:

```bash
kubectl create -f gcnv-pvc-zonal-flex.yaml
kubectl get pvc
kubectl get pv
```

3. In the Google Cloud console, navigate to **NetApp Volumes → Volumes** and verify that a corresponding NetApp volume (`pvc-...`) was dynamically created inside your storage pool.

## Summary

You have installed NetApp Trident on GKE, configured a `google-cloud-netapp-volumes` backend and `StorageClass`, and dynamically provisioned a `ReadWriteMany` Persistent Volume backed by Google Cloud NetApp Volumes. Learn more in the [Google Cloud NetApp Volumes documentation](https://cloud.google.com/netapp/volumes/docs/discover/overview).
