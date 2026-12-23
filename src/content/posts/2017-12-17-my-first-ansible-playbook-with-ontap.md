---
title: "My First Ansible Playbook with ONTAP"
date: 2017-12-17
description: "How to install Ansible, meet the prerequisites for integrating with NetApp ONTAP storage arrays, and run a basic playbook example."
summary: "How to install Ansible, meet the prerequisites for integrating with NetApp ONTAP storage arrays, and run a basic playbook example."
categories: ["Automation", "Storage"]
tags: ["ansible", "netapp", "ontap", "automation", "yaml"]
---

[Ansible](https://www.ansible.com/) is a tool for configuration management, provisioning, deployment, and orchestration. Ansible does not require installing agents or clients on the systems it manages and is based on [YAML](https://en.wikipedia.org/wiki/YAML) files.

Since Ansible 2.3, several NetApp modules have been included natively in the project. There are modules for NetApp ONTAP, E-Series, and SolidFire storage arrays. For more information, check out [https://www.ansible.com/integrations/infrastructure/netapp](https://www.ansible.com/integrations/infrastructure/netapp). Details for each module—including all required input parameters—are available at [http://docs.ansible.com/ansible/latest/list_of_storage_modules.html#netapp](http://docs.ansible.com/ansible/latest/list_of_storage_modules.html#netapp).

### Installation

For ONTAP storage arrays, the prerequisites for working with Ansible are:

- A physical or virtual storage system running ONTAP 8.3 or later
- Ansible 2.3
- The `netapp-lib` package (2015.9.25)

To install them, simply run the following commands:

```shell
$ pip install ansible --user
$ pip install netapp-lib --user
```

In my case, I also needed to install a couple of additional packages. The following commands check whether extra dependencies are missing and install them:

```shell
$ python -c "from netapp_lib.api.zapi import zapi" && echo $?
$ python -c "from netapp_lib.api.zapi import errors" && echo $?
$ pip install lxml
$ pip install oslo_log --ignore-installed --user
```

### Example

The following YAML playbook shows a basic example that creates an SVM (Storage Virtual Machine) and a volume on an ONTAP array. The latest version of this code is available in this [GitHub repository](https://github.com/pablogarciaarevalo/ansible_playbooks/blob/master/example_netapp_ontap.yml):

```yaml
---
# This playbook deploys a NetApp SVM on ONTAP

- name: example netapp ontap
  hosts: localhost
  gather_facts: no
  connection: local

  vars:
    netapp_hostname: 192.168.0.10
    netapp_username: admin
    netapp_password: password
  tasks:
    - name: SVM Manager
      na_cdot_svm:
        state: present
        name: ansibleVServer
        root_volume: vol1
        root_volume_aggregate: aggrSATA_n1
        root_volume_security_style: ntfs
        hostname: "{{ netapp_hostname }}"
        username: "{{ netapp_username }}"
        password: "{{ netapp_password }}"

    - name: Volume Manager
      na_cdot_volume:
        state: present
        name: ansibleVolume
        aggregate_name: aggrSATA_n1
        size: 20
        size_unit: mb
        vserver: ansibleVServer
        hostname: "{{ netapp_hostname }}"
        username: "{{ netapp_username }}"
        password: "{{ netapp_password }}"

```

To run this YAML playbook, execute the following command:

```shell
$ ansible-playbook example_netapp_ontap.yml

 [WARNING]: Could not match supplied host pattern, ignoring: all
 [WARNING]: provided hosts list is empty, only localhost is available

PLAY [example netapp ontap] ********************************************
TASK [SVM Manager] *****************************************************
changed: [localhost]

TASK [Volume Manager] **************************************************
changed: [localhost]

PLAY RECAP *************************************************************

```

You can then verify on ONTAP that the SVM was created successfully:

```shell
cluster1::> vserver show -vserver *ansible*
                               Admin      Operational Root
Vserver     Type    Subtype    State      State       Volume     Aggregate
----------- ------- ---------- ---------- ----------- ---------- ----------
ansibleVServer data default    running    running     vol1       aggrSATA_n1

```
