---
title: "Deploying AWS Cloud Volumes ONTAP"
date: 2019-01-29
description: "Step-by-step guide to deploying NetApp Cloud Volumes ONTAP on AWS (Amazon Web Services)."
summary: "Step-by-step guide to deploying NetApp Cloud Volumes ONTAP on AWS (Amazon Web Services)."
categories: ["Cloud", "Storage"]
tags: ["aws", "ontap", "cloud-volumes-ontap", "netapp", "cloud"]
---

Cloud Volumes ONTAP is an IaaS cloud solution that delivers enterprise storage capabilities across the major public cloud providers. This guide walks through the deployment procedure on Amazon Web Services (AWS).

### OnCommand Cloud Manager

OnCommand Cloud Manager (OCCM) is the service that enables, among other things, straightforward deployment of Cloud Volumes ONTAP. To deploy OCCM, simply search for its AMI in the AWS Marketplace:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-001.png)

Then launch it:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-002.png)

#### Installation

Keep the default instance size:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-003.png)

Adjust any required instance parameters:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-004.png)

Keep the default storage configuration:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-005.png)

Add any desired tags:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-006.png)

Keep the default security group created by the AMI:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-007.png)

Select your desired key pair:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-008.png)

After a few moments, the OnCommand Cloud Manager virtual instance will be ready for use:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-009.png)

### Cloud Volumes ONTAP

#### Installation

Connect via HTTPS to the OnCommand Cloud Manager IP address to access the console for discovering and deploying ONTAP systems:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-011.png)

You can deploy Cloud Volumes ONTAP on both AWS and Azure as either a single-node or high-availability (dual-node) configuration. In this example, we will deploy a single-node instance on AWS:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-012.png)

Enter the required security credentials:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-013.png)

Set a name and access password for the instance:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-014.png)

By default, the wizard selects the same VPC subnet where OnCommand Cloud Manager was deployed:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-015.png)

Data encryption can be enabled if needed:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-016.png)

You can also add an existing ONTAP license if you have one available:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-017.png)

Choose from several preconfigured deployment templates depending on your use case:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-018.png)

You can also register the instance with NetApp's alerting and support system:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-019.png)

Optionally, create a data volume directly within the wizard so it is immediately ready for consumption:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-020.png)

Review the configuration and finish the wizard:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-021.png)

### Verification

After completing the wizard, a working environment card appears where you can monitor the installation progress:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-022.png)

Once finished, the Cloud Volumes ONTAP instance is ready to use:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-023.png)

From the AWS perspective, it runs as an EC2 virtual instance:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-024.png)

Yet it is the full ONTAP operating system with all its enterprise features running natively on Amazon Web Services:

![](/img/Desplegando-AWS-Cloud-Volumes-ONTAP-025.png)
