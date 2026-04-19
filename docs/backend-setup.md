# Backend Setup

## Required Services

- PostgreSQL for Prisma models.
- Redis for BullMQ scheduling and workers.
- S3-compatible object storage for generated images.
- OpenAI API key for content and image generation.
- LinkedIn developer app with OAuth redirect configured.

## Environment

Copy `backend/.env.example` to `backend/.env` and fill each value. `ENCRYPTION_KEY` must be a 64-character hex string for AES-256-GCM.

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
