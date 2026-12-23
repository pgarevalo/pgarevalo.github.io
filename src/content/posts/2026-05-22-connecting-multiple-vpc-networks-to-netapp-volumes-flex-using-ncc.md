---
title: "Connecting Multiple VPC Networks to NetApp Volumes Flex Using NCC"
date: 2026-05-22
description: "How to share Google Cloud NetApp Volumes Flex storage pools across multiple VPC networks and projects using Network Connectivity Center Producer VPC spokes."
summary: "How to share Google Cloud NetApp Volumes Flex storage pools across multiple VPC networks and projects using Network Connectivity Center Producer VPC spokes."
categories: ["Cloud", "Storage", "Networking"]
tags: ["google-cloud", "netapp-volumes", "ncc", "networking", "vpc", "storage"]
---

> **Originally published at:** [https://discuss.google.dev/t/connecting-multiple-vpc-networks-to-netapp-volumes-flex-using-ncc/365660](https://discuss.google.dev/t/connecting-multiple-vpc-networks-to-netapp-volumes-flex-using-ncc/365660)

In the landscape of enterprise storage, Google Cloud NetApp Volumes (GCNV) brings the performance and data management capabilities of ONTAP to Google Cloud. However, as organizations move beyond proof-of-concepts into multi-project architectures, they often hit a wall: the networking silo.

When you deploy a Flex storage pool, you do not want it trapped in a single VPC. You want it accessible from your production environment, your staging projects, and even your on-premises data centers for identity management.

This post breaks down how Network Connectivity Center (NCC) acts as a native bridge for NetApp Volumes Flex, letting you maximize the value of your storage pools across projects.

## 1. The Multi-Project Need: Efficiency and Identity

Enterprise IT is rarely a single-project operation. To maintain security boundaries and budget isolation, organizations split workloads across separate Google Cloud projects and VPCs. Yet storage architectures often demand a unified approach for two primary reasons:

### Multi-Project Connectivity

Instead of being restricted to a single network or project, GCNV Flex lets you connect the same volumes across different environments such as Production and Development. Centralizing storage access allows teams to share data securely across an entire Google Cloud organization without being boxed in by VPC boundaries.

### The On-Premises Identity Anchor

Security-conscious organizations typically extend their existing Active Directory (AD) into the cloud rather than recreating identity infrastructure. For GCNV volumes using SMB or dual-protocol access, the storage must communicate with AD Domain Controllers.

In hybrid environments, those AD servers often live on-premises behind Cloud Interconnect or Cloud VPN. If your GCNV instance is isolated inside a peered producer network, it has no native transitive route to reach on-premises domain controllers.

## 2. The Challenge: The Transitivity Trap

To deploy GCNV Flex, Google Cloud uses Private Services Access (PSA), creating a Google-managed **Producer VPC** peered to your consumer VPC. While this simplifies deployment, it introduces the VPC Network Peering transitivity limit: **peering is not transitive**.

If VPC-A is peered with VPC-B, and VPC-B is peered with VPC-C, VPC-A cannot communicate with VPC-C. In the context of NetApp Volumes:

1. Your Production VPC is peered with the NetApp Volumes Producer VPC.
2. Your Non-Production VPC might be peered with the Production VPC (or connected via VPN).
3. **Result:** The Non-Production VPC cannot reach the NetApp Volumes instance because routes to the producer network do not cross a second peering hop.

Historically, architects worked around this with:

- **Proxy VMs:** Deploying VMs as NAT gateways or NFS/SMB proxies, adding latency, cost, and operational overhead.
- **Cloud VPN Tunnels:** Building redundant VPN loops between VPCs to exchange routes, introducing throughput bottlenecks.

Neither approach is cloud-native or scalable for high-performance file workloads. Network Connectivity Center solves this natively.

## 3. The Solution: Configuring NCC with Producer VPC Spokes

Google Cloud Network Connectivity Center (NCC) provides a hub-and-spoke network management architecture supporting both VPC-to-VPC connectivity and **Producer VPC spokes**.

By adding the NetApp Volumes producer network as a Producer VPC spoke in the NCC Hub, its routes propagate automatically to every other connected VPC spoke, overcoming the transitivity limit of standard VPC peering.

The example environment for this post consists of:

1. One GCNV Flex volume in the production project.

![GCNV Flex volume in the production project](/img/netapp-volumes-flex-ncc/step-01.png)

2. One GCE VM in the production project.

![GCE VM in the production project](/img/netapp-volumes-flex-ncc/step-02.png)

3. One GCE VM in the non-production project.

![GCE VM in the non-production project](/img/netapp-volumes-flex-ncc/step-03.png)

4. The goal is to build an NCC architecture allowing the GCE VM in the non-production project to mount the NetApp Volumes share attached to the production project.

![NCC architecture diagram connecting production and non-production VPCs to NetApp Volumes Flex](/img/netapp-volumes-flex-ncc/step-04.png)

### Step-by-Step Configuration

#### Step 1: Create the NCC Hub

The Hub is the central administrative resource connecting your networks.

- In the Google Cloud Console, navigate to **Network Connectivity Center**.
- Create a new **Hub** to act as the central router for cross-VPC traffic.

![Creating the NCC Hub](/img/netapp-volumes-flex-ncc/step-05.png)

#### Step 2: Attach the VPC Spokes

Next, attach your consumer networks to the hub:

- Create a spoke for your **Production VPC**.
- Create a spoke for your **Non-Production VPC**.
- Select each VPC network so they can exchange routes through the hub.

![Attaching Production and Non-Production VPC spokes](/img/netapp-volumes-flex-ncc/step-06.png)

#### Step 3: The Producer VPC Spoke

Connect the Google-managed network hosting NetApp Volumes to your hub:

- Create a new spoke of type **Producer VPC**.
- Select your **Production VPC** as the **Consumer VPC**.
- Specify the Service Networking connection (`sn-netapp-prod`).
- NCC takes the routes associated with the NetApp Volumes peering in your Production VPC and advertises them across the hub.

![Configuring the Producer VPC spoke for NetApp Volumes](/img/netapp-volumes-flex-ncc/step-07.png)

#### Step 4: Routing and Firewall Rules

Once all spokes are active:

1. **Route Propagation:** The Hub learns the NetApp Volumes IP range from the Producer Spoke and propagates the route to the Non-Production VPC.
2. **Firewalling:** Ensure the Non-Production VPC has egress firewall rules allowing traffic to the NetApp Volumes IP range on standard SMB and NFS ports.

![Verified routes propagated across the NCC Hub](/img/netapp-volumes-flex-ncc/step-08.png)

With the spokes active, the GCE VM in the non-production project can mount the NetApp Volumes share attached to the production project:

```bash
root@dev:/# mount -t nfs 10.128.128.6:/share /mnt/netapp/
root@dev:/# df -h | grep netapp
10.128.128.6:/share  1.0T  256K  1.0T   1% /mnt/netapp
```

## 4. Summary and Key Takeaways

Using NCC with GCNV Flex breaks the peering transitivity barrier and unlocks a cleaner, more scalable cloud storage strategy.

### Key Takeaways

- **Overcoming transitivity:** NCC solves the non-transitivity constraint of VPC peering, letting NetApp Volumes be reached from VPCs multiple hops away.
- **Hybrid identity:** Connect GCNV volumes seamlessly to on-premises Active Directory for enterprise authentication without proxy servers.
- **Flex service level:** Remember that this Producer VPC spoke architecture applies specifically to the **Flex** service level.
- **Simplified routing:** Eliminates manual static routes and proxy VM workarounds, delivering a native, high-performance path for storage traffic.

By integrating GCNV Flex with Network Connectivity Center, you turn project-siloed storage into a true enterprise resource accessible across your Google Cloud organization.
