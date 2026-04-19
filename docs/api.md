# REST API

Base URL: `/api/v1`

Every success response uses `{ "success": true, "data": ... }`.
Every error response uses `{ "success": false, "error": { "message": "...", "code": "..." } }`.

## Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

## LinkedIn

- `GET /linkedin/connect`
- `GET /linkedin/callback`
- `GET /linkedin/status`
- `DELETE /linkedin/disconnect`

## Generation

- `POST /generation/content`
- `POST /generation/image`
- `POST /generation/full`

## Drafts

- `POST /drafts`
- `GET /drafts`
- `GET /drafts/:id`
- `PATCH /drafts/:id`
- `DELETE /drafts/:id`
- `POST /drafts/:id/approve`
- `POST /drafts/:id/reject`
- `POST /drafts/:id/regenerate-content`
- `POST /drafts/:id/regenerate-image`

## Publish

- `POST /publish/:id/now`
- `POST /publish/:id/schedule`
- `POST /publish/:id/retry`
- `GET /publish/history`

