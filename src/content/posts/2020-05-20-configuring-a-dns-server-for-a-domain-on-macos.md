---
title: "Configuring a DNS Server for a Specific Domain on macOS"
date: 2020-05-20
description: "Commands to configure a dedicated DNS server for a specific domain on macOS using /etc/resolver."
summary: "Commands to configure a dedicated DNS server for a specific domain on macOS using /etc/resolver."
categories: ["macOS"]
tags: ["macos", "dns", "networking", "resolver", "scutil"]
---

macOS includes the concept of resolvers, which let you configure specific DNS servers and options for a given domain name. You can inspect the current configuration using the `scutil` command:

```shell
scutil --dns
```

To add a new resolver, create the `/etc/resolver` directory and add a file named after the target domain containing the IP address of the DNS server for that domain. Here is an example:

```shell
sudo mkdir /etc/resolver
sudo echo 'nameserver 192.168.42.2' > /etc/resolver/pablogarciaarevalo.com
```

Afterwards, you can verify the new resolver entry with the `scutil` command above. From that point on, your Mac will resolve hostnames under the specified domain using that DNS server.
