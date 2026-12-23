---
title: "Deploying Trident in Kubernetes"
date: 2019-04-10
description: "Installation process for Trident, NetApp's persistent storage orchestrator, on a Kubernetes cluster."
summary: "Installation process for Trident, NetApp's persistent storage orchestrator, on a Kubernetes cluster."
categories: ["Containers", "Storage"]
tags: ["trident", "kubernetes", "netapp", "ontap", "persistent-storage"]
---

[Trident](https://github.com/NetApp/trident) is an open-source project fully maintained by NetApp. It was designed from the ground up to meet the persistent storage requirements of containerized applications.

After [installing Kubernetes with kubeadm](/posts/2019-04-05-installing-kubernetes-with-kubeadm/), we will install Trident, which runs as a pod inside the Kubernetes cluster itself. This pod is provisioned as a Kubernetes Deployment composed of two containers: an `etcd` container that stores metadata for persistent volumes, and a `trident-main` container. The `etcd` container uses a persistent volume to store its data.

### Prerequisites

For the installation to succeed, the nodes must be able to mount the persistent volume for the `etcd` container during setup. Therefore, you need to install the NFS and iSCSI packages on the Kubernetes cluster nodes and connect the iSCSI initiators to the iSCSI IP address of the storage array's SVM.

```shell
yum install nfs-utils -y
yum install -y iscsi-initiator-utils
iscsiadm --mode discovery --op update --type sendtargets --portal 192.168.0.202
iscsiadm --mode node -l all
iscsiadm --mode session
```

Also create a dedicated namespace in Kubernetes.

```shell
kubectl create namespace trident
```

### Installation

First, download the Trident installer package (version 19.01.0 in this example) and extract it.

```shell
wget https://github.com/NetApp/trident/releases/download/v19.01.0/trident-installer-19.01.0.tar.gz

tar -xf trident-installer-19.01.0.tar.gz
```

The `sample-input` directory contains sample configuration files for backends, storage classes, and persistent volume claims. To simplify the installation, copy a sample backend file into the `setup` directory and edit it with your environment details. In this example, we use a NAS Storage Virtual Machine for this initial persistent volume.

```shell
cp sample-input/backend-ontap-nas.json setup/backend.json

cat setup/backend.json
{
    "version": 1,
    "storageDriverName": "ontap-nas",
    "backendName": "ONTAP NAS",
    "managementLIF": "192.168.0.200",
    "dataLIF": "192.168.0.201",
    "svm": "kubernetes",
    "username": "vsadmin",
    "password": "password"
}
```

Run the installer.

```shell

./tridentctl install -n trident
INFO Created installer service account.            serviceaccount=trident-installer
INFO Waiting for object to be created.             objectName=clusterRole
INFO Created installer cluster role.               clusterrole=trident-installer
INFO Waiting for object to be created.             objectName=clusterRoleBinding
INFO Created installer cluster role binding.       clusterrolebinding=trident-installer
INFO Created installer configmap.                  configmap=trident-installer
INFO Waiting for object to be created.             objectName=installerPod
INFO Created installer pod.                        pod=trident-installer
INFO Waiting for Trident installer pod to start.
INFO Trident installer pod started.                namespace=trident pod=trident-installer
INFO Starting Trident installation.                namespace=trident
INFO Created service account.
INFO Created cluster role.
INFO Created cluster role binding.
INFO Created Trident deployment.
INFO Waiting for Trident pod to start.
INFO Trident pod started.                          namespace=trident pod=trident-764d46d5d8-dhnll
INFO Waiting for Trident REST interface.
INFO Trident REST interface is up.                 version=19.01.0
INFO Trident installation succeeded.
INFO Waiting for Trident installer pod to finish.
INFO Trident installer pod finished.               namespace=trident pod=trident-installer
INFO Deleted installer pod.                        pod=trident-installer
INFO Deleted installer configmap.                  configmap=trident-installer
INFO In-cluster installation completed.
INFO Deleted installer cluster role binding.
INFO Deleted installer cluster role.
INFO Deleted installer service account.
```

Once the installation completes successfully, you can verify the installed version of Trident.

```shell
./tridentctl version -n trident
+----------------+----------------+
| SERVER VERSION | CLIENT VERSION |
+----------------+----------------+
| 19.01.0        | 19.01.0        |
+----------------+----------------+
```

On the ONTAP storage system, the volume for the `etcd` container has been automatically provisioned.

```shell
ontap::> volume show -vserver kubernetes
Vserver   Volume       Aggregate    State      Type       Size  Available Used%
--------- ------------ ------------ ---------- ---- ---------- ---------- -----
kubernetes trident_trident aggr_n3_DL_Data online RW       2GB     2.00GB    0%
```

Trident is deployed as a Kubernetes Deployment, and you can inspect the pod for details.

```shell
kubectl get deployment -n trident
NAME      READY   UP-TO-DATE   AVAILABLE   AGE
trident   1/1     1            1           5d22h

kubectl get pod -n trident
NAME                       READY   STATUS    RESTARTS   AGE
trident-764d46d5d8-dhnll   2/2     Running   0          2m19s
```

On the Kubernetes node running the pod, you can see and inspect both containers.

```shell
docker ps
CONTAINER ID        IMAGE                   COMMAND                  CREATED             STATUS              PORTS               NAMES
e76d386fca73        643c21638c1c            "/usr/local/bin/etcd…"   5 days ago          Up 5 days                               k8s_etcd_trident-764d46d5d8-dhnll_trident_f551eabd-56fe-11e9-a678-0050569654ca_0
e047298c8a87        1a74b69a7a5d            "/usr/local/bin/trid…"   5 days ago          Up 5 days                               k8s_trident-main_trident-764d46d5d8-dhnll_trident_f551eabd-56fe-11e9-a678-0050569654ca_0
```
