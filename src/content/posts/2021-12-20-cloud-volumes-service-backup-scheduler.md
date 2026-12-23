---
title: "Cloud Volumes Service Backup Scheduler on Google Cloud"
date: 2021-12-20
description: "A serverless Google Cloud architecture using Cloud Scheduler, Pub/Sub, Secret Manager, and Cloud Functions to automate grandfather-father-son backups for NetApp Cloud Volumes Service."
summary: "A serverless Google Cloud architecture using Cloud Scheduler, Pub/Sub, Secret Manager, and Cloud Functions to automate grandfather-father-son backups for NetApp Cloud Volumes Service."
categories: ["Cloud", "Backup", "Automation"]
tags: ["google-cloud", "netapp", "cloud-volumes-service", "backup", "cloud-functions", "serverless"]
---

> **Original repository:** [https://github.com/NetApp-on-Google-Cloud/cvs-backup-scheduler](https://github.com/NetApp-on-Google-Cloud/cvs-backup-scheduler)

[Cloud Volumes Service](https://cloud.google.com/architecture/partners/netapp-cloud-volumes/overview) (CVS) on Google Cloud lets you protect your data using [snapshots](https://cloud.google.com/architecture/partners/netapp-cloud-volumes/creating-volume-snapshots) for short-term retention and the [Backup Service](https://cloud.google.com/architecture/partners/netapp-cloud-volumes/back-up) for long-term retention. This project provides the components required to configure an automated backup scheduler and rotation scheme for the CVS Backup Service.

## Solution Architecture

The solution uses an event-driven serverless architecture built entirely on native Google Cloud services.

### Core Components

Cloud Scheduler runs on a cron schedule and publishes a message to a Pub/Sub topic. That event triggers a Cloud Function, which authenticates to the Cloud Volumes Service API using a service account private key stored securely in Secret Manager.

![Cloud Volumes Service backup scheduler architecture](/img/cvs-backup-scheduler/cvs-backup-scheduler.jpg)

### Backup Schedule and Rotation

The Cloud Volumes Service Backup Scheduler runs once a day and creates one backup type daily, tagging the backup name with its type and timestamp and enforcing retention based on the day it runs. Four backup types are supported, following the classic grandfather-father-son rotation scheme:

- **Yearly**: The first of January.
- **Monthly**: The first of every month, excluding the yearly backup.
- **Weekly**: Every Sunday, excluding yearly and monthly backups.
- **Daily**: Every day, excluding yearly, monthly, and weekly backups.

![Grandfather-father-son backup rotation scheme](/img/cvs-backup-scheduler/grandfather-father-son.jpg)

## Deployment

Follow the steps below to deploy the required components in your Google Cloud project.

### Pub/Sub

Create the Pub/Sub topic:

```bash
gcloud pubsub topics create cvs-backup-scheduler
```

### Cloud Scheduler

Create a Cloud Scheduler job targeting the Pub/Sub topic. The schedule uses standard unix-cron format (see the [Cloud Scheduler cron documentation](https://cloud.google.com/scheduler/docs/configuring/cron-job-schedules) to customize it). The example below runs daily at 23:00:

```bash
myproject='my-gcp-project-id'

gcloud scheduler jobs create pubsub cvs-backup-scheduler \
  --schedule "0 23 * * *" \
  --topic projects/$myproject/topics/cvs-backup-scheduler \
  --message-body "none"
```

### Secret Manager

The Cloud Function requires a private key to authenticate against the Cloud Volumes Service API. Follow the documentation to [create your service account and private key](https://cloud.google.com/architecture/partners/netapp-cloud-volumes/api#creating_your_service_account_and_private_key), then store the key securely in Secret Manager:

```bash
gcloud secrets create cvs-backup-scheduler --data-file=my-service-account.json
```

### Cloud Functions

Download the Python function files from the repository:

```bash
mkdir cvs_backup_scheduler
cd cvs_backup_scheduler/

myurl='https://raw.githubusercontent.com/NetApp-on-Google-Cloud/cvs-backup-scheduler/main'
curl -LJO $myurl/main.py
curl -LJO $myurl/getGoogleProjectNumber.py
curl -LJO $myurl/requirements.txt
curl -LJO $myurl/env.yaml
```

Edit `env.yaml` with your own values according to the [Usage](#usage) section below:

```yaml
PROJECT_NUMBER: "my-gcp-project-id"
VOLUMES: "'abcdefgh-1234-5678-1234-abcdefgh1234,12345678-abcd-efgh-ijkl-123456789012'"
DAILY_SNAPSHOTS_TO_KEEP: "7"
WEEKLY_SNAPSHOTS_TO_KEEP: "4"
MONTHLY_SNAPSHOTS_TO_KEEP: "12"
YEARLY_SNAPSHOTS_TO_KEEP: "5"
```

The service account running the Cloud Function needs the `secretmanager.versions.access` permission. Deploy the function with:

```bash
myserviceaccount='my-gcp-service-account@appspot.gserviceaccount.com'

gcloud functions deploy cvs-backup-scheduler \
  --entry-point cvs_backup_scheduler \
  --trigger-topic cvs-backup-scheduler \
  --env-vars-file env.yaml \
  --runtime python39 \
  --timeout 180 \
  --service-account $myserviceaccount
```

## Usage

Six environment variables are required as input:

- **`PROJECT_NUMBER`**: GCP project ID (e.g., `my-gcp-project-id`) or GCP project number (e.g., `1234567890`). If a project ID is specified, the service account needs `resourcemanager.projects.get` permission; otherwise provide the numeric project number directly.
- **`VOLUMES`**: Comma-separated list of Cloud Volumes Service volume IDs to back up (e.g., `"'abcdefgh-1234-5678-1234-abcdefgh1234,12345678-abcd-efgh-ijkl-123456789012'"`). Note that backups are supported on CVS volumes (not CVS-Performance volumes).
- **`DAILY_SNAPSHOTS_TO_KEEP`**: Number of daily backups to retain. Set to `0` if daily backups are not needed.
- **`WEEKLY_SNAPSHOTS_TO_KEEP`**: Number of weekly backups to retain. Set to `0` if weekly backups are not needed.
- **`MONTHLY_SNAPSHOTS_TO_KEEP`**: Number of monthly backups to retain. Set to `0` if monthly backups are not needed.
- **`YEARLY_SNAPSHOTS_TO_KEEP`**: Number of yearly backups to retain. Set to `0` if yearly backups are not needed.

### Output

Each backup is named using the volume name, backup type, and a timestamp. Below is an example showing backups created for two volumes:

![Backup naming example with two volumes](/img/cvs-backup-scheduler/example1.jpg)

Running the scheduler across daily, weekly, and yearly schedules produces the following output in the Cloud Volumes Service backups view:

![Backup rotation output showing daily, weekly, and yearly backups](/img/cvs-backup-scheduler/example2.jpg)

### Troubleshooting

The Cloud Functions logs output messages across different severity levels to help verify execution and diagnose any permission or API errors. For the full source code (`main.py`, `getGoogleProjectNumber.py`, and `env.yaml`), visit the [cvs-backup-scheduler repository](https://github.com/NetApp-on-Google-Cloud/cvs-backup-scheduler).
