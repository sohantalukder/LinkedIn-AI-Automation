# LinkedIn AI Automation

Backend-first MVP for AI-assisted LinkedIn content creation, approval, scheduling, and posting.

## Apps

- `backend`: TypeScript Express REST API with Prisma, Redis/BullMQ, OpenAI, LinkedIn OAuth, and S3-compatible image storage.
- `frontend`: Next.js App Router dashboard with shadcn-style components, auth, generation, approval, scheduling, history, and settings.
- `docs`: setup notes and operational checklists.

## Backend Quick Start

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The API mounts routes under `/api/v1`.

Run the worker and scheduler in separate terminals when testing scheduled publishing:

```bash
npm run worker
npm run scheduler
```

## Frontend Quick Start

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

## First Smoke Flow

1. Sign up and log in.
2. Connect LinkedIn through OAuth.
3. Generate a full draft.
4. Approve the draft.
5. Publish now or schedule it.
