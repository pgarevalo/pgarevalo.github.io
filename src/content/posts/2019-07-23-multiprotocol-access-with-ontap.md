---
title: "Multiprotocol Access with ONTAP"
date: 2019-07-23
description: "Procedure and details for multiprotocol file access over SMB and NFS with NetApp ONTAP."
summary: "Procedure and details for multiprotocol file access over SMB and NFS with NetApp ONTAP."
categories: ["Storage"]
tags: ["ontap", "netapp", "smb", "nfs", "multiprotocol"]
---

Practically since its inception, ONTAP has natively supported simultaneous access to the same volume over both SMB and NFS protocols via shares and exports.

![](/img/Acceso-multiprotocolo-con-ONTAP-001.png)

File system permissions are applied at the volume level, and there are three security styles: NTFS, UNIX, and Mixed. There is extensive documentation detailing how each security style behaves: [https://library.netapp.com/ecmdocs/ECMP1196891/html/GUID-0217E8D4-0DEE-420A-8DF9-E0B69FE4C427.html](https://library.netapp.com/ecmdocs/ECMP1196891/html/GUID-0217E8D4-0DEE-420A-8DF9-E0B69FE4C427.html). A very common misconception is that ONTAP's Mixed security style is required in order to access data over both protocols.

![](/img/Acceso-multiprotocolo-con-ONTAP-002.png)

Many environments do not need complex permission management across both worlds. Typically, SMB access involves a more complex user and permission structure managed by Active Directory, while a small group of Linux servers with specific users needs access to the same data while preserving those permissions. This common scenario is solved by configuring the volume with the NTFS security style and mapping Unix/Linux users to Windows users for access verification. By default, ONTAP natively maps users between both worlds using the format `myDomain\myUser` (Windows) <-> `myUser` (Linux).

Below is a walkthrough of this scenario: access to the same data volume over SMB with permissions managed by Active Directory, alongside a small group of PHP web servers accessing the data as the `www-data` user. To manage permissions, a new `www-data` user is created in Active Directory.

![](/img/Acceso-multiprotocolo-con-ONTAP-003.png)

In ONTAP, create a volume with the NTFS security style, since it is the more complex permission model to manage.

```powershell
cluster1::> volume show -vserver svm1 -fields security-style
vserver volume   security-style
------- -------- --------------
svm1    vol_www  ntfs
```

Create a CIFS share granting exclusive access to that Active Directory user. Any additional Windows users that need access to this volume would be added here as well.

```powershell
cluster1::> vserver cifs share show
Vserver        Share         Path              Properties Comment  ACL
-------------- ------------- ----------------- ---------- -------- -----------
svm1           vol_www       /vol_www          browsable  -        www-data / Full Control
                                               changenotify
                                               oplocks
                                               show-previous-versions
```

Create the local `www-data` user in ONTAP, along with its primary group first.

```powershell
cluster1::> vserver services unix-group create -name www-data -id 33
cluster1::> vserver services unix-user create -user www-data -id 33 -primary-gid 33
cluster1::> vserver services unix-user show
               User            User   Group  Full
Vserver        Name            ID     ID     Name
-------------- --------------- ------ ------ --------------------------------
svm1           nobody          65535  65535
svm1           pcuser          65534  65534
svm1           root            0      1
svm1           www-data        33     33
```

From a Windows client, mount the volume over SMB and verify access.

```powershell
C:\Users\Administrator.DEMO>net use f: \\192.168.0.233\vol_www
The password is invalid for \\192.168.0.233\vol_www.

Enter the user name for '192.168.0.233': demo\www-data
Enter the password for 192.168.0.233:
The command completed successfully.
```

On the Linux servers, create the local `www-data` user and set its password.

```powershell
[root@rhel1 ~]# groupadd -g 33 www-data
[root@rhel1 ~]# useradd -u 33 -g 33 -d /mnt/www www-data
[root@rhel1 ~]# passwd www-data
```

Mount the volume over NFS on the Linux server.

```powershell
[root@rhel1 ~]# mkdir /mnt/www-data
[root@rhel1 ~]# mount -t nfs 192.168.0.132:/vol_www /mnt/www-data/
```

Verify that the `root` user does not have access, because ONTAP maps the Linux `root` user to `DEMO\Administrator`, which does not have permission on the share.

```powershell
[root@rhel1 ~]# ls -altr /mnt/www-data/
ls: cannot open directory /mnt/www-data/: Permission denied
```

Switch to the `www-data` user and confirm that access succeeds.

```powershell
[www-data@rhel1 ~]$ ls -altr /mnt/www-data/
total 8
drwxrwxrwx  2 root root 4096 Jul 22 13:56 .
drwxr-xr-x. 5 root root   42 Jul 22 14:03 ..
drwxrwxrwx  3 root root 4096 Jul 22 14:05 .snapshot
```

From ONTAP, you can inspect the open SMB sessions and see the mapped Windows and UNIX users.

```powershell
cluster1::> vserver cifs session show -fields windows-user,unix-user
node        vserver session-id           connection-id windows-user  unix-user
----------- ------- -------------------- ------------- ------------- ---------
cluster1-01 svm1    14047571662698709004 3364714733    DEMO\www-data www-data
```

From the Linux server, create a file on the NFS-mounted volume and verify its owner.

```powershell
[www-data@rhel1 ~]$ echo > /mnt/www-data/file_from_linux.txt
[www-data@rhel1 ~]$ ls -altr /mnt/www-data/
total 8
drwxr-xr-x. 5 root     root       42 Jul 22 14:03 ..
drwxrwxrwx  9 root     root     4096 Jul 23 06:05 .snapshot
drwxrwxrwx  2 root     root     4096 Jul 23 06:59 .
-rwxrwxrwx  1 www-data www-data    1 Jul 23 06:59 file_from_linux.txt
```

From the Windows server, create a file on the SMB-mounted volume and verify its owner.

```powershell
F:\>echo > file_from_windows.txt

F:\>dir
 Volume in drive F is vol_www
 Volume Serial Number is 8024-EB3D

 Directory of F:\

07/23/2019  07:44 PM    <DIR>          .
07/23/2019  07:44 PM    <DIR>          ..
07/23/2019  06:59 AM                 1 file_from_linux.txt
07/23/2019  07:44 PM                13 file_from_windows.txt
               2 File(s)             14 bytes
               2 Dir(s)   5,098,917,888 bytes free
```

![](/img/Acceso-multiprotocolo-con-ONTAP-004.png)

Verify that the Windows owner of the file created from Linux is the same user.

![](/img/Acceso-multiprotocolo-con-ONTAP-005.png)

Check from the Linux server that the file created from Windows also has the expected owner.

```powershell
[www-data@rhel1 ~]$ ls -altr /mnt/www-data/
total 8
drwxr-xr-x. 5 root     root       42 Jul 22 14:03 ..
drwxrwxrwx  9 root     root     4096 Jul 23 06:05 .snapshot
-rwxrwxrwx  1 www-data www-data    1 Jul 23 06:59 file_from_linux.txt
-rwxrwxrwx  1 www-data www-data    0 Jul 23 07:01 file_from_windows.txt
drwxrwxrwx  2 root     root     4096 Jul 23 07:01 .
```

Using advanced ONTAP commands, you can verify the security details for each file and confirm that they match what is seen from both environments.

```powershell
cluster1::*> vserver security file-directory show -vserver svm1 -path /vol_www/file_from_linux.txt

                Vserver: svm1
              File Path: /vol_www/file_from_linux.txt
      File Inode Number: 97
         Security Style: ntfs
        Effective Style: ntfs
         DOS Attributes: 20
 DOS Attributes in Text: ---A----
Expanded Dos Attributes: -
           UNIX User Id: 33
          UNIX Group Id: 33
         UNIX Mode Bits: 777
 UNIX Mode Bits in Text: rwxrwxrwx
                   ACLs: NTFS Security Descriptor
                         Control:0x8004
                         Owner:DEMO\www-data
                         Group:DEMO\Domain Users
                         DACL - ACEs
                           ALLOW-Everyone-0x1f01ff-(Inherited)

cluster1::*> vserver security file-directory show -vserver svm1 -path /vol_www/file_from_windows.txt

                Vserver: svm1
              File Path: /vol_www/file_from_windows.txt
      File Inode Number: 15442
         Security Style: ntfs
        Effective Style: ntfs
         DOS Attributes: 20
 DOS Attributes in Text: ---A----
Expanded Dos Attributes: -
           UNIX User Id: 33
          UNIX Group Id: 33
         UNIX Mode Bits: 777
 UNIX Mode Bits in Text: rwxrwxrwx
                   ACLs: NTFS Security Descriptor
                         Control:0x8004
                         Owner:DEMO\www-data
                         Group:DEMO\Domain Users
                         DACL - ACEs
                           ALLOW-Everyone-0x1f01ff-(Inherited)
```
