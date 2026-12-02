---
"veyra": patch
---

Align the nginx upstream and the Compose server healthcheck with the application's fixed listen port 3000, so the private API behind `/api/` and its container health probe reach the NestJS server.
