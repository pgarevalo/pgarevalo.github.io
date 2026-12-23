---
title: "Cloud Volumes ONTAP on Google Cloud Using Terraform"
date: 2022-09-06
description: "Step-by-step guide and Terraform examples for deploying NetApp Cloud Manager Connector and Cloud Volumes ONTAP on Google Cloud across Single-Node, Multi-Zone HA, Standalone VPC, and Shared VPC architectures."
summary: "Step-by-step guide and Terraform examples for deploying NetApp Cloud Manager Connector and Cloud Volumes ONTAP on Google Cloud across Single-Node, Multi-Zone HA, Standalone VPC, and Shared VPC architectures."
categories: ["Cloud", "Storage", "Automation"]
tags: ["google-cloud", "netapp", "cloud-volumes-ontap", "terraform", "ontap", "automation"]
---

> **Original repository:** [https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform)

This guide walks through the prerequisites, architecture topologies, and Terraform configurations needed to deploy **NetApp Cloud Volumes ONTAP (CVO)** on Google Cloud using the official `NetApp/netapp-cloudmanager` Terraform provider.

The repository covers four deployment topologies—each with incremental examples adding data tiering to Google Cloud Storage, custom firewall rules, multiple Persistent Disks, and Cloud Backup:

1. [Cloud Volumes ONTAP Single Zone using Standalone VPC](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform/blob/main/CVOSN-standaloneVPC.md)
2. [Cloud Volumes ONTAP Single Zone using Shared VPC](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform/blob/main/CVOSN-sharedVPC.md)
3. [Cloud Volumes ONTAP Multi-Zone HA using Standalone VPC](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform/blob/main/CVOHA-standaloneVPC.md)
4. [Cloud Volumes ONTAP Multi-Zone HA using Shared VPC](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform/blob/main/CVOHA-sharedVPC.md)

## 1. Deploying the Cloud Manager Connector

Before deploying any Cloud Volumes ONTAP instance, you must deploy a **Cloud Manager Connector** virtual machine. Full resource parameters are documented in the [NetApp Cloud Manager Connector for GCP Terraform provider](https://registry.terraform.io/providers/NetApp/netapp-cloudmanager/latest/docs/resources/connector_gcp).

### Prerequisites

1. **NetApp Cloud Central Refresh Token:** Sign in to [https://services.cloud.netapp.com/refresh-token](https://services.cloud.netapp.com/refresh-token) to generate and copy a refresh token used by the Terraform provider to obtain access tokens.
2. **GCP Service Account for the Connector:** Create the custom IAM role and service account in Google Cloud Shell:

```bash
myproject="your-gcp-project-id"
gcloud config set project $myproject

curl https://occm-sample-policies.s3.amazonaws.com/Policy_for_Cloud_Manager_3.9.10_GCP.yaml \
  -o Policy_for_Cloud_Manager_3.9.10_GCP.yaml

gcloud iam roles create CM_Connector \
  --project=$myproject \
  --file=Policy_for_Cloud_Manager_3.9.10_GCP.yaml

gcloud iam service-accounts create netapp-connector \
  --description="Service account associated with the NetApp Cloud Manager Connector" \
  --display-name="NetApp Connector"

gcloud projects add-iam-policy-binding $myproject \
  --member="serviceAccount:netapp-connector@$myproject.iam.gserviceaccount.com" \
  --role=projects/$myproject/roles/CM_Connector
```

Create a JSON key for `netapp-connector` and download it locally as `tf-connector.json`.

3. **Cloud Manager Account ID:** Open [Cloud Manager SaaS](https://cloudmanager.netapp.com/), open the **Account** menu in the top right, select **Manage Account**, and copy your **Account ID**.

### Connector Terraform Configuration (`my-connector.tf`)

Below is an example configuration for deploying the Connector in a Standalone VPC (for a Shared VPC, add `network_project_id = "my-host-project"` inside the resource block):

```hcl
terraform {
  required_providers {
    netapp-cloudmanager = {
      source  = "NetApp/netapp-cloudmanager"
      version = "23.1.1"
    }
  }
}

provider "netapp-cloudmanager" {
  refresh_token = "<YOUR_REFRESH_TOKEN>"
}

resource "netapp-cloudmanager_connector_gcp" "cm-gcp" {
  provider              = netapp-cloudmanager
  name                  = "my-connector"
  project_id            = "my-service-project"
  zone                  = "us-east4-b"
  subnet_id             = "gcp-vpc-core-private"
  company               = "NetApp"
  service_account_email = "netapp-connector@my-service-project.iam.gserviceaccount.com"
  service_account_path  = "tf-connector.json"
  account_id            = "<YOUR_ACCOUNT_ID>"
  # Uncomment when deploying into a Shared VPC:
  # network_project_id  = "my-host-project"
}
```

Deploy the Connector with:

```bash
terraform init
terraform apply
```

## 2. Cloud Volumes ONTAP Prerequisites

Full CVO resource options are documented in the [NetApp Cloud Manager CVO for GCP resource docs](https://registry.terraform.io/providers/NetApp/netapp-cloudmanager/latest/docs/resources/cvo_gcp).

1. **Service Account for CVO Tiering & Backup:** Create a dedicated GCP service account allowing CVO to tier cold data and write backups to Google Cloud Storage, and grant the Connector permission to act as it:

```bash
myproject="your-gcp-project-id"

gcloud iam service-accounts create cvo-tiering \
  --description="Service account associated with the NetApp Cloud Volumes ONTAP instances" \
  --display-name="NetApp CVO Tiering"

gcloud projects add-iam-policy-binding $myproject \
  --member="serviceAccount:cvo-tiering@$myproject.iam.gserviceaccount.com" \
  --role=roles/storage.admin

gcloud iam service-accounts add-iam-policy-binding \
  cvo-tiering@$myproject.iam.gserviceaccount.com \
  --member="serviceAccount:netapp-connector@$myproject.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

2. **Connector Client ID:** Copy the Connector **Client ID** from **Cloud Manager → Support → Connector**. If you deploy both the Connector and CVO in the same Terraform configuration, reference the Connector directly instead:

```hcl
client_id = netapp-cloudmanager_connector_gcp.cm-gcp.id
```

## 3. Single-Node Deployments

### Single Zone — Standalone VPC

![Cloud Volumes ONTAP Single Node in a Standalone VPC](/img/cloud-volumes-ontap-terraform/cvosn-standalonevpc.jpg)

```hcl
resource "netapp-cloudmanager_cvo_gcp" "cvo-gcp" {
  provider              = netapp-cloudmanager
  name                  = "my-cvo"
  project_id            = "my-project"
  zone                  = "us-east4-b"
  vpc_id                = "my-data-vpc"
  subnet_id             = "my-data-subnet"
  gcp_service_account   = "cvo-tiering@my-project.iam.gserviceaccount.com"
  svm_password          = "<SVM_PASSWORD>"
  license_type          = "capacity-paygo"
  capacity_package_name = "Essential"
  instance_type         = "n2-standard-4"
  gcp_volume_type       = "pd-ssd"
  gcp_volume_size       = 1
  gcp_volume_size_unit  = "TB"
  client_id             = "<CONNECTOR_CLIENT_ID>"
}
```

### Single Zone — Shared VPC

When the VPC is hosted in a separate Shared VPC host project, set `project_id` to the service project and add `network_project_id` pointing to the host project:

![Cloud Volumes ONTAP Single Node in a Shared VPC](/img/cloud-volumes-ontap-terraform/cvosn-sharedvpc.jpg)

```hcl
resource "netapp-cloudmanager_cvo_gcp" "cvo-gcp" {
  provider              = netapp-cloudmanager
  name                  = "my-cvo"
  project_id            = "my-service-project"
  zone                  = "us-east4-b"
  vpc_id                = "my-data-vpc"
  subnet_id             = "my-data-subnet"
  gcp_service_account   = "cvo-tiering@my-service-project.iam.gserviceaccount.com"
  svm_password          = "<SVM_PASSWORD>"
  license_type          = "capacity-paygo"
  capacity_package_name = "Essential"
  instance_type         = "n2-standard-4"
  gcp_volume_type       = "pd-ssd"
  gcp_volume_size       = 1
  gcp_volume_size_unit  = "TB"
  client_id             = "<CONNECTOR_CLIENT_ID>"
  network_project_id    = "my-host-project"
}
```

## 4. Multi-Zone High Availability (HA) Deployments

Multi-Zone HA deploys two ONTAP nodes plus a mediator across three Google Cloud zones and requires four separate VPCs/subnets (`vpc0` node/data, `vpc1` cluster interconnect, `vpc2` HA interconnect, and `vpc3` data replication).

### Multi-Zone HA — Standalone VPC

![Cloud Volumes ONTAP Multi-Zone HA in a Standalone VPC](/img/cloud-volumes-ontap-terraform/cvoha-standalonevpc.jpg)

```hcl
resource "netapp-cloudmanager_cvo_gcp" "cvo-gcp" {
  provider                           = netapp-cloudmanager
  name                               = "my-cvo"
  project_id                         = "my-project"
  is_ha                              = true
  node1_zone                         = "us-east4-a"
  node2_zone                         = "us-east4-b"
  mediator_zone                      = "us-east4-c"
  vpc0_node_and_data_connectivity    = "my-data-vpc"
  vpc1_cluster_connectivity          = "my-cluster-vpc"
  vpc2_ha_connectivity               = "my-ha-vpc"
  vpc3_data_replication              = "my-replication-vpc"
  subnet0_node_and_data_connectivity = "my-data-subnet"
  subnet1_cluster_connectivity       = "my-cluster-subnet"
  subnet2_ha_connectivity            = "my-ha-subnet"
  subnet3_data_replication           = "my-replication-subnet"
  gcp_service_account                = "cvo-tiering@my-project.iam.gserviceaccount.com"
  svm_password                       = "<SVM_PASSWORD>"
  license_type                       = "ha-capacity-paygo"
  capacity_package_name              = "Essential"
  instance_type                      = "n2-standard-4"
  gcp_volume_type                    = "pd-ssd"
  gcp_volume_size                    = 1
  gcp_volume_size_unit               = "TB"
  client_id                          = "<CONNECTOR_CLIENT_ID>"
}
```

### Multi-Zone HA — Shared VPC

For Multi-Zone HA on a Shared VPC, specify `network_project_id = "my-host-project"` alongside the four Shared VPCs and subnets:

![Cloud Volumes ONTAP Multi-Zone HA in a Shared VPC](/img/cloud-volumes-ontap-terraform/cvoha-sharedvpc.jpg)

```hcl
resource "netapp-cloudmanager_cvo_gcp" "cvo-gcp" {
  provider                           = netapp-cloudmanager
  name                               = "my-cvo"
  project_id                         = "my-service-project"
  is_ha                              = true
  node1_zone                         = "us-east4-a"
  node2_zone                         = "us-east4-b"
  mediator_zone                      = "us-east4-c"
  vpc0_node_and_data_connectivity    = "my-data-vpc"
  vpc1_cluster_connectivity          = "my-cluster-vpc"
  vpc2_ha_connectivity               = "my-ha-vpc"
  vpc3_data_replication              = "my-replication-vpc"
  subnet0_node_and_data_connectivity = "my-data-subnet"
  subnet1_cluster_connectivity       = "my-cluster-subnet"
  subnet2_ha_connectivity            = "my-ha-subnet"
  subnet3_data_replication           = "my-replication-subnet"
  gcp_service_account                = "cvo-tiering@my-service-project.iam.gserviceaccount.com"
  svm_password                       = "<SVM_PASSWORD>"
  license_type                       = "ha-capacity-paygo"
  capacity_package_name              = "Essential"
  instance_type                      = "n2-standard-4"
  gcp_volume_type                    = "pd-ssd"
  gcp_volume_size                    = 1
  gcp_volume_size_unit               = "TB"
  client_id                          = "<CONNECTOR_CLIENT_ID>"
  network_project_id                 = "my-host-project"
}
```

## Full Set of Examples

The [NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform](https://github.com/NetApp-on-Google-Cloud/cloud-volumes-ontap-terraform) repository includes **20 complete Terraform examples** and architecture diagrams extending each of the four topologies above with:

- Single Persistent Disk vs. multiple Persistent Disks
- Automated data tiering to Google Cloud Storage
- Custom GCP firewall rules
- Cloud Backup integration
