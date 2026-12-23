---
title: "Connecting Multiple VPC Networks to Filestore Using NCC"
date: 2026-05-04
description: "How to overcome VPC peering transitivity limits and share a Google Cloud Filestore instance across multiple VPCs using Network Connectivity Center Producer VPC spokes."
summary: "How to overcome VPC peering transitivity limits and share a Google Cloud Filestore instance across multiple VPCs using Network Connectivity Center Producer VPC spokes."
categories: ["Cloud", "Storage", "Networking"]
tags: ["google-cloud", "filestore", "ncc", "networking", "vpc", "nfs"]
---

> **Originally published at:** [https://discuss.google.dev/t/connecting-multiple-vpc-networks-to-filestore-using-ncc/358581](https://discuss.google.dev/t/connecting-multiple-vpc-networks-to-filestore-using-ncc/358581)

In the era of cloud-native architectures, data is rarely confined to a single environment. As organizations scale their Google Cloud footprint, the demand for centralized, high-performance file storage grows. Google Cloud Filestore, a fully managed NFS (Network File System) offering, is the go-to solution for many. However, as infrastructure grows more complex—spanning multiple Virtual Private Clouds (VPCs) for production, staging, and shared services—connecting these isolated islands to a single storage resource becomes a significant architectural hurdle.

This post explores how to leverage Network Connectivity Center (NCC) to bridge these gaps, specifically focusing on the **Producer VPC spoke** to enable seamless, multi-network access to Filestore.

## 1. The Need: Why Centralized Storage Matters

Modern enterprise environments rarely consist of a single, monolithic network. Most organizations adopt a multi-VPC strategy to enforce security boundaries, manage quotas, or separate environments by lifecycle (e.g., Production vs. Non-Production). Despite this separation, the need for shared data remains constant.

### Production and Non-Production Parity

Consider a media processing pipeline. Your Production VPC contains the high-availability engines that render video, while your Non-Production VPC contains the staging environment where developers test new algorithms. Both environments need access to the same multi-terabyte library of raw assets stored on a Filestore instance. Duplicating this data is not only cost-inefficient, it also introduces data consistency nightmares.

### Active Directory and NFSv4 Authentication

The complexity increases when security requirements mandate identity-based access. For Filestore instances using NFSv4.1, integration with an Active Directory (AD) server is often required for Kerberos authentication.

In many architectures, the AD domain controllers reside in a "Shared Services" or "Identity" VPC. If your Filestore instance is deployed in a "Data" VPC, the storage must be able to reach the AD server to authenticate users. Without a transitive networking solution, the Filestore service—which lives in a Google-managed producer network—remains isolated from the identity services it needs to function.

## 2. The Hurdle: The VPC Transitivity Challenge

To understand why this is difficult, we must look at how Google Cloud handles network interconnections. Traditionally, Filestore is deployed using Private Services Access (PSA). This creates a VPC Network Peering connection between your VPC (the consumer) and a Google-owned VPC (the producer) where the Filestore hardware actually resides.

While VPC Network Peering is efficient and low-latency, it has a fundamental constraint: **peering is not transitive**.

If VPC-A is peered with VPC-B, and VPC-B is peered with VPC-C, VPC-A cannot communicate with VPC-C. In the context of Filestore:

1. Your Production VPC is peered with the Filestore Producer VPC.
2. Your Non-Production VPC might be peered with the Production VPC (or connected via VPN).
3. **Result:** The Non-Production VPC cannot reach the Filestore instance because the route to the Filestore producer network cannot traverse the second peering hop.

Historically, architects bypassed this using complex workarounds:

- **Proxy VMs:** Deploying a fleet of VMs to act as NAT gateways or NFS proxies, adding latency, cost, and management overhead.
- **Cloud VPN Tunnels:** Creating redundant VPN loops between VPCs to exchange routes, which limits throughput.

Neither of these solutions is cloud-native or scalable for high-performance file workloads. This is where Network Connectivity Center changes the game.

## 3. The Solution: Configuring NCC with Producer VPC Spokes

Google Cloud Network Connectivity Center (NCC) provides a hub-and-spoke model for network management. While originally designed to connect on-premises sites via VPN and Interconnect, NCC now supports VPC-to-VPC connectivity and, crucially, [Producer VPC spokes](https://docs.cloud.google.com/network-connectivity/docs/network-connectivity-center/concepts/producer-vpc-spokes-overview).

By making the Filestore producer network a member of the NCC Hub, its routes can be propagated across the hub to every other connected VPC spoke, effectively bypassing the transitivity limits of standard peering.

The example environment for this post consists of:

1. One Filestore instance in the production project.

![Filestore instance in the production project](/img/filestore-ncc/step-01.png)

2. One GCE VM in the production project.

![GCE VM in the production project](/img/filestore-ncc/step-02.png)

3. One GCE VM in the non-production project.

![GCE VM in the non-production project](/img/filestore-ncc/step-03.png)

4. The goal is to build an NCC architecture that allows the GCE VM in the non-production project to mount the Filestore instance attached to the production project.

![NCC architecture diagram connecting production and non-production VPCs to Filestore](/img/filestore-ncc/step-04.png)

### Step-by-Step Configuration

#### Step 1: Create the NCC Hub

The Hub is the central administrative resource that links your networks together.

- In the Google Cloud Console, navigate to **Network Connectivity Center**.
- Create a new **Hub** to serve as the central router for your cross-VPC traffic.

![Creating the NCC Hub](/img/filestore-ncc/step-05.png)

#### Step 2: Attach the VPC Spokes

Next, bring your standard VPC networks into the hub:

- Create a spoke for your **Production VPC**.
- Create a spoke for your **Non-Production VPC**.
- Select the corresponding VPC network for each spoke. Once attached, these VPCs can exchange routes through the hub (with route export and import enabled).

![Attaching Production and Non-Production VPC spokes](/img/filestore-ncc/step-06.png)

#### Step 3: The Producer VPC Spoke

This is the critical step for Filestore access—connecting the Google-managed producer network where Filestore lives to your hub:

- When creating a new spoke, select the type **Producer VPC**.
- Select your **Production VPC** as the **Consumer VPC**.
- Specify the Service Networking connection (`servicenetworking-googleapis-com`).
- Google Cloud now takes the routes associated with the Filestore peering in your Production VPC and advertises them across the NCC Hub.

![Configuring the Producer VPC spoke for Filestore](/img/filestore-ncc/step-07.png)

#### Step 4: Routing and Firewall Rules

Once the spokes are active:

1. **Route propagation:** The Hub sees the Filestore IP range coming from the Producer Spoke and pushes the route into the Non-Production VPC.
2. **Firewalling:** Ensure that the Non-Production VPC has egress firewall rules allowing traffic to the Filestore IP range on standard NFS ports.

![Verified routes propagated across the NCC Hub](/img/filestore-ncc/step-08.png)

With the spokes active, the GCE VM in the non-production project can mount the Filestore instance attached to the production project:

```bash
root@dev:/# mount -t nfs 10.98.96.2:/instance /mnt/filestore/
root@dev:/# df -h | grep filestore
10.98.96.2:/instance  1.0T     0  1.0T   0% /mnt/filestore
```

## 4. Summary and Key Takeaways

By implementing Network Connectivity Center with [Producer VPC spokes](https://docs.cloud.google.com/network-connectivity/docs/network-connectivity-center/concepts/producer-vpc-spokes-overview), you transform Filestore from a siloed resource into a shared enterprise asset with a high-performance path across VPCs and zero proxy management overhead.

### Key Takeaways

- **Overcoming transitivity:** NCC resolves the non-transitive limitation of VPC peering, allowing Filestore to be reached from networks multiple hops away.
- **Security & identity:** Essential for NFSv4.1 deployments that require a central Active Directory for Kerberos authentication, enabling Filestore to communicate with AD servers in separate VPCs.
- **Operational efficiency:** Eliminates proxy VMs and complex VPN loops; NCC handles route advertisements dynamically.
- **Performance:** Traffic remains on Google's private backbone, preserving the high throughput and low latency of Filestore.

Centralizing storage with NCC saves money by avoiding data duplication and simplifies cloud networking—letting teams focus on building applications instead of managing network workarounds.
