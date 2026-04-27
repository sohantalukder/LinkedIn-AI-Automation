# LinkedIn AI Automation

Backend-first MVP for AI-assisted LinkedIn content creation, approval, scheduling, and posting.

## Apps

- `backend`: TypeScript Express REST API with Prisma, Redis/BullMQ, pluggable AI providers (Gemini/OpenAI for text, Pollinations/Stable Diffusion/OpenAI for images), LinkedIn OAuth, and S3-compatible image storage.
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

### Free-first AI setup

Set these in `backend/.env` for no-credit-card-first development:

```bash
AI_TEXT_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key
AI_IMAGE_PROVIDER=pollinations
```

Optional local open-source image mode:

```bash
AI_IMAGE_PROVIDER=stable_diffusion
STABLE_DIFFUSION_API_URL=http://127.0.0.1:7860/sdapi/v1/txt2img
```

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
