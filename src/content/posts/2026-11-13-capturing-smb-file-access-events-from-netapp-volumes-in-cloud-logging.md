---
title: "Capturing SMB File Access Events from NetApp Volumes in Cloud Logging"
date: 2026-11-13
description: "Build a serverless SMB file access audit pipeline for Google Cloud NetApp Volumes Flex Unified (ONTAP-mode) using Cloud Run, Direct VPC Egress, and native NFS mounts to stream structured audit events into Cloud Logging."
summary: "Build a serverless SMB file access audit pipeline for Google Cloud NetApp Volumes Flex Unified (ONTAP-mode) using Cloud Run, Direct VPC Egress, and native NFS mounts to stream structured audit events into Cloud Logging."
categories: ["Cloud", "Storage", "Automation"]
tags: ["google-cloud", "netapp-volumes", "smb", "cloud-logging", "cloud-run", "security"]
---

> **Originally published at:** [https://discuss.google.dev/t/capturing-smb-file-access-events-from-netapp-volumes-in-cloud-logging/413511](https://discuss.google.dev/t/capturing-smb-file-access-events-from-netapp-volumes-in-cloud-logging/413511)

As organizations migrate enterprise Windows file shares to Google Cloud, Google Cloud NetApp Volumes (GCNV) provides managed SMB storage backed by Active Directory authentication and NTFS permissions. For regulated workloads in banking, healthcare, and public sector environments, securing the share is only half the requirement. Security and compliance teams also need granular data-plane file access audit logs that record who opened, read, modified, renamed, or deleted specific files and when each action occurred.

This post walks through how to build a serverless SMB file access audit pipeline for Google Cloud NetApp Volumes Flex Unified (ONTAP-mode) using Cloud Run, Direct VPC Egress, and native NFS volume mounts to stream structured Windows Security audit events directly into Google Cloud Logging.

## 1. The Need: Why Data-Plane File Auditing Matters

In Google Cloud NetApp Volumes, Cloud Audit Logs (`netapp.googleapis.com`) automatically capture control-plane administrative operations such as creating a storage pool, resizing a volume, or updating an export policy. Control-plane logs do not record data-plane file and directory operations that occur inside an SMB share.

### Compliance and Forensic Investigations

Consider a shared finance or legal repository hosted on an NTFS volume. When a sensitive spreadsheet is modified, moved, or deleted, auditors need a verifiable record containing the Active Directory domain and username, the Windows security identifier (SID), the client IP address, the full file path, and the exact operation (`Read Object`, `Write Object`, `Rename Object`, or `Delete Object Attempt`). Without data-plane file auditing, storage administrators can see capacity changes on the volume but cannot attribute individual file actions to a user session.

### Unauthorized Access Detection and SIEM Correlation

Security operations teams also monitor failed access attempts (`Audit Failure`) across restricted folders and logon endpoints. When a user or compromised process attempts to read confidential files blocked by NTFS discretionary access control lists (DACLs) or probes an SMB endpoint with invalid credentials, those events need to land in Google Cloud Logging within ~1 minute so teams can trigger Cloud Monitoring log-based alerts or forward events to BigQuery and Google SecOps.

## 2. The Hurdle: The ONTAP Audit Delivery Challenge

Deploying a GCNV Flex Unified storage pool in ONTAP-mode exposes ONTAP's native NAS auditing subsystem (`vserver audit`) through the `gcloud netapp storage-pools execute` CLI proxy and the ONTAP REST API proxy. Turning those ONTAP audit records into structured Google Cloud Logging entries introduces two architectural constraints:

1. **File-based audit consolidation:** Unlike administrative cluster events, ONTAP's `vserver audit` engine does not stream high-frequency SMB file access logs over syslog. Instead, ONTAP stages records in memory and consolidates them into rotated `.evtx` (Windows Event Log) or `.xml` (W3C Windows Event XML) files inside a designated volume on the Storage Virtual Machine (SVM).
2. **JSON-only control-plane REST proxy:** The GCNV ONTAP REST API proxy (`netapp.googleapis.com/.../ontap/api`) unmarshals ONTAP responses as structured JSON objects and cannot download raw binary `.evtx` or `.xml` audit files over HTTPS.
3. **Result:** Security teams cannot pull raw SMB audit files through the control-plane API, and leaving `.evtx` files on an SMB share forces administrators to open logs manually in Windows Event Viewer.

Historically, teams worked around these constraints with dedicated infrastructure:

- **Windows collector VMs:** Running always-on Windows Server Compute Engine VMs joined to Active Directory to mount an SMB audit share and forward `.evtx` files, adding OS licensing, patching, and credential management overhead.
- **External FPolicy fleets:** Deploying clustered Compute Engine VMs running third-party FPolicy receivers over persistent TCP connections, increasing both compute cost and operational complexity.

Neither approach fits a serverless Google Cloud architecture. Combining ONTAP protocol decoupling with Cloud Run native NFS mounts removes those VMs completely.

## 3. The Solution: Protocol Decoupling with Cloud Run and Direct VPC Egress

On a GCNV Flex Unified (ONTAP-mode) storage pool, a single SVM can serve NTFS-style SMB shares and UNIX-style NFS exports at the same time. Because ONTAP's internal audit consolidation process writes rotated log files directly at the storage layer, we can decouple the front-end client protocol (SMB) from the back-end log collection protocol (NFS):

1. Active Directory SMB shares on an NTFS volume (`smb_shares_vol`) where Windows clients read and write files governed by NTFS system access control lists (SACLs).
2. A small dedicated audit staging volume (`audit_logs_vol`) on the same SVM configured with UNIX security style (`0777`), receiving rotated XML audit files (`-format xml`) every minute while preserving full Active Directory user, domain, and SID metadata inside each XML event.
3. A subnet-scoped ONTAP NFS export policy (`cloudrun_audit_nfs`) allowing read-write NFS access exclusively from the Cloud Run Direct VPC Egress subnet, paired with read-only root junction traversal on the SVM `default` export policy.
4. A serverless Gen2 Cloud Run collector service (`gcnv-smb-audit-collector`) mounting `<SVM_DATA_LIF>:/audit_logs_vol` natively at `/mnt/audit_logs`, parsing rotated `audit_*_D*.xml` files into structured JSON entries in Google Cloud Logging, and deleting each processed XML file automatically.

The diagram below shows the end-to-end data flow from SMB clients to Google Cloud Logging:

![Serverless GCNV SMB file access audit pipeline architecture](/img/gcnv-smb-audit-cloud-logging/architecture-01.png)

### Step-by-Step Configuration

#### Step 1: Configure IAM and Environment Variables

Set your project, network, and GCNV Flex Unified pool variables in Cloud Shell, enable the required Google Cloud services, and create a dedicated service account granted only `roles/logging.logWriter`:

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export GCNV_LOCATION="us-central1-a"
export POOL_NAME="your-flex-unified-pool"
export SVM_NAME="your-svm-name"
export SVM_NFS_IP="10.x.x.x"                  # NAS Data LIF IP of the SVM
export VPC_NETWORK="your-vpc-network"
export VPC_SUBNET="your-cloudrun-subnet"
export SUBNET_CIDR="10.y.y.0/24"              # CIDR of VPC_SUBNET

export DATA_VOL_NAME="smb_shares_vol"
export TARGET_PATH="/${DATA_VOL_NAME}"
export AUDIT_VOL_NAME="audit_logs_vol"
export AUDIT_VOL_PATH="/${AUDIT_VOL_NAME}"
export EXPORT_POLICY_NAME="cloudrun_audit_nfs"
export SACL_POLICY_NAME="AuditSMBPolicy"
export NTFS_SD_NAME="AuditSMBSD"

export SERVICE_ACCOUNT_NAME="gcnv-smb-audit-sa"
export ARTIFACT_REPO="gcnv-audit"
export SERVICE_NAME="gcnv-smb-audit-collector"
export LOG_NAME="gcnv-smb-file-audit"
```

```bash
gcloud config set project "${PROJECT_ID}"

gcloud services enable \
    run.googleapis.com \
    artifactregistry.googleapis.com \
    cloudbuild.googleapis.com \
    logging.googleapis.com \
    netapp.googleapis.com

gcloud iam service-accounts create "${SERVICE_ACCOUNT_NAME}" \
    --display-name="GCNV SMB Audit Log Collector SA"

export SA_EMAIL="${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="roles/logging.logWriter"
```

#### Step 2: The UNIX Audit Volume and NFS Export Policy

This step decouples SMB auditing from Windows infrastructure. Create a 20 GiB UNIX security-style volume on the same SVM and expose it over NFS exclusively to your Cloud Run subnet.

Two ONTAP export policy details are critical here:

- **Root junction traversal:** On ONTAP-mode pools, the SVM root volume (`/`) uses the `default` export policy, which starts with zero rules. Adding a read-only rule on `default` lets Cloud Run traverse `/` to mount `/audit_logs_vol`.
- **NFSv3 and NFSv4 negotiation:** Cloud Run's Gen2 NFS mounter attempts NFSv4.2 first before falling back on protocol errors, so specify `-protocol nfs` (supporting both NFSv3 and NFSv4) on both rules.

```bash
# Enable read-only root traversal on the 'default' export policy for the Cloud Run subnet
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver export-policy rule create -vserver ${SVM_NAME} -policyname default -clientmatch ${SUBNET_CIDR} -rorule sys -rwrule never -superuser sys -protocol nfs"

# Create the subnet-scoped read-write export policy for /audit_logs_vol
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver export-policy create -vserver ${SVM_NAME} -policyname ${EXPORT_POLICY_NAME}"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver export-policy rule create -vserver ${SVM_NAME} -policyname ${EXPORT_POLICY_NAME} -clientmatch ${SUBNET_CIDR} -rorule sys -rwrule sys -superuser sys -anon 0 -protocol nfs"
```

```bash
# Look up the pool aggregate name (typically aggr1) and create the UNIX audit volume
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "volume show -fields aggregate"

export AGGR_NAME="aggr1"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "volume create -vserver ${SVM_NAME} -volume ${AUDIT_VOL_NAME} -aggregate ${AGGR_NAME} -size 20GB -security-style unix -unix-permissions ---rwxrwxrwx -junction-path ${AUDIT_VOL_PATH} -policy ${EXPORT_POLICY_NAME}"
```

#### Step 3: Enable ONTAP XML Auditing and NTFS SACLs

Next, enable `vserver audit` on the SVM using `-format xml` with a 1-minute rotation schedule (`0..59`), and attach NTFS SACLs directly from the ONTAP CLI (or from **Windows Explorer → Properties → Security → Advanced → Auditing**):

```bash
# Create and enable XML auditing with 1-minute rotation into /audit_logs_vol
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver audit create -vserver ${SVM_NAME} -destination ${AUDIT_VOL_PATH} -events file-ops,cifs-logon-logoff,file-share -format xml -rotate-size 50MB -rotate-schedule-minute 0..59 -rotate-limit 50"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver audit enable -vserver ${SVM_NAME}"

# Apply NTFS SACLs (Success and Failure) to the target SMB volume path
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory policy create -vserver ${SVM_NAME} -policy-name ${SACL_POLICY_NAME}"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory ntfs create -vserver ${SVM_NAME} -ntfs-sd ${NTFS_SD_NAME}"
```

```bash
gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory ntfs sacl add -vserver ${SVM_NAME} -ntfs-sd ${NTFS_SD_NAME} -access-type success -account Everyone -rights full-control -apply-to this-folder,sub-folders,files"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory ntfs sacl add -vserver ${SVM_NAME} -ntfs-sd ${NTFS_SD_NAME} -access-type failure -account Everyone -rights full-control -apply-to this-folder,sub-folders,files"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory policy task add -vserver ${SVM_NAME} -policy-name ${SACL_POLICY_NAME} -path ${TARGET_PATH} -security-type ntfs -ntfs-sd ${NTFS_SD_NAME}"

gcloud netapp storage-pools execute "${POOL_NAME}" \
    --project="${PROJECT_ID}" \
    --location="${GCNV_LOCATION}" \
    "vserver security file-directory apply -vserver ${SVM_NAME} -policy-name ${SACL_POLICY_NAME}"
```

#### Step 4: Build and Deploy the Cloud Run XML Collector

Create the lightweight Python collector (`collector.py`) and `Dockerfile`, build the image with Cloud Build, and deploy it to Cloud Run with `--no-cpu-throttling`, Direct VPC Egress, and `--add-volume=type=nfs`. Using `xml.etree.ElementTree.iterparse` keeps memory usage flat even on 50 MB XML files, and skipping the active `audit_*_last.xml` file ensures only completed, rotated files are ingested and pruned:

```bash
mkdir -p gcnv-smb-audit-cloudrun && cd gcnv-smb-audit-cloudrun

cat << 'EOF' > collector.py
#!/usr/bin/env python3
"""Serverless GCNV ONTAP XML File Audit Collector for Google Cloud Logging."""

import glob
from http.server import BaseHTTPRequestHandler, HTTPServer
import os
import threading
import time
import xml.etree.ElementTree as ET
from google.cloud import logging as cloud_logging

AUDIT_MOUNT_DIR = os.environ.get("AUDIT_MOUNT_DIR", "/mnt/audit_logs")
LOG_NAME = os.environ.get("LOG_NAME", "gcnv-smb-file-audit")
POLL_INTERVAL_SEC = int(os.environ.get("POLL_INTERVAL_SEC", "15"))
DELETE_AFTER_INGEST = os.environ.get("DELETE_AFTER_INGEST", "true").lower() == "true"
STORAGE_POOL = os.environ.get("STORAGE_POOL_NAME", "unknown-pool")
GCNV_LOCATION = os.environ.get("GCNV_LOCATION", "unknown-location")

class HealthHandler(BaseHTTPRequestHandler):
  def do_GET(self):
    self.send_response(200)
    self.end_headers()
    self.wfile.write(b"OK")
  def log_message(self, format, *args):
    return

def strip_ns(tag):
  return tag.split("}", 1)[-1] if "}" in tag else tag

def parse_event_element(event_elem):
  sys_data, ev_data = {}, {}
  for child in event_elem:
    cname = strip_ns(child.tag)
    if cname == "System":
      for s in child:
        sname = strip_ns(s.tag)
        if sname == "Provider":
          sys_data["provider"] = s.attrib.get("Name", "")
        elif sname == "TimeCreated":
          sys_data["time_created"] = s.attrib.get("SystemTime", "")
        elif sname == "Security":
          sys_data["user_id"] = s.attrib.get("UserID", "")
        else:
          sys_data[sname.lower()] = (s.text or "").strip()
    elif cname == "EventData":
      for d in child:
        if strip_ns(d.tag) == "Data":
          ev_data[d.attrib.get("Name", "unknown")] = (d.text or "").strip()

  result = sys_data.get("result", "")
  severity = "WARNING" if "Failure" in result else "INFO"
  payload = {
      "event_id": int(sys_data.get("eventid", "0")) if sys_data.get("eventid", "0").isdigit() else sys_data.get("eventid", ""),
      "event_name": sys_data.get("eventname", ""),
      "source_protocol": sys_data.get("source", "SMB"),
      "result": result,
      "svm": sys_data.get("computer", ""),
      "storage_pool": STORAGE_POOL,
      "location": GCNV_LOCATION,
      "user_name": ev_data.get("SubjectUserName", ""),
      "domain_name": ev_data.get("SubjectDomainName", ""),
      "user_sid": ev_data.get("SubjectUserSid", ""),
      "client_ip": ev_data.get("SubjectIP", ev_data.get("IpAddress", "")),
      "object_type": ev_data.get("ObjectType", ""),
      "object_name": ev_data.get("ObjectName") or ev_data.get("NewPath") or ev_data.get("OldPath", ""),
      "old_path": ev_data.get("OldPath", ""),
      "new_path": ev_data.get("NewPath", ""),
      "access_mask": ev_data.get("AccessMask", ""),
      "access_list": ev_data.get("AccessList", ""),
      "handle_id": ev_data.get("HandleID", ""),
      "time_created": sys_data.get("time_created", ""),
      "raw_event_data": ev_data,
  }
  return payload, severity

def process_xml_file(filepath, logger):
  count = 0
  for _, elem in ET.iterparse(filepath, events=("end",)):
    if strip_ns(elem.tag) == "Event":
      payload, severity = parse_event_element(elem)
      logger.log_struct(
          payload,
          severity=severity,
          labels={
              "svm": str(payload.get("svm", "")),
              "event_id": str(payload.get("event_id", "")),
              "protocol": str(payload.get("source_protocol", "SMB")),
          },
      )
      count += 1
      elem.clear()
  return count

def poll_loop():
  logger = cloud_logging.Client().logger(LOG_NAME)
  while True:
    for filepath in sorted(glob.glob(os.path.join(AUDIT_MOUNT_DIR, "audit_*_D*.xml"))):
      if filepath.endswith("_last.xml"):
        continue
      try:
        ingested = process_xml_file(filepath, logger)
        if ingested > 0:
          print(f"Ingested {ingested} SMB audit events from {os.path.basename(filepath)}")
        if DELETE_AFTER_INGEST:
          os.remove(filepath)
      except Exception as err:
        print(f"WARN: Failed processing {filepath}: {err}")
    time.sleep(POLL_INTERVAL_SEC)

if __name__ == "__main__":
  server = HTTPServer(("0.0.0.0", int(os.environ.get("PORT", "8080"))), HealthHandler)
  threading.Thread(target=server.serve_forever, daemon=True).start()
  poll_loop()
EOF
```

```bash
cat << 'EOF' > Dockerfile
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir google-cloud-logging==3.11.0
COPY collector.py /app/collector.py
EXPOSE 8080
CMD ["python3", "-u", "/app/collector.py"]
EOF

gcloud artifacts repositories create "${ARTIFACT_REPO}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="GCNV SMB File Audit Collector"

export IMAGE_URI="${REGION}-docker.pkg.dev/${PROJECT_ID}/${ARTIFACT_REPO}/${SERVICE_NAME}:v1"
gcloud builds submit --tag "${IMAGE_URI}" .
```

```bash
gcloud run deploy "${SERVICE_NAME}" \
    --image="${IMAGE_URI}" \
    --region="${REGION}" \
    --service-account="${SA_EMAIL}" \
    --cpu=1 \
    --memory=512Mi \
    --no-cpu-throttling \
    --min-instances=1 \
    --max-instances=1 \
    --ingress=internal \
    --no-allow-unauthenticated \
    --network="${VPC_NETWORK}" \
    --subnet="${VPC_SUBNET}" \
    --vpc-egress=private-ranges-only \
    --execution-environment=gen2 \
    --add-volume="name=audit-logs,type=nfs,location=${SVM_NFS_IP}:${AUDIT_VOL_PATH}" \
    --add-volume-mount="volume=audit-logs,mount-path=/mnt/audit_logs" \
    --set-env-vars="AUDIT_MOUNT_DIR=/mnt/audit_logs,LOG_NAME=${LOG_NAME},STORAGE_POOL_NAME=${POOL_NAME},GCNV_LOCATION=${GCNV_LOCATION},DELETE_AFTER_INGEST=true"
```

#### Step 5: Verify and Query SMB Audit Events in Cloud Logging

Once the Cloud Run collector is active, SMB operations performed by Active Directory users appear in Logs Explorer within ~1 minute as structured `jsonPayload` entries. ONTAP maps SMB session and file operations to standard Windows Security event IDs:

| SMB Operation | Event ID | `event_name` in Cloud Logging | Key `jsonPayload` Fields |
| :--- | :--- | :--- | :--- |
| Authenticated SMB logon / logoff | `4624` / `4634` | `Logon Attempt` / `Logoff Attempt` | `client_ip`, `raw_event_data.TargetDomainName`, `raw_event_data.TargetUserName` |
| Failed SMB logon | `4625` | `Logon Failure` | `severity="WARNING"`, `result="Audit Failure"`, `raw_event_data.Status` |
| Open file or NTFS DACL access denied | `4656` | `Open Object` | `object_name`, `access_mask`, `raw_event_data.DesiredAccess` (`WARNING` on `Audit Failure`) |
| Read, write, or modify attributes | `4663` | `Read Object` / `Write Object` / `Set Object Attributes` | `object_name`, `raw_event_data.ReadCount` or `WriteCount`, `user_sid` |
| Rename or move file/folder | `9999` | `Rename Object` | `old_path`, `new_path`, `domain_name`, `user_name`, `user_sid` |
| Delete file or folder | `4659` / `4660` | `Open Object with Delete Intent` / `Delete Object Attempt` | `object_name`, `raw_event_data.InformationSet` (`Delete on last close;`) |

Below are examples of the structured Cloud Logging entries captured across common file lifecycle and security events.

**1. File write (`event_id: 4663` — `Write Object`):**

```json
{
  "logName": "projects/your-gcp-project-id/logs/gcnv-smb-file-audit",
  "severity": "INFO",
  "jsonPayload": {
    "event_id": 4663,
    "event_name": "Write Object",
    "result": "Audit Success",
    "domain_name": "CORP",
    "user_name": "jdoe",
    "user_sid": "S-1-5-21-1000000001-2000000002-3000000003-1105",
    "client_ip": "10.10.1.25",
    "object_type": "File",
    "object_name": "(smb_shares_vol);/finance/q4-forecast.xlsx",
    "handle_id": "00000000000402;00;00000060;00019199",
    "source_protocol": "CIFS",
    "storage_pool": "your-flex-unified-pool",
    "location": "us-central1-a",
    "svm": "gcnv-0123456789abcdef-r01/gcnv-0123456789abcdef-svm-01",
    "raw_event_data": {
      "ObjectName": "(smb_shares_vol);/finance/q4-forecast.xlsx",
      "ObjectType": "File",
      "SubjectDomainName": "CORP",
      "SubjectIP": "10.10.1.25",
      "SubjectUserIsLocal": "false",
      "SubjectUserName": "jdoe",
      "SubjectUserSid": "S-1-5-21-1000000001-2000000002-3000000003-1105",
      "WriteCount": "4096",
      "WriteOffset": "0"
    }
  }
}
```

**2. File rename (`event_id: 9999` — `Rename Object`):**

When a user renames or moves a file inside the SMB share, ONTAP emits `event_id: 9999` recording both `old_path` and `new_path`:

```json
{
  "logName": "projects/your-gcp-project-id/logs/gcnv-smb-file-audit",
  "severity": "INFO",
  "jsonPayload": {
    "event_id": 9999,
    "event_name": "Rename Object",
    "result": "Audit Success",
    "domain_name": "CORP",
    "user_name": "jdoe",
    "user_sid": "S-1-5-21-1000000001-2000000002-3000000003-1105",
    "client_ip": "10.10.1.25",
    "object_name": "(smb_shares_vol);/finance/q4-forecast-final.xlsx",
    "old_path": "(smb_shares_vol);/finance/q4-forecast.xlsx",
    "new_path": "(smb_shares_vol);/finance/q4-forecast-final.xlsx",
    "source_protocol": "CIFS",
    "storage_pool": "your-flex-unified-pool",
    "location": "us-central1-a",
    "svm": "gcnv-0123456789abcdef-r01/gcnv-0123456789abcdef-svm-01"
  }
}
```

**3. File deletion (`event_id: 4660` — `Delete Object Attempt`):**

Deleting a file over SMB opens a handle with `Delete` intent (`4656` / `4659`) followed by `event_id: 4660` (`Delete Object Attempt`) when the disposition (`Delete on last close;`) is committed:

```json
{
  "logName": "projects/your-gcp-project-id/logs/gcnv-smb-file-audit",
  "severity": "INFO",
  "jsonPayload": {
    "event_id": 4660,
    "event_name": "Delete Object Attempt",
    "result": "Audit Success",
    "domain_name": "CORP",
    "user_name": "jdoe",
    "user_sid": "S-1-5-21-1000000001-2000000002-3000000003-1105",
    "client_ip": "10.10.1.25",
    "object_type": "File",
    "object_name": "(smb_shares_vol);/finance/q4-forecast-final.xlsx",
    "handle_id": "00000000000402;00;00000060;00019199",
    "source_protocol": "CIFS",
    "storage_pool": "your-flex-unified-pool",
    "location": "us-central1-a",
    "svm": "gcnv-0123456789abcdef-r01/gcnv-0123456789abcdef-svm-01",
    "raw_event_data": {
      "InformationSet": "Delete on last close;",
      "ObjectName": "(smb_shares_vol);/finance/q4-forecast-final.xlsx",
      "ObjectType": "File",
      "SubjectDomainName": "CORP",
      "SubjectIP": "10.10.1.25",
      "SubjectUserIsLocal": "false",
      "SubjectUserName": "jdoe",
      "SubjectUserSid": "S-1-5-21-1000000001-2000000002-3000000003-1105"
    }
  }
}
```

**4. Unauthorized file access (`event_id: 4656` — `Audit Failure`):**

When NTFS permissions block a user from opening a restricted file, the collector automatically promotes `Audit Failure` events to `WARNING` severity for alerting:

```json
{
  "logName": "projects/your-gcp-project-id/logs/gcnv-smb-file-audit",
  "severity": "WARNING",
  "jsonPayload": {
    "event_id": 4656,
    "event_name": "Open Object",
    "result": "Audit Failure",
    "domain_name": "CORP",
    "user_name": "contractor01",
    "user_sid": "S-1-5-21-1000000001-2000000002-3000000003-2104",
    "client_ip": "10.10.1.48",
    "object_type": "File",
    "object_name": "(smb_shares_vol);/hr/executive-compensation.xlsx",
    "access_mask": "89",
    "access_list": "%%4416 %%4419 %%4423",
    "source_protocol": "CIFS",
    "storage_pool": "your-flex-unified-pool",
    "location": "us-central1-a",
    "svm": "gcnv-0123456789abcdef-r01/gcnv-0123456789abcdef-svm-01",
    "raw_event_data": {
      "DesiredAccess": "Read Data; List Directory; Read Extended Attributes; Read Attributes;",
      "ObjectName": "(smb_shares_vol);/hr/executive-compensation.xlsx",
      "ObjectType": "File"
    }
  }
}
```

You can filter events in Logs Explorer or build Cloud Monitoring log-based alerts with standard queries:

```text
# Track file deletions and renames across SMB shares
log_id("gcnv-smb-file-audit")
(jsonPayload.event_id=(4659 OR 4660 OR 9999) OR
jsonPayload.raw_event_data.DesiredAccess:"Delete")

# Detect unauthorized file access or failed SMB logons
log_id("gcnv-smb-file-audit")
severity="WARNING" AND jsonPayload.result="Audit Failure"

# Audit all file activity for a specific Active Directory user
log_id("gcnv-smb-file-audit")
jsonPayload.domain_name="CORP" AND jsonPayload.user_name="jdoe"
```

## 4. Summary and Key Takeaways

Pairing ONTAP's native XML auditing engine on [Google Cloud NetApp Volumes Flex Unified](https://cloud.google.com/netapp/volumes/docs/discover/service-levels) with Cloud Run NFS volume mounts turns file-based SMB audit logs into a real-time, cloud-native telemetry stream without deploying collector VMs.

### Key Takeaways

- **Protocol decoupling:** Writing SMB audit logs in XML format to a dedicated UNIX security-style volume on the same SVM lets a Linux Cloud Run container collect Windows Security events over NFS without joining Active Directory.
- **Full Active Directory fidelity:** Every ingested event preserves the authenticated Active Directory domain (`SubjectDomainName`), username (`SubjectUserName`), Windows SID (`SubjectUserSid`), client IP, and object path, while mapping `Audit Failure` events to `WARNING` severity.
- **Zero collector VMs or third-party licenses:** A single internal Cloud Run instance with Direct VPC Egress replaces Windows Server event forwarders and external FPolicy clusters, automatically pruning rotated XML files after ingestion so the staging volume stays clean.
- **Native SIEM and analytics routing:** Once structured events land in Google Cloud Logging, you can alert on suspicious file activity in Cloud Monitoring or route logs through Log Router sinks to BigQuery, Cloud Storage, and Google SecOps.

Whether you are meeting regulatory audit mandates for financial shares or adding ransomware-detection signals to your storage fleet, ONTAP-mode auditing and Cloud Run give you complete visibility into SMB file activity with minimal operational overhead.
