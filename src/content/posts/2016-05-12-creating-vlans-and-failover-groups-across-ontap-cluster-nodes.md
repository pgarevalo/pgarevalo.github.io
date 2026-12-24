---
title: "Creating VLANs and Failover Groups Across NetApp ONTAP Cluster Nodes"
date: 2016-05-12
description: "A Perl script using the NetApp Manageability SDK (ZAPI) to validate and create VLANs and Failover Groups consistently across every node in a clustered Data ONTAP 8.2 cluster."
summary: "A Perl script using the NetApp Manageability SDK (ZAPI) to validate and create VLANs and Failover Groups consistently across every node in a clustered Data ONTAP 8.2 cluster."
categories: ["Storage", "Networking", "Automation"]
tags: ["netapp", "ontap", "networking", "automation", "perl"]
---

> **GitHub repository:** [https://github.com/pgarevalo/Network-Vlan-FailoverGroup-Create](https://github.com/pgarevalo/Network-Vlan-FailoverGroup-Create)

In NetApp clustered Data ONTAP 8.2, the CLI commands `network port vlan create` and `network interface failover-groups create` do not accept wildcards (`*`) to create a VLAN and its corresponding failover group across all nodes in a single step. On multi-node clusters with many VLANs, creating them node by node quickly becomes tedious and error-prone.

I wrote `netVlanFGcreate.pl` using Perl and the **NetApp Manageability SDK (ZAPI)** to automate creating VLANs and failover groups consistently across every node in the cluster—either interactively one by one or in bulk from a text file.

### Prerequisites & Validation Checks

Before making any changes, the script validates the cluster state via ZAPI (`system-node-get-iter`, `net-port-get-iter`, `net-port-get`, `net-vlan-get-iter`, `net-failover-group-get-iter`):

- **Data ONTAP 8.2** with the **NetApp Manageability SDK for Perl** (`NaServer` / `NaElement`) and `sshpass` available on the management host.
- All nodes in the cluster must be healthy.
- The target physical port or interface group (`ifgrp`) must exist on every node with a `data` role and must not already be a member of an `ifgrp`.
- Port names must match the cDOT naming syntax (`e<number><letter>` for physical Ethernet ports or `a<number><letter>` for interface groups, where `<number>` is `0`–`999` and `<letter>` is lowercase).
- The VLAN ID must be an integer between `1` and `4094` and must not already exist on any node.
- The failover group name must not already exist on any node.

### How It Works

1. Update the `use lib` line at the top of `netVlanFGcreate.pl` to point to your local NetApp Manageability SDK Perl library path.
2. Run the script without arguments:

```bash
./netVlanFGcreate.pl
```

3. Enter the cluster IP/hostname and admin credentials, then choose between two modes from the menu:
   - **Interactive mode:** enter the parent interface, VLAN ID, and failover group name (defaults to `vlan-<vlan_id>`).
   - **Bulk file mode:** provide the path to a semicolon-delimited text file using one entry per line:

```text
<portName>;<vlan_id>[;<failoverGroup>]
```

For example:

```text
a0a;100
a0a;200;fg-storage-200
```

4. For each validated entry, the script creates the VLAN on every node via the `net-vlan-create` ZAPI call. Because Data ONTAP 8.2 did not yet expose a `net-failover-group-create` ZAPI call, the script runs `net int failover-groups create` over SSH for each node and then verifies creation across all nodes using `net-failover-group-get-iter`.

The full script is available on GitHub at [pgarevalo/Network-Vlan-FailoverGroup-Create](https://github.com/pgarevalo/Network-Vlan-FailoverGroup-Create).
