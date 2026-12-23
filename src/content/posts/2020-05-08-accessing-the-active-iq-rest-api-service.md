---
title: "Accessing the Active IQ REST API Service"
date: 2020-05-08
description: "Overview of the steps required to programmatically access NetApp Active IQ through its REST API."
summary: "Overview of the steps required to programmatically access NetApp Active IQ through its REST API."
categories: ["Storage", "Automation"]
tags: ["netapp", "active-iq", "rest-api", "automation", "api"]
---

NetApp Active IQ provides insights through a variety of widgets and dashboards. The [API service](https://mysupport.netapp.com/myautosupport/dist/index.html#/apiservices) lets you access this data programmatically and integrate it into your own workflows. Three steps are required to start making API calls:

* Authorization
* Authentication
* Making API calls

![](/img/Acceso-Rest-API-al-servicio-Active-IQ-001.png)

## Authorization

To gain access to the [API service](https://mysupport.netapp.com/myautosupport/dist/index.html#/apiservices), open the portal, sign in with your NetApp support account, and request authorization to use the service. The validation process can take a couple of days, after which you will receive an approval confirmation by email.

## Authentication

Two types of tokens are used to authenticate against the API service:

* **Access Token**: Used to authenticate API requests. This token expires after 1 hour. A new access token can be generated via the `/tokens/accessToken` endpoint.
* **Refresh Token**: Used to programmatically generate a new access token and refresh token. This token expires after 7 days.

In the second step of the [API service](https://mysupport.netapp.com/myautosupport/dist/index.html#/apiservices) portal, you can download and copy both tokens to start making REST API calls.

![](/img/Acceso-Rest-API-al-servicio-Active-IQ-002.png)

Once obtained, you can refresh the access token using the refresh token via the following REST API call:

```shell
curl -X POST "https://api.activeiq.netapp.com/v1/tokens/accessToken" \
-H "accept: application/json" -H "Content-Type: application/json" \
-d "{ \"refresh_token\": \"$refresh_token\"}"
```

Below is an example showing how the REST API call returns both a new access token and a new refresh token:

```shell
curl -X POST "https://api.activeiq.netapp.com/v1/tokens/accessToken" -H "accept: application/json" -H "Content-Type: application/json" -d "{ \"refresh_token\": \"eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCIsIng1dCI6IndKZlQ2NHpqemQxWk4yS1duX3FYSmpvOHByMCIsImtpZCI6Im9yYWtleSJ9.eyJzdWIiOm51bGwsIm9yYWNsZS5vYXV0aC51c2VyX29yaWdpbl9pZF90eXBlIjoiTERBUF9VSUQiLCJvcmFjbGUub2F1dGgudXNlcl9vcmlnaW5faWQiOiJncGFibG8iLCJpc3MiOiJ3d3cub3JhY2xlLmV4YW1wbGUuY29tIiwib3JhY2xlLm9hdXRoLnJ0LnR0YyI6InJlc291cmNlX2FjY2Vzc190ayIsIm9yYWNsZS5vYXV0aC5zdmNfcF9uIjoiT0F1dGhTZXJ2aWNlUHJvZmlsZSIsImlhdCI6MTU3NTI4NjYyOCwib3JhY2xlLm9hdXRoLnRrX2NvbnRleHQiOiJyZWZyZXNoX3Rva2VuIiwiZXhwIjoxNTc1ODkxNDI4LCJwcm4iOm51bGwsImp0aSI6ImU5NmZkNDVlLTJhZWMtNDAzZS04MzZiLTc0NDNkNDkyZDkzYyIsIm9yYWNsZS5vYXV0aC5zY29wZSI6IkFzdXBVc2VyUHJvZmlsZS5tZSIsIm9yYWNsZS5vYXV0aC5jbGllbnRfb3JpZ2luX2lkIjoiTXlBc3VwQVBJIiwidXNlci50ZW5hbnQubmFtZSI6IkRlZmF1bHREb21haW4iLCJvcmFjbGUub2F1dGguaWRfZF9pZCI6IjEyMzQ1Njc4LTEyMzQtMTIzNC0xMjM0LTEyMzQ1Njc4OTAxMiJ9.TowktHB5YSYxKYxpDsTlw27mTS7qK0T8e7j5yRZ5qdQqafkUlYBYvXTXs8QMSuzNC4jfQRNdPryiY5BQQCLOiE6olJQC2WFVzSGqzC6pdZZxPiHS9EqDN6n6Mgabz_yo2vWeodMS5mhxdpmBufowJEM46pYZVLof_ubjxQjBONM\"}" | jq .

{
  "access_token": "eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCIsIng1dCI6IndKZlQ2NHpqemQxWk4yS1duX3FYSmpvOHByMCIsImtpZCI6Im9yYWtleSJ9.eyJ1aWQiOiJncGFibG8iLCJzdWIiOiJncGFibG8iLCJvcmFjbGUub2F1dGgudXNlcl9vcmlnaW5faWRfdHlwZSI6IkxEQVBfVUlEIiwib3JhY2xlLm9hdXRoLnVzZXJfb3JpZ2luX2lkIjoiZ3BhYmxvIiwiaXNzIjoid3d3Lm9yYWNsZS5leGFtcGxlLmNvbSIsImxhc3RuYW1lIjoiR2FyY2lhIEFyZXZhbG8iLCJmaXJzdG5hbWUiOiJQYWJsbyIsIm9yYWNsZS5vYXV0aC5zdmNfcF9uIjoiT0F1dGhTZXJ2aWNlUHJvZmlsZSIsImlhdCI6MTU3NTI4NjYyOCwib3JhY2xlLm9hdXRoLnBybi5pZF90eXBlIjoiTERBUF9VSUQiLCJvcmFjbGUub2F1dGgudGtfY29udGV4dCI6InJlc291cmNlX2FjY2Vzc190ayIsImV4cCI6MTU3NTI5MDIyOCwicHJuIjoiZ3BhYmxvIiwiaXNfaW50ZXJuYWwiOiJ0cnVlIiwianRpIjoiMjIwOTM1ZmUtMjNkNS00ZGJlLWJjMjAtNjlhYmU0OTQzYmM2Iiwib3JhY2xlLm9hdXRoLnNjb3BlIjoiQXN1cFVzZXJQcm9maWxlLm1lIiwiY29tbW9ubmFtZSI6IlBhYmxvIEdhcmNpYSBBcmV2YWxvIiwib3JhY2xlLm9hdXRoLmNsaWVudF9vcmlnaW5faWQiOiJNeUFzdXBBUEkiLCJvcmFjbGUub2F1dGguaWRfZF9pZCI6IjEyMzQ1Njc4LTEyMzQtMTIzNC0xMjM0LTEyMzQ1Njc4OTAxMiIsInVzZXIudGVuYW50Lm5hbWUiOiJEZWZhdWx0RG9tYWluIn0.gZyG03_s7Bwig43ICB1i10tOue2ZqalFA2lbQUFcWtVIN67VcgAjTzaIRSO9zzwoFxhPjlrXuhZPvV4SvjVNRRR0HdUOTHGmXf-hvi8PdLnfpUU6AWO80PGy8Nid5v8YpLudygMjG_eGrtTwyeRmtnHUNqLTIqmfHs1eglejkQU",
  "refresh_token": "eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCIsIng1dCI6IndKZlQ2NHpqemQxWk4yS1duX3FYSmpvOHByMCIsImtpZCI6Im9yYWtleSJ9.eyJzdWIiOm51bGwsIm9yYWNsZS5vYXV0aC51c2VyX29yaWdpbl9pZF90eXBlIjoiTERBUF9VSUQiLCJvcmFjbGUub2F1dGgudXNlcl9vcmlnaW5faWQiOiJncGFibG8iLCJpc3MiOiJ3d3cub3JhY2xlLmV4YW1wbGUuY29tIiwib3JhY2xlLm9hdXRoLnJ0LnR0YyI6InJlc291cmNlX2FjY2Vzc190ayIsIm9yYWNsZS5vYXV0aC5zdmNfcF9uIjoiT0F1dGhTZXJ2aWNlUHJvZmlsZSIsImlhdCI6MTU3NTI4NjYyOCwib3JhY2xlLm9hdXRoLnRrX2NvbnRleHQiOiJyZWZyZXNoX3Rva2VuIiwiZXhwIjoxNTc1ODkxNDI4LCJwcm4iOm51bGwsImp0aSI6ImU5NmZkNDVlLTJhZWMtNDAzZS04MzZiLTc0NDNkNDkyZDkzYyIsIm9yYWNsZS5vYXV0aC5zY29wZSI6IkFzdXBVc2VyUHJvZmlsZS5tZSIsIm9yYWNsZS5vYXV0aC5jbGllbnRfb3JpZ2luX2lkIjoiTXlBc3VwQVBJIiwidXNlci50ZW5hbnQubmFtZSI6IkRlZmF1bHREb21haW4iLCJvcmFjbGUub2F1dGguaWRfZF9pZCI6IjEyMzQ1Njc4LTEyMzQtMTIzNC0xMjM0LTEyMzQ1Njc4OTAxMiJ9.TowktHB5YSYxKYxpDsTlw27mTS7qK0T8e7j5yRZ5qdQqafkUlYBYvXTXs8QMSuzNC4jfQRNdPryiY5BQQCLOiE6olJQC2WFVzSGqzC6pdZZxPiHS9EqDN6n6Mgabz_yo2vWeodMS5mhxdpmBufowJEM46pYZVLof_ubjxQjBONM"
}
```

## Making API Calls

Once you have obtained the tokens from the previous step, you can browse the [service catalog](https://mysupport.netapp.com/myautosupport/dist/index.html#/apidocs/serviceList) to see all endpoints available via the REST API.

![](/img/Acceso-Rest-API-al-servicio-Active-IQ-003.png)

You can find example REST API calls for the NetApp Active IQ service in the following repository: [https://github.com/netappspain/Active-IQ-Rest-API](https://github.com/netappspain/Active-IQ-Rest-API)
