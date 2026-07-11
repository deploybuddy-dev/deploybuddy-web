# 🚀 DeployBuddy Web

Frontend application for DeployBuddy.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- AI SDK
- Auth.js

## Development

```bash
pnpm install
pnpm dev
```

## Backend Integration

Frontend ini memakai Next.js sebagai BFF/proxy ke DeployBuddy backend:

- Auth: `/api/auth/*` login/register lewat backend Go.
- Chat: `/api/chat`, `/api/messages`, `/api/history` diproxy ke backend chat + Intelligence.
- Deploy: `/api/deploy`, `/api/deploy/blueprint`, `/api/deploy/shape` diproxy ke backend deploy routes.

Minimal `.env.local`:

```env
AUTH_SECRET=deploybuddy-local-secret
DEPLOYBUDDY_BACKEND_URL=http://localhost:6767
NEXT_PUBLIC_DEPLOYBUDDY_BACKEND_URL=http://localhost:6767
```

Jalankan service lokal dalam urutan ini:

```bash
# 1. backend Go
cd ../backend
go run ./src

# 2. deployer Go, jika ingin test deploy flow sampai deployer
cd ../deployer
go run ./src

# 3. frontend
cd ../deploybuddy-web
pnpm dev
```

Catatan: API key provider untuk deploy dikirim sekali pakai lewat form/API
`apiKeys` dan belum disimpan di database.
