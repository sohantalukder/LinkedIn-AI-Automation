# Backend Setup

## Required Services

- PostgreSQL for Prisma models.
- Redis for BullMQ scheduling and workers.
- S3-compatible object storage for generated images.
- AI provider keys/services:
  - Text: Gemini (recommended free-tier) or OpenAI.
  - Images: Pollinations (free public API), local Stable Diffusion API, OpenAI, or none (skip image generation).
- LinkedIn developer app with OAuth redirect configured.

## Environment

Copy `backend/.env.example` to `backend/.env` and fill each value. `ENCRYPTION_KEY` must be a 64-character hex string for AES-256-GCM.

For AWS S3, set:
- `S3_ENDPOINT` to the service endpoint (for example `https://s3.eu-north-1.amazonaws.com`, not bucket-prefixed)
- `S3_BUCKET` to your bucket name
- `S3_PUBLIC_BASE_URL` to your public bucket base URL

For BullMQ reliability, Redis should use `maxmemory-policy=noeviction`. Managed Redis providers often block `CONFIG` commands, so keep `REDIS_ENFORCE_NOEVICTION=false` locally and set the policy in the provider dashboard when available.

## Validation Commands

```bash
npm run typecheck
npm run lint
npm test
```

## Background Processes

Run these as separate long-lived processes in production or local testing:

```bash
npm run worker
npm run scheduler
```
