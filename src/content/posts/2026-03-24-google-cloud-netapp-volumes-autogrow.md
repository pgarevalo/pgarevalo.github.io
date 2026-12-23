---
title: "Google Cloud NetApp Volumes Autogrow"
date: 2026-03-24
description: "Automatically increase the capacity of Google Cloud NetApp Volumes and their underlying storage pools based on Cloud Monitoring usage alerts."
summary: "Automatically increase the capacity of Google Cloud NetApp Volumes and their underlying storage pools based on Cloud Monitoring usage alerts."
categories: ["Cloud", "Storage", "Automation"]
tags: ["google-cloud", "netapp-volumes", "cloud-run", "eventarc", "automation", "storage"]
---

> **Original source:** [https://github.com/GoogleCloudPlatform/storage-samples/tree/main/NetApp%20Volumes/autogrow](https://github.com/GoogleCloudPlatform/storage-samples/tree/main/NetApp%20Volumes/autogrow)

This guide provides instructions and scripts to automatically increase the capacity of Google Cloud NetApp Volumes based on usage alerts from Cloud Monitoring.

![NetApp Volumes Autogrow architecture](/img/netapp-volumes-autogrow/autogrow.png)

By default, when a volume exceeds the configured usage threshold (80% in the alert policy below), the serverless Cloud Run function verifies that free space is below the 20% threshold and expands the volume by 20%.

This function supports:

- **Multiple service levels**: Compatible with Standard, Premium, and Extreme volumes.
- **Dynamic storage expansion**: Automatically grows the source storage pool capacity if necessary.
- **Regional replication support**: Increases destination storage pool capacity for replicated volumes when required. (Note: NetApp Volumes automatically resizes destination volumes following a primary volume capacity change.)

### Limitations

- **Flex service level**: The Flex service level is not currently supported.
- **IaC compatibility**: Because storage capacity is modified dynamically, this script is incompatible with Infrastructure as Code (IaC) tools like Terraform, as it will cause configuration drift.

## Deployment Steps

Clone the sample repository from GitHub and navigate to the project directory:

```bash
git clone https://github.com/GoogleCloudPlatform/storage-samples.git
cd "storage-samples/NetApp Volumes/autogrow"
```

### 1. Required Roles

Set your project and region variables and retrieve your project number:

```bash
PROJECT_ID="xxxxxxxxxxxx"
REGION="xxxxxxxxxxxxxxxx"
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format="value(project_number)")
```

Create a service account with NetApp Volumes permissions to run the function:

```bash
gcloud iam service-accounts create netapp-volumes-autogrow \
    --display-name="NetApp Volumes Autogrow" \
    --description="Service account associated with the NetApp Volumes Autogrow"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:netapp-volumes-autogrow@$PROJECT_ID.iam.gserviceaccount.com" \
    --role=roles/netapp.admin
```

Grant the required permissions to the service account that will be attached to the Eventarc trigger:

```bash
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member=serviceAccount:$PROJECT_NUMBER-compute@developer.gserviceaccount.com \
    --role=roles/run.invoker

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member=serviceAccount:$PROJECT_NUMBER-compute@developer.gserviceaccount.com \
    --role=roles/eventarc.eventReceiver

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member=serviceAccount:$PROJECT_NUMBER-compute@developer.gserviceaccount.com \
    --role="roles/storage.objectViewer"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member=serviceAccount:$PROJECT_NUMBER-compute@developer.gserviceaccount.com \
    --role="roles/cloudbuild.builds.builder"
```

### 2. Create the Pub/Sub Topic

```bash
gcloud pubsub topics create netapp-volumes-autogrow
```

### 3. Deploy the Function

```bash
gcloud run deploy netapp-volumes-autogrow --project=$PROJECT_ID --region=$REGION \
    --source code \
    --function netapp_volumes_autogrow \
    --base-image python314 \
    --no-allow-unauthenticated \
    --service-account netapp-volumes-autogrow@$PROJECT_ID.iam.gserviceaccount.com
```

### 4. Create the Eventarc Trigger

```bash
gcloud eventarc triggers create netapp-volumes-autogrow \
    --location=$REGION \
    --destination-run-service=netapp-volumes-autogrow \
    --destination-run-region=$REGION \
    --event-filters="type=google.cloud.pubsub.topic.v1.messagePublished" \
    --transport-topic="projects/$PROJECT_ID/topics/netapp-volumes-autogrow" \
    --service-account=$PROJECT_NUMBER-compute@developer.gserviceaccount.com
```

### 5. Create the Alert Policy

After creating a Pub/Sub notification channel named `netapp-volumes-autogrow` in Cloud Monitoring, filter by the display name and extract its channel ID:

```bash
CHANNEL_ID=$(gcloud alpha monitoring channels list \
    --project=$PROJECT_ID \
    --filter="displayName='netapp-volumes-autogrow'" \
    --format="value(name)" | awk -F'/' '{print $NF}')
```

Create a temporary JSON file defining the alert policy:

```bash
cat <<EOF > alert-policy.json
{
  "displayName": "netapp-volumes-autogrow",
  "documentation": {
    "content": "Alert for NetApp volume usage exceeding 80%.",
    "mimeType": "text/markdown"
  },
  "conditions": [
    {
      "displayName": "NetApp Volume Usage > 80%",
      "conditionPrometheusQueryLanguage": {
        "query": "(avg_over_time(netapp_googleapis_com:volume_bytes_used{monitored_resource=\"netapp.googleapis.com/Volume\"}[1m]) * 100) / avg_over_time(netapp_googleapis_com:volume_allocated_bytes{monitored_resource=\"netapp.googleapis.com/Volume\"}[1m]) > 80",
        "duration": "0s",
        "evaluationInterval": "30s"
      }
    }
  ],
  "combiner": "OR",
  "enabled": true,
  "notificationChannels": [
    "projects/${PROJECT_ID}/notificationChannels/${CHANNEL_ID}"
  ],
  "alertStrategy": {
    "notificationPrompts": ["OPENED"]
  }
}
EOF
```

Create the policy from the JSON file:

```bash
gcloud monitoring policies create \
    --project=$PROJECT_ID \
    --policy-from-file="alert-policy.json"
```

You may also need to grant the `roles/pubsub.publisher` role to the Cloud Monitoring notification service account (`service-PROJECT_NUMBER@gcp-sa-monitoring-notification.iam.gserviceaccount.com`):

```bash
gcloud pubsub topics add-iam-policy-binding \
  projects/$PROJECT_NUMBER/topics/netapp-volumes-autogrow \
  --role=roles/pubsub.publisher \
  --member=serviceAccount:service-$PROJECT_NUMBER@gcp-sa-monitoring-notification.iam.gserviceaccount.com \
  --project=$PROJECT_ID
```

## How It Works

### Pre-Expansion NetApp Volumes Configuration

This example shows two Standard storage pools in different regions and volumes within those storage pools. The volume `volume1` is replicated to `volume1-repl`.

![Pre-expansion storage pools](/img/netapp-volumes-autogrow/step1.png)

![Pre-expansion volumes](/img/netapp-volumes-autogrow/step2.png)

### Pre-Expansion Alert Policy View

As the volume and its replicated volume fill up, they cross the 80% usage threshold.

![Alert policy threshold crossed](/img/netapp-volumes-autogrow/step3.png)

Two alerts are generated.

![Generated monitoring alerts](/img/netapp-volumes-autogrow/step4.png)

### Function Logs

The Cloud Run function logs record all capacity calculations and resize actions performed on the primary volume, primary storage pool, and destination storage pool.

![Cloud Run autogrow function logs](/img/netapp-volumes-autogrow/step5.png)

### Post-Expansion NetApp Volumes Configuration

The function dynamically expands the primary volume along with both the primary and secondary storage pools.

![Post-expansion storage pools](/img/netapp-volumes-autogrow/step6.png)

![Post-expansion volumes](/img/netapp-volumes-autogrow/step7.png)

### Post-Expansion Alert Policy View

Once the volume has grown and usage drops below the threshold, the alert resolves automatically.

![Post-expansion alert policy view](/img/netapp-volumes-autogrow/step8.png)

The full Python source code (`code/main.py` and `code/requirements.txt`) is available in the [GoogleCloudPlatform/storage-samples repository](https://github.com/GoogleCloudPlatform/storage-samples/tree/main/NetApp%20Volumes/autogrow).
