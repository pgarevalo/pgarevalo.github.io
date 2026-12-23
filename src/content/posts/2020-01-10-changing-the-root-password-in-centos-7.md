---
title: "Changing the Root Password in CentOS 7"
date: 2020-01-10
description: "How to reset or change the root password in CentOS 7."
summary: "How to reset or change the root password in CentOS 7."
categories: ["Linux"]
tags: ["centos", "centos-7", "linux", "root-password", "sysadmin"]
---

1. Select the edit option in the GRUB boot menu.
2. Press `e` to edit the boot entry.
3. Go to the `linux16` line and replace `ro` with `rw init=/sysroot/bin/sh`.
4. Press `Ctrl+x` to boot into single-user mode.
5. Access the system with the following command:

```bash
chroot /sysroot
```

6. Reset the root password:

```bash
passwd root
```

7. Update SELinux context information:

```bash
touch /.autorelabel
```

8. Exit the `chroot` environment:

```bash
exit
```

9. Reboot the system:

```bash
reboot
```
