---
title: "CRLF Whole File"
spec_version: "1.0"
---

# CRLF Whole File

Every line of this file ends in CR LF, as a Windows checkout with `core.autocrlf` or an editor set to CRLF saves it. No line is the BEGIN marker followed by a bare LF, so a verifier recognizes the BEGIN marker line ending in CR LF and locates the body from it.

The body hash normalizes line endings (spec §6, step 2), so the body sealed with LF line endings still matches. Expected status: verified, body_verified: yes, conformance: valid.

-----BEGIN KNOBE B64-----
eyJhdHRyaWJ1dGlvbiI6eyJzb3VyY2VzIjpbeyJhdXRob3IiOiJKb3NodWEgSG9yaSIsImNvbnRy
aWJ1dGlvbiI6IlRlc3QgdmVjdG9yIGF1dGhvciJ9XX0sImJvZHlfaGFzaCI6IjY3NmZkNmVmZjlh
ODZiNzQyZjQ0NTA2MmMxMDg5NTZjOTI4YWI2NjgzNTBkNGRiYWRiZTIxNzI4ZTgyNDVmZjYiLCJj
b250ZW50X3R5cGUiOiJvcmlnaW5hbCIsImNyZWF0ZWRfZGF0ZSI6IjIwMjYtMTItMDYiLCJsaWNl
bnNlIjoiQ0MwIDEuMCIsInBheWxvYWRfaGFzaCI6ImFlNjBmYTNiYmU1NGMxYzRmODBmZmIwNDI4
NWQ0MmYxN2YwYWY3ZmNmNTZjMDg3ZGJiMDNiZWExOTFkZjA4NjciLCJwcml2YWN5X2xldmVsIjoi
cHVibGljIiwicXVhcmFudGluZV9zdGF0dXMiOiJxdWFyYW50aW5lIiwic3BlY192ZXJzaW9uIjoi
MS4wIiwic3VtbWFyeSI6IlBpbnMgdGhhdCBhIGZpbGUgc2F2ZWQgd2l0aCBDUkxGIGxpbmUgZW5k
aW5ncyB0aHJvdWdob3V0IHZlcmlmaWVzOiB3aGVuIG5vIEJFR0lOIG1hcmtlciBsaW5lIGVuZHMg
aW4gYSBiYXJlIExGLCBhIEJFR0lOIG1hcmtlciBsaW5lIGVuZGluZyBpbiBDUkxGIGlzIHJlY29n
bml6ZWQgYW5kIHRoZSBib2R5IGlzIGxvY2F0ZWQgZnJvbSBpdC4iLCJ0aXRsZSI6IkNSTEYgV2hv
bGUgRmlsZSJ9
-----END KNOBE B64-----
