# SilvaOrg – Employee Management System

Modern employee management app built with Next.js (App Router), TypeScript, Prisma, PostgreSQL (Supabase), Tailwind CSS, and JWT authentication.

- Dashboard with role-based access (ADMIN, STAFF)
- User CRUD (admin only), staff profile view
- Secure JWT login/signup
- Prisma ORM + Supabase Postgres
- Tailwind UI with animations
- Production-ready scripts and config

---

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Prisma 6 + PostgreSQL (Supabase)
- Tailwind CSS 3
- JWT (jsonwebtoken) + bcryptjs
- Optional: Supabase Realtime

---

## Project Structure

```
employee-dashboard/
├─ prisma/
│  ├─ schema.prisma
│  └─ migrations/
├─ src/
│  ├─ app/
│  │  ├─ api/
│  │  │  ├─ auth/
│  │  │  │  ├─ login/route.ts
│  │  │  │  └─ signup/route.ts
│  │  │  ├─ users/
│  │  │  │  ├─ [id]/route.ts      # PUT/DELETE (await params in Next.js 15+)
│  │  │  │  └─ route.ts           # GET (list users)
│  │  │  └─ employees/            # (optional, same pattern as users)
│  │  ├─ components/
│  │  │  └─ AuthButton.tsx
│  │  ├─ dashboard/page.tsx
│  │  ├─ login/page.tsx
│  │  ├─ signup/page.tsx
│  │  ├─ test/page.tsx            # Tailwind check
│  │  ├─ layout.tsx
│  │  └─ globals.css
│  ├─ lib/
│  │  └─ supabase/
│  │     └─ client.ts
│  └─ server/
│     └─ db/
│        └─ client.ts             # Prisma singleton
├─ .env                           # not committed
├─ .env.local                     # not committed
├─ .env.example                   # safe template
├─ tailwind.config.js
├─ postcss.config.mjs
├─ next.config.ts
└─ package.json
```

---

## Getting Started

1) Install dependencies
```bash
npm install
```

2) Environment variables
- Create `.env` (not committed) using `.env.example` as a template:
```
DATABASE_URL="postgresql://USER:PASS@HOST:5432/DBNAME?sslmode=require"
JWT_SECRET="your-strong-secret-min-32-chars"
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
```

3) Prisma setup
```bash
npx prisma generate
npx prisma db push
```

4) Run the app
```bash
npm run dev
```

Open http://localhost:3000

---

## Available Scripts

- dev: start Next.js in dev mode
- build: prisma generate + next build
- start: next start (production)
- postinstall: prisma generate

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "start": "next start",
    "postinstall": "prisma generate"
  }
}
```

---

## Features

- Authentication
  - Signup/Login with hashed passwords (bcrypt)
  - JWT token stored client-side
- Authorization
  - ADMIN: list users, edit name/role, delete users (cannot delete self)
  - STAFF: view own profile
- UI/UX
  - Tailwind CSS with Inter/Poppins fonts
  - Animated gradients and glassmorphism
- Data
  - Prisma schema for User and Employee
  - Supabase Postgres connection

---

## API Endpoints (App Router)

- POST /api/auth/signup
- POST /api/auth/login
- GET /api/users                  (requires Bearer token)
- PUT /api/users/[id]             (ADMIN)
- DELETE /api/users/[id]          (ADMIN, not self)

Authorization header:
```
Authorization: Bearer <JWT>
```

Note (Next.js 15+): In dynamic routes, params is a Promise:
```ts
export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  // ...
}
```

---

## Tailwind Setup Notes

- Use only `tailwind.config.js` (not `.ts`)
- Clear cache when Tailwind seems inactive:
```bash
# Windows PowerShell
Remove-Item -Recurse -Force .next
npm run dev
```

Minimal globals.css:
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;700&family=Poppins:wght@600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Git and Secrets

- `.env`, `.env.local` are ignored by `.gitignore`
- Commit `.env.example` only

If you accidentally added secrets:
```bash
git rm --cached .env .env.local
git commit -m "Remove env files from tracking"
git push
```
Rotate any leaked keys immediately.

---

## Deploy

Vercel (recommended):
- Add env vars in Project Settings → Environment Variables
- Build command uses `postinstall: prisma generate`
- Run `npm run build` locally to verify

---

## Troubleshooting

- Tailwind not applying
  - Keep only `tailwind.config.js`
  - Ensure `content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"]`
  - Clear `.next` and restart
- Prisma error “@prisma/client did not initialize yet”
  - `npx prisma generate`
  - If needed, delete `node_modules/.prisma` and reinstall
- params.id undefined in API
  - `const { id } = await context.params;`
- 401 Unauthorized
  - Include `Authorization: Bearer <token>` in requests

---

## License

MIT

---

## Acknowledgements

Next.js, Prisma, Supabase, Tailwind CSS communities.

---
