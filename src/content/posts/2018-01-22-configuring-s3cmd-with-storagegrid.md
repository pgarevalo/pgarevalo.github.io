---
title: "Configuring S3cmd with StorageGRID"
date: 2018-01-22
description: "Steps required to install and configure S3cmd on Microsoft Windows and integrate it with NetApp StorageGRID Webscale object storage."
summary: "Steps required to install and configure S3cmd on Microsoft Windows and integrate it with NetApp StorageGRID Webscale object storage."
categories: ["Storage"]
tags: ["storagegrid", "s3cmd", "s3", "netapp", "object-storage"]
---

[S3cmd](http://s3tools.org/s3cmd) is a free, open-source Python-based command-line client capable of working with the [S3](https://aws.amazon.com/documentation/s3/) protocol. Its full source code is available on [GitHub](https://github.com/s3tools/s3cmd).

### Prerequisites

To install S3cmd on Windows, the following components must be installed beforehand:

* Python 2.6 or higher
* The `python-dateutil` package

You can install `python-dateutil` with the following command:

```powershell
C:\pip install python-dateutil
```

If you need to perform the installation on a system without Internet access, you must first download the Python packages [six](https://pypi.python.org/pypi/six) and [dateutil](https://pypi.python.org/pypi/python-dateutil). Once extracted, install them using [pip](https://en.wikipedia.org/wiki/Pip_(package_manager)):

```powershell
C:\six-1.11.0>pip install .

C:\python-dateutil-2.6.0>pip install .
```

### Installation

No formal software installation is required—simply download the latest version of [S3cmd](https://github.com/s3tools/s3cmd/archive/master.zip) and extract it to the folder of your choice.

### Configuration

Configuration for StorageGRID is done using the `--configure` parameter and entering the required values. All values and output below belong to the same command, split into sections for easier explanation.

```powershell
C:\>python s3cmd --configure
ERROR: Option --preserve is not yet supported on MS Windows platform. Assuming --no-preserve.
ERROR: Option --progress is not yet supported on MS Windows platform. Assuming --no-progress.

Enter new values or accept defaults in brackets with Enter.
Refer to user manual for detailed description of all options.
...
```

Enter the access key and secret key obtained from your existing tenant:

```powershell
...
Access key and Secret key are your identifiers for Amazon S3. Leave them empty for using the env variables.
Access Key: MYS3ACCESSKEY
Secret Key: MYS3SECRETKEY
...
```

Leave the default region as is, since it does not apply to StorageGRID:

```powershell
...
Default Region [US]:
...
```

Enter the hostname or IP address for accessing StorageGRID—typically a load balancer or the API Gateway itself—along with the port:

```powershell
...
Use "s3.amazonaws.com" for S3 Endpoint and not modify it to the target Amazon S3
.
S3 Endpoint [s3.amazonaws.com]: 192.168.0.11:8082
...
```

Provide the name of the bucket you want to connect to:

```powershell
...
Use "%(bucket)s.s3.amazonaws.com" to the target Amazon S3. "%(bucket)s" and "%(location)s" vars can be used
if the target S3 system supports dns based buckets.
DNS-style bucket+hostname:port template for accessing a bucket [%(bucket)s.s3.amazonaws.com]: my-bucket
...
```

Optionally, you can enable GPG encryption:

```powershell
...
Encryption password is used to protect your files from reading by unauthorized persons while in transfer to S3
Encryption password:
Path to GPG program:
...
```

StorageGRID access is always performed over HTTPS:

```powershell
...
When using secure HTTPS protocol all communication with Amazon S3servers is protected from 3rd party eavesdropping. This method is slower than plain HTTP, and can only be proxied with Python 2.7 or newer
Use HTTPS protocol [Yes]:

On some networks all internet access must go through a HTTP proxy.
Try setting it here if you cant connect to S3 directly
HTTP Proxy server name:

New settings:
  Access Key: Y9VT3ZLSZ22T48E9SE9Q
  Secret Key: gqcDvrRvUlGanlvzvHz316aQmm+oo+IATqdrOBgP
  Default Region: US
  S3 Endpoint: 192.168.0.11:8082
  DNS-style bucket+hostname:port template for accessing a bucket: my-bucket
  Encryption password:
  Path to GPG program: None
  Use HTTPS protocol: True
  HTTP Proxy server name:
  HTTP Proxy server port: 0
...
```

Review and test the configuration:

```powershell
...
Test access with supplied credentials? [Y/n] Y
Please wait, attempting to list all buckets...
Success. Your access key and secret key worked fine :-)

Now verifying that encryption works...
Not configured. Never mind.
...
```

Finally, save the configuration for future use:

```powershell
...
Save settings? [y/N] y
Configuration saved to 'C:\Users\myuser\AppData\Roaming\s3cmd.ini'
```

### Example

Once configured, you can list the buckets belonging to the tenant you have access to:

```powershell
C:\>python s3cmd ls
2018-01-16 06:20  s3://my-bucket
2018-01-16 06:12  s3://my-logs
```

You can also list the objects inside a specific bucket:

```powershell
C:\>python s3cmd ls s3://my-bucket
2018-01-16 06:27         0   s3://my-bucket/test_file.txt
```

Finally, here is an example of typical object storage operations: `PUT` and `GET`:

```powershell
C:\>python s3cmd put my_file.txt s3://my-bucket
WARNING: Module python-magic is not available. Guessing MIME types based on file extensions.
upload: 'my_file.txt' -> 's3://my-bucket/my_file.txt' (0 bytes in 0.1 seconds, -1.00 B/s) [1 of 1]

C:\>python s3cmd ls s3://my-bucket
2018-01-17 11:09         0   s3://my-bucket/my_file.txt

C:\>python s3cmd get s3://my-bucket/my_file.txt copied_file.txt
download: 's3://my-bucket/my_file.txt' -> 'copied_file.txt' (0 bytes in 0.0 seconds, -1.00 B/s)
```
