# audiora-backend-api

Node.js + Express backend for Audiora/BamBook MVP.

## Features

- JWT auth with refresh sessions
- PDF upload and processing queue (BullMQ + Redis)
- Direct PDF extraction with OCR fallback hook
- TTS generation with provider abstraction
- Optional ambience mixing via FFmpeg
- Stripe subscription endpoints + webhook sync
- Free plan usage enforcement (3 books)

## Stack

- Node.js, Express, MongoDB, Mongoose
- BullMQ, Redis
- Stripe
- FFmpeg

## Local setup

1. Copy `.env.example` to `.env`.
2. Set required values (`MONGODB_URI`, `REDIS_URL`, JWT secrets).
3. Install dependencies:

```bash
npm install
```

4. Start API:

```bash
npm run dev
```

5. Start worker in a second terminal:

```bash
npm run worker
```

## Production notes

- PM2 ecosystem template: `deployment/ecosystem.config.example.js`
- Nginx template: `deployment/nginx.audiora.example.conf`
- Keep worker as separate PM2 app
- Ensure `ffmpeg` is installed and reachable in `PATH`

## API base path

Default: `/api/v1`

Main endpoints:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/books/upload`
- `GET /api/v1/books`
- `GET /api/v1/player/books/:bookId/stream-url`
- `POST /api/v1/subscription/checkout-session`
- `POST /api/v1/webhooks/stripe`
