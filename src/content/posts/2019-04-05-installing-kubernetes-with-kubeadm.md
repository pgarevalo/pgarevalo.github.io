---
title: "Installing Kubernetes with kubeadm"
date: 2019-04-05
description: "Step-by-step guide to installing Kubernetes using kubeadm on CentOS 7."
summary: "Step-by-step guide to installing Kubernetes using kubeadm on CentOS 7."
categories: ["Containers"]
tags: ["kubernetes", "kubeadm", "centos", "docker"]
---

Below are the steps to install Kubernetes on three CentOS 7 servers with a minimal installation using `kubeadm`. The goal of this setup is to have a small cluster ready for testing environments.

### Prerequisites

Verify that all three servers have network connectivity to each other and working name resolution. Perform the following tasks on all three servers.

Disable the firewall, since this is a test environment.

```shell
systemctl disable firewalld
systemctl stop firewalld
systemctl status firewalld
```

Disable SELinux.

```shell
setenforce 0
sed -i 's/SELINUX=enforcing/SELINUX=disabled/g' /etc/selinux/config
```

Update the `sysctl` settings.

```shell
cat <<EOF > /etc/sysctl.d/k8s.conf
net.bridge.bridge-nf-call-ip6tables = 1
net.bridge.bridge-nf-call-iptables = 1
EOF
sysctl -p
```

Disable swap and comment out the swap entries in `/etc/fstab`.

```shell
swapoff -a
vi /etc/fstab
```

### Installing Docker

```shell
yum install -y yum-utils device-mapper-persistent-data lvm2
 
yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo

yum update
yum install -y docker-ce-18.06.1.ce

mkdir /etc/docker

cat > /etc/docker/daemon.json <<EOF
{
"exec-opts": ["native.cgroupdriver=systemd"],
"log-driver": "json-file",
"log-opts": {
"max-size": "100m"
},
"storage-driver": "overlay2",
"storage-opts": [
"overlay2.override_kernel_check=true"
]
}
EOF

mkdir -p /etc/systemd/system/docker.service.d

systemctl daemon-reload
systemctl restart docker
systemctl enable docker
```

### Installing Kubernetes

Configure the Kubernetes repository so the packages can be downloaded.

```shell
cat <<EOF > /etc/yum.repos.d/kubernetes.repo
[kubernetes]
name=Kubernetes
baseurl=https://packages.cloud.google.com/yum/repos/kubernetes-el7-x86_64
enabled=1
gpgcheck=1
repo_gpgcheck=1
gpgkey=https://packages.cloud.google.com/yum/doc/yum-key.gpg https://packages.cloud.google.com/yum/doc/rpm-package-key.gpg
exclude=kube*
EOF
```

Install the specific versions of the Kubernetes packages.

```shell
yum install -y kubelet-1.13.5 kubeadm-1.13.5 kubectl-1.13.5 --disableexcludes=kubernetes
systemctl enable kubelet 
systemctl start kubelet
```

Initialize the cluster by running the following command **on the master node only**.

```shell
kubeadm init
```

Run the following commands as indicated in the output of the initialization command.

```shell
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
```

### Joining Nodes to the Cluster

On the remaining nodes, run the join command to add them to the cluster.

```shell
kubeadm join 192.168.0.11:6443 --token x0hs5a.z7cjeel7326m08hb --discovery-token-ca-cert-hash sha56:3827b8400d6030b41b3677a27f017e42ad52e5c252730bc57e975451c47350bd
```

### Managing the Cluster

Check the status of the cluster.

```shell
kubectl get pods --all-namespaces
kubectl get nodes
```

Configure the pod network for Kubernetes. In this example, we install Weave Net.

```shell
export kubever=$(kubectl version | base64 | tr -d '\n')
kubectl apply -f "https://cloud.weave.works/k8s/net?k8s-version=$kubever"
```

Verify the cluster status again.

```shell
kubectl get pods --all-namespaces
```
