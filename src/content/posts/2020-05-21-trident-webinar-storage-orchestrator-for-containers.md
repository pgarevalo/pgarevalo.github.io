---
title: "Trident Webinar: The Storage Orchestrator for Containers"
date: 2020-05-21
description: "Hands-on walkthrough from the NetApp Trident webinar covering installation on OpenShift, access modes, Kubernetes controllers, volume import, CSI snapshots with FlexClone, and hybrid cloud bursting."
summary: "Hands-on walkthrough from the NetApp Trident webinar covering installation on OpenShift, access modes, Kubernetes controllers, volume import, CSI snapshots with FlexClone, and hybrid cloud bursting."
categories: ["Containers", "Storage", "Cloud"]
tags: ["netapp", "trident", "kubernetes", "openshift", "ontap", "csi"]
---

> **Original repository (in Spanish):** [https://github.com/netappspain/webinar-trident](https://github.com/netappspain/webinar-trident)

The data storage layer is a critical piece of any container architecture. In this webinar session, we covered the key aspects to consider when selecting persistent storage for Docker, upstream Kubernetes, or Red Hat OpenShift, and demonstrated how **NetApp Trident**—NetApp's CSI-compliant persistent storage orchestrator—solves real-world stateful container challenges.

You can watch the full webinar recording (in Spanish) on [YouTube](https://www.youtube.com/watch?v=H4eR6h0yQuk).

The live demonstration was built on **Red Hat OpenShift 4.4**, **NetApp ONTAP**, and **NetApp Trident 20.04**, organized into six practical scenarios. All YAML templates and detailed OpenShift UI screenshots are available in the [GitHub repository](https://github.com/netappspain/webinar-trident).

## 1. Initial Setup

### Installing Trident

Create a dedicated `trident` namespace, download Trident 20.04, and install it using `tridentctl`:

```shell
oc create namespace trident

wget https://github.com/NetApp/trident/releases/download/v20.04.0/trident-installer-20.04.0.tar.gz
tar -xf trident-installer-20.04.0.tar.gz
cd trident-installer

./tridentctl install -n trident
```

Once installed, OpenShift displays the Trident controller Deployment pod and per-node DaemonSet pods running in the `trident` namespace:

![Trident pods running in OpenShift](/img/webinar-trident/trident-running.png)

### Creating Storage Backends and StorageClasses

Define two ONTAP storage backends—one using `ontap-nas` (NFS) and one using `ontap-san` (iSCSI)—and create corresponding Kubernetes `StorageClass` objects backed by the Trident CSI provisioner:

```shell
tridentctl create backend --filename backend-nas.json -n trident
tridentctl create backend --filename backend-san.json -n trident

oc apply -f sc-san.yaml
oc apply -f sc-nas.yaml
```

![Trident NAS and SAN StorageClasses in OpenShift](/img/webinar-trident/storage-class.png)

## 2. Storage Access Modes (`RWO` vs. `RWX`)

Persistent Volumes (PVs) support specific access modes depending on the underlying storage protocol, and Persistent Volume Claims (PVCs) are matched to PVs by access mode and requested capacity:

| Access Mode | Abbreviation | Description |
| :---: | :---: | :--- |
| `ReadWriteOnce` | RWO | The volume can be mounted as read-write by a single node |
| `ReadOnlyMany` | ROX | The volume can be mounted as read-only by many nodes |
| `ReadWriteMany` | RWX | The volume can be mounted as read-write by many nodes |

In the demo ([`2_access_mode`](https://github.com/netappspain/webinar-trident/blob/master/2_access_mode/access_mode.md)), we create one `ReadWriteOnce` PVC using the `ontap-san` StorageClass and one `ReadWriteMany` PVC using the `ontap-nas` StorageClass. Trident automatically provisions the corresponding NFS volume and iSCSI LUN on ONTAP:

![ONTAP volumes provisioned by Trident](/img/webinar-trident/ontap-volumes.png)

![ONTAP LUN provisioned by Trident](/img/webinar-trident/ontap-luns.png)

When instantiating a sample web application against each PVC, the `RWX` pod mounts an NFS export while the `RWO` pod attaches a block LUN.

## 3. Kubernetes Controllers: Deployments vs. StatefulSets

Kubernetes provides several workload controllers (`ReplicaSet`, `Deployment`, `StatefulSet`, `DaemonSet`). Choosing the right controller is tightly linked to your storage access mode:

- **Deployments** (originally designed for stateless workloads) share a single PVC across replicas and therefore require `ReadWriteMany` (`RWX`) storage when stateful persistence is shared.
- **StatefulSets** (designed for stateful workloads) provision an independent PVC per pod replica via `volumeClaimTemplates`, pairing naturally with `ReadWriteOnce` (`RWO`) storage.

![Comparison of Deployment with RWX storage vs. StatefulSet with RWO storage](/img/webinar-trident/deployment-vs-statefulset.png)

In the demo ([`3_k8s_controllers`](https://github.com/netappspain/webinar-trident/blob/master/3_k8s_controllers/k8s_controllers.md)), we deploy a 3-tier To-Do application (web frontend, API service, and database backend) and horizontally scale a `Deployment` versus a `StatefulSet` from 1 to 2 replicas to observe how PVCs and PVs behave:

![3-tier To-Do application architecture](/img/webinar-trident/todo-app-3tier-architecture.png)

## 4. Volume Import (Lift & Shift)

Many organizations have legacy workloads running on traditional servers whose data already lives on an ONTAP NFS volume. With Trident's `import volume` command ([`4_volume_import`](https://github.com/netappspain/webinar-trident/blob/master/4_volume_import/volume_import.md)), you can bring an existing ONTAP volume directly under Kubernetes management without copying a single byte of data:

```shell
tridentctl import volume BackendForNAS website -f 4_volume_import/pvc-website.yaml -n trident
```

Trident creates the matching PV and PVC while preserving all existing data and permissions, allowing the legacy web application to be lifted and shifted straight into OpenShift.

## 5. CSI Snapshots and Space-Efficient Cloning (FlexClone)

Using a shared COVID-19 CSV dataset stored on an ONTAP NFS volume (`datalake`), the fifth demo ([`5_CSI_Snapshot`](https://github.com/netappspain/webinar-trident/blob/master/5_CSI_Snapshot/csi_snapshot.md)) shows how data science teams can work on isolated copies of a large dataset without duplicating storage capacity:

1. Import the existing NFS data lake volume into Kubernetes:

```shell
tridentctl import volume BackendForNAS datalake -f 5_CSI_Snapshot/pvc-datalake.yaml -n trident
```

2. Create a CSI `VolumeSnapshot` backed by an ONTAP snapshot:

```yaml
apiVersion: snapshot.storage.k8s.io/v1beta1
kind: VolumeSnapshot
metadata:
  name: snap-datalake
  namespace: 4-webinar
spec:
  volumeSnapshotClassName: csi-snapclass
  source:
    persistentVolumeClaimName: datalake
```

```shell
oc describe volumesnapshot snap-datalake -n 4-webinar
```

![ONTAP snapshot created via Kubernetes CSI VolumeSnapshot](/img/webinar-trident/csi-snapshot.png)

3. Instantiate independent Jupyter environments for multiple data scientists by creating PVCs referencing the `VolumeSnapshot` as a `dataSource`. Under the hood, ONTAP creates instant, space-efficient **FlexClone** volumes—giving each user an isolated read-write copy of the data lake without tripling storage consumption:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ${APPLICATION_NAME}
spec:
  accessModes:
    - ReadWriteMany
  resources:
    requests:
      storage: 100Ti
  storageClassName: nas
  dataSource:
    name: snap-datalake
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io
```

## 6. Hybrid Cloud Kubernetes (Cloud Bursting & Dev/Test)

The final demo ([`6_K8s_on_cloud`](https://github.com/netappspain/webinar-trident/blob/master/6_K8s_on_cloud/k8s_on_cloud.md)) showcases moving stateful containerized applications into the public cloud using NetApp Data Fabric.

An AWS VPC runs **Cloud Volumes ONTAP**, **NetApp Cloud Manager**, and an EC2 instance running lightweight Kubernetes (**k3s**):

![Hybrid cloud Kubernetes architecture with Cloud Volumes ONTAP on AWS](/img/webinar-trident/k8s-on-cloud-architecture.png)

Using NetApp SnapMirror managed through Cloud Manager, the on-premises `website` volume is replicated directly to Cloud Volumes ONTAP in AWS:

![ONTAP SnapMirror replication from on-premises to Cloud Volumes ONTAP in AWS](/img/webinar-trident/k8s-on-cloud-replication.png)

From the replicated volume in AWS, we create two instant, space-efficient read-write FlexClone volumes and import them into the k3s cluster using Trident:

```shell
curl -sfL https://get.k3s.io | sh -
kubectl create ns trident
./tridentctl install -n trident
tridentctl create backend --filename backend-cloud.json -n trident
kubectl apply -f sc-nas.yaml

tridentctl import volume BackendForNAS website_clone_1 -f pvc-clone-1.yaml -n trident
tridentctl import volume BackendForNAS website_clone_2 -f pvc-clone-2.yaml -n trident
```

Two Kubernetes Deployments expose these clones via `NodePort` services:

- **Clone 1** serves the exact production website replicated from on-premises—demonstrating a **cloud bursting** pattern.
- **Clone 2** receives updated application code (`v2`)—demonstrating instant **cloud-based development and testing** against fresh production data without impacting the on-premises environment.

All manifests, templates, and detailed screenshots for every step are available in [netappspain/webinar-trident](https://github.com/netappspain/webinar-trident).
