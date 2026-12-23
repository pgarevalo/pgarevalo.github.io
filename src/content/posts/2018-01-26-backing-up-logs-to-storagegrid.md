---
title: "Backing Up Logs to StorageGRID"
date: 2018-01-26
description: "Example of using NetApp StorageGRID Webscale as a backup repository for system logs."
summary: "Example of using NetApp StorageGRID Webscale as a backup repository for system logs."
categories: ["Storage"]
tags: ["storagegrid", "s3cmd", "backup", "logs", "netapp"]
---

One of the many areas requiring stronger protection under [GDPR](https://www.eugdpr.org/) regulations is safeguarding system logs for potential vulnerability and compliance audits. This is one of the most common use cases for object storage, which serves well as a repository for this type of data.

Once you have completed [configuring S3cmd with StorageGRID](/posts/2018-01-22-configuring-s3cmd-with-storagegrid/) as previously explained, you are ready to put it to use. Below are the different scenarios and how S3cmd behaves when synchronizing the local log directory `C:\myLogs\` against the `my-bucket` bucket in StorageGRID. This synchronization is always performed one-way as a backup copy using the following command:

```powershell
python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
```

### Initial State

We start with an empty log folder and an empty bucket in StorageGRID.

```powershell
C:\>dir C:\myLogs\
 Volume in drive C has no label.
 Volume Serial Number is 1E97-4BBC

 Directory of C:\myLogs

01/17/2018  06:24 AM    <DIR>          .
01/17/2018  06:24 AM    <DIR>          ..
               0 File(s)              0 bytes
               2 Dir(s)  25,212,268,544 bytes free

C:\>python s3cmd ls s3://my-bucket
```

At some point, the application starts running and writes log files and subdirectories into the configured folder.

```powershell
C:\>type nul > C:\myLogs\log1.txt
C:\>type nul > C:\myLogs\log2.txt
C:\>mkdir C:\myLogs\folder1
C:\>type nul > C:\myLogs\folder1\anotherLog.txt
```

We run the sync command and observe that all generated files are uploaded:

```powershell
C:\>python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
WARNING: Module python-magic is not available. Guessing MIME types based on file extensions.
upload: 'C:\myLogs\folder1\anotherLog.txt' -> 's3://my-bucket/folder1/anotherLog.txt' (0 bytes in 0.0 seconds, -1.00 B/s) [1 of 3]
upload: 'C:\myLogs\log1.txt' -> 's3://my-bucket/log1.txt' (0 bytes in 0.0 seconds, -1.00 B/s) [2 of 3]
upload: 'C:\myLogs\log2.txt' -> 's3://my-bucket/log2.txt' (0 bytes in 0.1 seconds, -1.00 B/s) [3 of 3]
```

Listing the bucket confirms its contents match the server's log folder:

```powershell
C:\>python s3cmd ls s3://my-bucket
                       DIR   s3://my-bucket/folder1/
2018-01-17 07:33         0   s3://my-bucket/log1.txt
2018-01-17 07:33         0   s3://my-bucket/log2.txt
```

### Creating New Files

When the server generates a new log file and the S3cmd sync command runs again, only the new file is transferred:

```powershell
C:\>type nul > C:\myLogs\log3.txt

C:\>python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
WARNING: Module python-magic is not available. Guessing MIME types based on file extensions.
upload: 'C:\myLogs\log3.txt' -> 's3://my-bucket/log3.txt' (0 bytes in 0.1 seconds, -1.00 B/s) [1 of 1]
```

Listing the bucket verifies that the new file was transferred successfully:

```powershell
C:\>python s3cmd ls s3://my-bucket
                       DIR   s3://my-bucket/folder1/
2018-01-17 07:33         0   s3://my-bucket/log1.txt
2018-01-17 07:33         0   s3://my-bucket/log2.txt
2018-01-17 07:35         0   s3://my-bucket/log3.txt
```

### No Changes

If the S3cmd sync command is executed when nothing has changed, no data is transferred:

```powershell
C:\>python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
C:\>
```

### Updating an Existing File

An existing file is updated with new content:

```powershell
C:\>@echo Updating the file> C:\myLogs\log1.txt

C:\>dir C:\myLogs\
 Volume in drive C has no label.
 Volume Serial Number is 1E97-4BBC

 Directory of C:\myLogs

01/17/2018  07:35 AM    <DIR>          .
01/17/2018  07:35 AM    <DIR>          ..
01/17/2018  07:33 AM    <DIR>          folder1
01/17/2018  07:36 AM                25 log1.txt
01/17/2018  07:32 AM                 0 log2.txt
01/17/2018  07:35 AM                 0 log3.txt
               3 File(s)             25 bytes
               3 Dir(s)  25,212,268,544 bytes free
```

Running the sync command transfers only the updated file:

```powershell
C:\>python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
WARNING: Module python-magic is not available. Guessing MIME types based on file extensions.
upload: 'C:\myLogs\log1.txt' -> 's3://my-bucket/log1.txt' (25 bytes in 0.1 seconds, 320.51 B/s) [1 of 1]
Done. Uploaded 25 bytes in 1.0 seconds, 25.00 B/s.

C:\>python s3cmd ls s3://my-bucket
                       DIR   s3://my-bucket/folder1/
2018-01-17 07:37        25   s3://my-bucket/log1.txt
2018-01-17 07:33         0   s3://my-bucket/log2.txt
2018-01-17 07:35         0   s3://my-bucket/log3.txt
```

### Deleting a File

An existing file is deleted locally:

```powershell
C:\>del C:\myLogs\log2.txt
```

Running the sync command removes the corresponding object from the bucket:

```powershell
C:\>python s3cmd sync --acl-public --recursive --delete-removed --force C:\myLogs\ s3://my-bucket
delete: 's3://my-bucket/log2.txt'

C:\>python s3cmd ls s3://my-bucket
                       DIR   s3://my-bucket/folder1/
2018-01-17 07:37        25   s3://my-bucket/log1.txt
2018-01-17 07:35         0   s3://my-bucket/log3.txt
```
