---
title: "HCI 2.0: Decoupling Compute and Storage"
date: 2019-09-16
description: "Why decoupling compute and storage nodes in hyperconverged infrastructure (HCI 2.0) enables true workload consolidation, independent scaling, and hybrid cloud integration."
summary: "Why decoupling compute and storage nodes in hyperconverged infrastructure (HCI 2.0) enables true workload consolidation, independent scaling, and hybrid cloud integration."
categories: ["Storage", "Virtualization"]
tags: ["netapp", "hci", "solidfire", "vmware", "virtualization", "storage"]
---

> **Originally published (in Spanish) at:** [https://www.linkedin.com/pulse/hci-20-desacoplar-el-c%C3%B3mputo-y-almacenamiento-pablo-garcia-arevalo/](https://www.linkedin.com/pulse/hci-20-desacoplar-el-c%C3%B3mputo-y-almacenamiento-pablo-garcia-arevalo/)

![HCI 2.0: Decoupling compute and storage](/img/hci-2-0-decoupling-compute-and-storage/cover.jpg)

The HCI (Hyperconverged Infrastructure) consumption model aims to address the core needs of simplicity, efficiency, and scalability that modern enterprises demand. Looking in more detail, the leading HCI solutions on the market seek to deliver:

- Ease of procurement
- Simplicity of deployment
- Automation of management and maintenance tasks
- A single point of support
- Easy scaling
- A pay-as-you-grow expansion model
- Fast responsiveness to business needs

In short, it brings a public-cloud-like consumption experience inside your own data center. To meet these requirements, HCI vendors have taken different architectural approaches, which can be grouped into three categories:

1. Architectures where storage runs as a virtual appliance inside each hypervisor host.
2. Architectures where storage is embedded directly into the hypervisor kernel.
3. Architectures where storage runs on dedicated nodes independent from the hypervisor hosts.

All three models satisfy the core HCI consumption goals, though each delivers distinct strengths that the others cannot easily match.

NetApp's strategy with **NetApp HCI** follows the third approach—completely decoupling compute nodes and storage nodes. While preserving hypervisor choice, NetApp HCI was originally built on:

- **Compute nodes:** x86 servers running VMware vSphere.
- **Storage nodes:** x86 servers running Element OS (SolidFire).

To summarize, the main benefits of this disaggregated HCI 2.0 design are:

1. **Simplified architecture with true workload consolidation:** Consolidate diverse workloads onto a single platform with guaranteed performance through granular **Quality of Service (QoS)**.
2. **End-to-end automation:** API-driven deployment and lifecycle operations across the environment.
3. **Independent scaling:** Add exactly the resource you need—compute or storage—without being forced to overprovision both at the same time.
4. **NetApp Data Fabric integration:** Connect seamlessly with existing data center infrastructure and public clouds instead of creating isolated silos.

Jaime Balañá explains this very clearly in the video (in Spanish): [Básicos NetApp - Jaime Balañá sobre NetApp HCI](https://www.youtube.com/watch?v=0QDTE1SXLng).
