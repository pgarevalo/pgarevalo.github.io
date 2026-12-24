---
title: "Present vDisks to Hosts Using SSSU"
date: 2010-09-14
description: "How to present multiple HP EVA vDisks to multiple hosts with specific LUN IDs using HP Storage System Scripting Utility (SSSU)."
summary: "How to present multiple HP EVA vDisks to multiple hosts with specific LUN IDs using HP Storage System Scripting Utility (SSSU)."
categories: ["Storage", "Automation"]
tags: ["storage", "hp-eva", "automation", "san", "archive"]
---

> **Archive note:** Recovered from my previous blog (*myitinfrastructure.wordpress.com*) via the Wayback Machine.

A task that cannot be done directly through HP Command View is presenting a vDisk from an HP EVA array to multiple servers while assigning a specific LUN ID. You can present a vDisk to one server with a specific LUN ID, or present a vDisk to several servers at once, but doing both together is not possible from the GUI.

If you need to do this, you can use **HP SSSU** (*Storage System Scripting Utility*) for HP EVA. The command syntax is:

```text
add lun <Id_LUN> VDISK=<vDisk_Name> HOST=<Host_Name>
```

When you need to present many disks to many servers with specific LUN IDs, the easiest approach is to put all the commands in a text file (for example, `commands.cmd`), which you can easily generate with a small script:

```text
select manager localhost USERNAME=administrator PASSWORD=MyPassword
select system MyEVA4400

add lun 20 VDISK=MyVdisk020 HOST=MyESXserver001
add lun 21 VDISK=MyVdisk021 HOST=MyESXserver001
add lun 22 VDISK=MyVdisk022 HOST=MyESXserver001
add lun 23 VDISK=MyVdisk023 HOST=MyESXserver001
add lun 20 VDISK=MyVdisk020 HOST=MyESXserver002
add lun 21 VDISK=MyVdisk021 HOST=MyESXserver002
add lun 22 VDISK=MyVdisk022 HOST=MyESXserver002
add lun 23 VDISK=MyVdisk023 HOST=MyESXserver002
add lun 20 VDISK=MyVdisk020 HOST=MyESXserver003
add lun 21 VDISK=MyVdisk021 HOST=MyESXserver003
add lun 22 VDISK=MyVdisk022 HOST=MyESXserver003
add lun 23 VDISK=MyVdisk023 HOST=MyESXserver003
```

In this example, we present 4 vDisks to 3 servers using the exact LUN IDs we want. With a script ready to generate the commands from the server and vDisk names, the entire presentation takes only a couple of minutes—a huge time-saver when dealing with many vDisks and hosts.

Now run the SSSU command from a Windows Command Prompt:

```cmd
"C:\Program Files\Hewlett-Packard\Sanworks\Element Manager for StorageWorks HSV\sssu.exe" "file C:\commands.cmd" > C:\sssu_output.txt
```
