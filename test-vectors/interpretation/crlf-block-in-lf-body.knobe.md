---
title: "CRLF Block In LF Body"
spec_version: "1.0"
---

# CRLF Block In LF Body

This file uses LF line endings, and its payload block is the last thing in it. The block quoted below is complete (BEGIN marker, data and END marker), and each of its lines ends in CR LF.

-----BEGIN KNOBE B64-----
eyJhdHRyaWJ1dGlvbiI6eyJzb3VyY2VzIjpbeyJhdXRob3IiOiJKb3NodWEgSG9yaSIsImNvbnRy
aWJ1dGlvbiI6IlRlc3QgdmVjdG9yIGF1dGhvciJ9XX0sImNvbnRlbnRfdHlwZSI6Im9yaWdpbmFs
IiwiY3JlYXRlZF9kYXRlIjoiMjAyNi0xMi0wNiIsImxpY2Vuc2UiOiJDQzAgMS4wIiwicGF5bG9h
ZF9oYXNoIjoiNTRiNDQ5ZTEzOGU3OWQ4YjBkZmU5NjIxODNhMDRlOTY2ODlhNDJkMWE3MGM3ZTY1
OTQ4ZDIxN2MzZGFiYzNhNyIsInByaXZhY3lfbGV2ZWwiOiJwdWJsaWMiLCJxdWFyYW50aW5lX3N0
YXR1cyI6InF1YXJhbnRpbmUiLCJzcGVjX3ZlcnNpb24iOiIxLjAiLCJzdW1tYXJ5IjoiQSBjb21w
bGV0ZSBwYXlsb2FkIGJsb2NrIHF1b3RlZCBpbiBDUkxGIGZvcm0gaW5zaWRlIGFub3RoZXIgZmls
ZSdzIGJvZHkuIFRoZXJlIGl0IGlzIGJvZHkgY29udGVudCwgbm90IHRoYXQgZmlsZSdzIHBheWxv
YWQgYmxvY2suIiwidGl0bGUiOiJRdW90ZWQgQmxvY2sifQ==
-----END KNOBE B64-----

Because this file has a BEGIN marker line ending in a bare LF, a marker line ending in CR LF is ordinary text. The quoted block is not a payload block, does not count toward the block count and raises no multi-block warning. The sealed body_hash covers it like any other body text.

Expected status: verified, body_verified: yes, conformance: valid.

-----BEGIN KNOBE B64-----
eyJhdHRyaWJ1dGlvbiI6eyJzb3VyY2VzIjpbeyJhdXRob3IiOiJKb3NodWEgSG9yaSIsImNvbnRy
aWJ1dGlvbiI6IlRlc3QgdmVjdG9yIGF1dGhvciJ9XX0sImJvZHlfaGFzaCI6ImU1ZGJjMzQyODY2
NzU5ZjM2NzBlOGQ1OGYzYTkxODk3NmM1NDAyZjllN2ZjN2I4OGQ3NmJjNzdjZWQ1NzUzYWIiLCJj
b250ZW50X3R5cGUiOiJvcmlnaW5hbCIsImNyZWF0ZWRfZGF0ZSI6IjIwMjYtMTItMDYiLCJsaWNl
bnNlIjoiQ0MwIDEuMCIsInBheWxvYWRfaGFzaCI6ImYxYjNhNjQwYTU1NjRlYzJhMWFhNTM3YzUz
NDdiODQxN2FmNWYyYjc2N2U3OGMxOGM1M2YwNjY0YWQ5ZjUxZmIiLCJwcml2YWN5X2xldmVsIjoi
cHVibGljIiwicXVhcmFudGluZV9zdGF0dXMiOiJxdWFyYW50aW5lIiwic3BlY192ZXJzaW9uIjoi
MS4wIiwic3VtbWFyeSI6IlBpbnMgdGhhdCBpbiBhIGZpbGUgd2hvc2UgQkVHSU4gbWFya2VyIGxp
bmUgZW5kcyBpbiBhIGJhcmUgTEYsIGEgY29tcGxldGUgcGF5bG9hZCBibG9jayB3cml0dGVuIHdp
dGggQ1JMRiBsaW5lIGVuZGluZ3MgaXMgb3JkaW5hcnkgYm9keSBjb250ZW50OiBub3QgYSBwYXls
b2FkIGJsb2NrLCBub3QgY291bnRlZCwgYW5kIG5vIG11bHRpLWJsb2NrIHdhcm5pbmcuIiwidGl0
bGUiOiJDUkxGIEJsb2NrIEluIExGIEJvZHkifQ==
-----END KNOBE B64-----
