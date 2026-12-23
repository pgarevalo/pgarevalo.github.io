---
title: "Software and Configuration After Installing Fedora 26"
date: 2017-11-11
description: "Programs, tools, and customizations I install and configure after deploying Fedora 26 on my laptop."
summary: "Programs, tools, and customizations I install and configure after deploying Fedora 26 on my laptop."
categories: ["Linux"]
tags: ["fedora", "linux", "setup", "tools"]
---

Programs, tools, and customizations I install and configure after deploying the Fedora 26 operating system on my laptop.

### Operating System Update

```shell
$ dnf update
```

### Sublime Text

```shell
$ sudo rpm -v --import https://download.sublimetext.com/sublimehq-rpm-pub.gpg
$ sudo dnf config-manager --add-repo https://download.sublimetext.com/rpm/stable/x86_64/sublime-text.repo
$ sudo dnf install sublime-text
```

I like creating a symbolic link so I can launch it from the command line:

```shell
$ sudo ln -s /opt/sublime_text/sublime_text /usr/local/bin/sublime
```

And installing [Package Control](https://packagecontrol.io/installation#st3).

### Docker

```shell
$ sudo dnf install docker
$ sudo systemctl enable docker
$ sudo systemctl start docker
```

### AWS CLI

```shell
$ pip install awscli --user
```

### Ansible

Set up the [Ansible for NetApp](http://docs.ansible.com/ansible/latest/list_of_storage_modules.html#netapp) module:

```shell
$ pip install ansible --user
$ pip install netapp-lib --user
```

The following commands verify whether additional packages are required and install them:

```shell
$ python -c "from netapp_lib.api.zapi import zapi" && echo $?
$ python -c "from netapp_lib.api.zapi import errors" && echo $?
$ pip install lxml
$ pip install oslo_log --ignore-installed --user
```

### Spotify

```shell
$ dnf config-manager --add-repo=http://negativo17.org/repos/fedora-spotify.repo
$ dnf install spotify
```

### Jekyll

```shell
$ sudo dnf install ruby-devel  
$ sudo dnf install rubygems-devel
$ sudo gem install jekyll
$ gem install bundler	gi
$ sudo ln -s /usr/local/bin/jekyll /usr/bin/jekyll
$ gem install redis-stat
```

### VLC

```shell
$ su -
$ dnf install https://download1.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm
$ dnf install vlc
```

### Mounting the Internal Hard Drive

I run Fedora from an external USB 3.0 drive, so I mount the internal hard drive where Windows is installed:

```shell
### /etc/fstab
...
/dev/sda2		/mnt/win		ntfs-3g	defaults	0 0
```

### Webex

Unfortunately, Webex is not officially supported on Fedora 26. I managed to join sessions with the following commands, although desktop sharing does not work:

```shell
$ sudo dnf install icedtea-web java-1.8.0-openjdk pangox-compat.i686 libXmu.i686 mesa-libEGL.i686 gtk2.i686 libpng.i686 alsa-lib.i686 libXtst.i686 libart_lgpl.i686

$ sudo /usr/sbin/alternatives --install /usr/lib64/mozilla/plugins/libjavaplugin.so libjavaplugin.so.x86_64 /usr/lib64/IcedTeaPlugin.so 200000
```

You can test whether it works [here](http://www.webex.com/test-meeting.html).

### Cisco VPN

```shell
$ tar zxv < anyconnect-linux64-4.5.00058-predeploy-k9.tar.gz
$ cd anyconnect-linux64-4.5.00058
$ cd vpn
$ sudo ./vpn_install.sh
(Accept the license agreement)
$ cd ../dart
$ sudo ./dart_install.sh
(Accept the license agreement)
```

After following the steps above, launching the client fails with the following error:

```shell
$ /opt/cisco/anyconnect/bin/vpnui 
error while loading shared libraries: libpangox-1.0.so.0: cannot open shared object file: No such file or directory
```

This can be resolved by copying the following library into the same path:

```shell
$ cd /usr/lib64
$ cp libpangoxft-1.0.so.0 libpangox-1.0.so.0
```

### Chrome

Install the latest version of [Chrome](https://www.google.com/chrome/browser/desktop/index.html).

### Postman

Install the latest version of [Postman](https://www.getpostman.com/apps).

### Citrix Receiver

A good article by Ken Fallon can be found [here](http://kenfallon.com/installing-citrix-on-fedora-21/).
