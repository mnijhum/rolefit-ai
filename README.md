# RoleFit

**Tailor your resume to the role.**

RoleFit is an AI-powered resume tailoring SaaS. Upload your resume, paste a job description, and get a polished, truthful, ATS-friendly resume draft you can edit in an A4 preview and export as PDF.

> Note: the repository folder is still named `resume-tailor-ai`; the product brand is RoleFit. The folder can be renamed manually later.

**Current project status:** Database, admin portal, resume upload, AI tailoring, PDF export, and **Google OAuth sign-in** are in place. Billing is not implemented yet.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS — `apps/web`
- **Backend:** FastAPI, Python — `apps/api`
- **Database:** PostgreSQL 16 (Docker)
- **Planned:** S3 storage, OpenAI API, Playwright PDF export

## Repository Structure

```
resume-tailor-ai/
  apps/
    web/        # Next.js frontend
    api/        # FastAPI backend
  docs/
  .cursor/
    rules/
  docker-compose.yml
```

## Local Setup

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker

### 1. PostgreSQL

```bash
docker compose up -d
```

Runs PostgreSQL 16 on `localhost:5433` (db: `resume_tailor`, user: `postgres`, password: `postgres`).

### 2. Backend (FastAPI)

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

API runs at http://localhost:8000. Health check: http://localhost:8000/health

In development, http://localhost:8000/api/debug/db-check verifies database connectivity.

#### S3 storage (required for resume upload)

Resume files are stored in S3-compatible storage. Set these in `apps/api/.env`
(see `.env.example`):

```bash
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=...
S3_REGION=...           # e.g. us-east-1 (for AWS S3)
S3_ENDPOINT_URL=...     # only for S3-compatible storage like MinIO or R2
MAX_UPLOAD_SIZE_MB=5
```

Without these, the upload endpoint returns 503.

#### Resume upload

Supported file types: `pdf`, `docx`, `txt` (max 5 MB by default).

```bash
curl -F "file=@/path/to/resume.pdf" http://localhost:8000/api/resumes/upload
```

The endpoint stores the file in S3, extracts the text, saves a row in
`resumes`, and returns the resume id, file URL, and a text preview. You can
also try it from Swagger UI at http://localhost:8000/docs.

#### AI tailoring (OpenAI)

Set in `apps/api/.env`:

```bash
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4.1-mini
```

To test from Swagger UI (http://localhost:8000/docs):

1. Upload a resume via `POST /api/resumes/upload` and copy the returned `id`.
2. Call `POST /api/tailor/generate` with that `resume_id`, an optional
   `title`/`company`, and the `job_description` text.
3. The response contains the gap analysis (`analysis_json`, including
   `match_score`) and the tailored draft (`resume_json`), saved as a
   `ResumeVersion` with status `draft`.
4. Use `GET /api/resume-versions` to list versions, and
   `GET`/`PATCH /api/resume-versions/{version_id}` to read or edit a draft.

**Truthfulness rule:** the AI must never invent companies, titles, dates,
degrees, certifications, projects, or experience. It only rewrites, reorders,
and rephrases content that exists in the uploaded resume. The free plan allows
3 tailorings per day (admin-adjustable per user).

#### PDF export (Playwright)

PDFs are rendered from `resume_json` with Chromium. One-time setup after
installing requirements:

```bash
cd apps/api && source .venv/bin/activate
playwright install chromium
```

**Private S3 storage:** PDFs are uploaded to a **private** S3-compatible
bucket. The database stores the permanent S3 object key (`pdf_s3_key`), not a
public URL. Whenever a user opens or downloads a PDF, the API generates a fresh
**presigned GET URL** (valid for 5 minutes). If a link expires, click Download
again to request a new one.

Endpoints:

- `POST /api/resume-versions/{version_id}/export-pdf` — generate PDF, upload to
  S3, save `pdf_s3_key`, return `{ "pdf_url": "<presigned>", "version_id": "...",
  "expires_in": 300 }`
- `GET /api/resume-versions/{version_id}/pdf-url` — fresh presigned download URL
  for an already-exported PDF

The free plan allows 3 PDF exports per day (admin-adjustable per user).

Troubleshooting:

- `PDF generation failed... playwright install chromium` — the Chromium
  browser is missing; run the install command above inside the venv.
- 503 errors mean S3 is not configured (the PDF is stored in your bucket).
- Access Denied on an old link — presigned URLs expire; use Download again.

### Database migrations (Alembic)

Run from `apps/api` with the virtualenv activated:

```bash
# Apply all pending migrations
alembic upgrade head

# Create a new migration after changing models
alembic revision --autogenerate -m "describe change"

# Roll back the most recent migration
alembic downgrade -1
```

The database URL comes from `DATABASE_URL` in `apps/api/.env` (see `.env.example`); Alembic reads it from the same app settings.

### 3. Frontend (Next.js)

```bash
cd apps/web
npm install
npm run dev
```

App runs at http://localhost:3000.

#### Google OAuth (NextAuth)

1. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   - Application type: **Web application**
   - **Authorized JavaScript origins:** `http://localhost:3000`
   - **Authorized redirect URIs** (add exactly — no trailing slash):
     ```
     http://localhost:3000/api/auth/callback/google
     ```
   - If you ever open the app via `127.0.0.1`, also add:
     ```
     http://127.0.0.1:3000/api/auth/callback/google
     ```
   - Save and wait ~1 minute for Google to propagate changes.
2. Copy `apps/web/.env.local.example` to `apps/web/.env.local` and set:

```bash
NEXTAUTH_URL=http://localhost:3000
AUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=          # openssl rand -base64 32
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
INTERNAL_API_URL=http://localhost:8000
INTERNAL_API_SECRET=      # same value as API_SECRET in apps/api/.env
# Optional legacy fallback; browser uses /api/backend/* instead.
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. In `apps/api/.env`, set the shared secret (must match `INTERNAL_API_SECRET`):

```bash
API_SECRET=your-shared-secret
FRONTEND_URL=http://localhost:3000
```

4. Sign in at http://localhost:3000/login with Google.

5. After login, the dashboard calls **`POST /api/user/sync`** (Next.js) which
   forwards your session to FastAPI **`POST /api/auth/sync-user`**. Your Google
   email is upserted into the `users` table before dashboard features load.

**If your user is not created after login:**

- Confirm the API is running (`uvicorn app.main:app --reload` in `apps/api`).
- Ensure `apps/api/.env` exists (copy from `.env.example`) and **`API_SECRET`**
  matches **`INTERNAL_API_SECRET`** in `apps/web/.env.local` exactly.
- Check the browser console for `[sync-user]` errors, or the Next.js terminal
  for `[api/user/sync]` / FastAPI `503` (missing server secret) or `401`/`403`
  (missing or mismatched `INTERNAL_API_SECRET` / `API_SECRET`).
- Test the backend directly:

```bash
curl -s -X POST http://localhost:8000/api/auth/sync-user \
  -H "Content-Type: application/json" \
  -H "x-internal-api-secret: YOUR_API_SECRET" \
  -d '{"email":"you@gmail.com","name":"You","provider":"google"}'
```

**Make yourself admin locally** (after signing in once):

Admin routes require `users.role = 'admin'`. Regular users are redirected to
`/dashboard` if they visit `/admin` directly.

Using Docker Postgres:

```bash
docker exec -it resume-tailor-postgres psql -U postgres -d resume_tailor
```

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Or connect with any Postgres client and run the same `UPDATE`.

Then open http://localhost:3000/admin — the **Admin** link appears in the
dashboard sidebar only for admin users.

## Secure API access

The browser **never** calls FastAPI directly and **never** sends `x-user-email`
or `INTERNAL_API_SECRET` from client code.

Flow:

1. Browser calls Next.js **`/api/backend/*`** (same origin, session cookie).
2. Next.js route handler reads the **NextAuth session** server-side.
3. Next.js forwards the request to FastAPI with:
   - `x-user-email` — verified email from Google OAuth session
   - `x-internal-api-secret` — shared server secret (required)
4. **`POST /api/user/sync`** remains a dedicated route for first-login user
   upsert (same secret, not exposed to the browser).

Server components (dashboard, admin overview) call FastAPI directly from the
Next.js server via `lib/server-api.ts` — still server-only, never from the
browser.

**Verify in DevTools → Network:** authenticated API calls should show
`/api/backend/api/...`, not `localhost:8000`. Request headers from the browser
should not include `x-user-email`.

**Production:** FastAPI should not be publicly reachable when using this pattern.
Restrict it to the Next.js server or a private network. See TODO comments in
`apps/api/app/main.py`.

## FastAPI internal protection

Protected FastAPI routes require **`x-internal-api-secret`**, matching
`API_SECRET` in `apps/api/.env`. The browser never sends this header — only
the Next.js server does when calling:

- **`/api/backend/*`** — BFF proxy (session → verified email + secret)
- **`/api/user/sync`** — first-login user upsert (secret only, user from body)
- **`lib/server-api.ts`** — server components (email + secret)

Direct calls to FastAPI without the secret are rejected:

| Case | Status |
|------|--------|
| No secret header | 401 `Internal API secret required` |
| Wrong secret | 403 `Invalid internal API secret` |

**Public routes:** `GET /health` only. `/docs` is available in development
(`APP_ENV=development`) only.

### Manual checks

These should **fail** (no secret):

```bash
curl -s http://localhost:8000/api/users/me \
  -H "x-user-email: test@example.com"
```

This should **fail** (wrong secret):

```bash
curl -s http://localhost:8000/api/users/me \
  -H "x-user-email: test@example.com" \
  -H "x-internal-api-secret: wrong"
```

The app should still work through the UI at http://localhost:3000/dashboard
when `INTERNAL_API_SECRET` and `API_SECRET` match.

Before production, add a **verified JWT** per user in addition to the internal
secret (see auth TODOs in `apps/api/app/services/auth_context.py`).

## Usage limits

**Default free plan:** 3 tailorings per day and 3 PDF exports per day.

Limits are tracked in the `usage_limits` table (one row per user per day).
Enforcement happens on:

- `POST /api/tailor/generate` — increments tailor count after success
- `POST /api/resume-versions/{id}/export-pdf` — increments PDF count after success

**User-facing usage:** `GET /api/usage/me` returns today's counts, effective
limits, and remaining allowance. The dashboard shows this in a usage card.

**Admin overrides:** From `/admin/users`, admins can set per-user daily/monthly
limit overrides. Empty/null clears the override and falls back to plan defaults.
Changes are recorded in `admin_audit_logs`.

**Admin platform stats:** `GET /api/admin/usage` and `GET /api/admin/audit-logs`.

**Make a user admin locally:**

```bash
docker exec -it resume-tailor-postgres psql -U postgres -d resume_tailor
```

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Pages

- `/` — landing page
- `/login` — Google sign-in
- `/dashboard` — dashboard
- `/dashboard/new` — new resume tailoring
- `/dashboard/resume/[versionId]` — resume editor
- `/admin` — admin overview (requires `role = admin`)
- `/admin/users` — user management
- `/admin/settings` — plan settings (preview)

## Production deployment (Docker)

Production target: **https://rolefit.mnijhum.com** on DigitalOcean with Docker,
Docker Compose, and Caddy in front of the web container.

### Local development (unchanged)

```bash
# PostgreSQL only
docker compose up -d

# Backend
cd apps/api && source .venv/bin/activate
uvicorn app.main:app --reload

# Frontend
cd apps/web && npm run dev
```

Local dev still uses `docker-compose.yml` (Postgres only). App processes run
on the host — not in production containers.

### Build Docker images

From the repository root:

```bash
docker build -t mnijhum/rolefit-web:latest ./apps/web
docker build -t mnijhum/rolefit-api:latest ./apps/api
```

The API image includes Playwright’s **headless Chromium shell** for PDF export
(~775MB). The Dockerfile uses a multi-stage build, minimal system libraries, and
`playwright install --only-shell chromium` instead of `--with-deps` (which
previously produced ~1.5GB images).

Push to Docker Hub:

```bash
docker push mnijhum/rolefit-web:latest
docker push mnijhum/rolefit-api:latest
```

### Production env files (no repo on server)

You do **not** need the full git repo on the server. Copy only the
**`deploy/`** folder — see **`deploy/README.md`** for the full walkthrough.

On the server, `/opt/rolefit/` needs one env file:

| File | Purpose |
|------|---------|
| `.env` | **Everything** — Postgres, NextAuth, Google, API secrets, S3, OpenAI |

Both **web** and **api** containers load the same `.env`. Template:
`deploy/.env.example`.

`DATABASE_URL` is built by Compose from `POSTGRES_PASSWORD` — do not set it in
`.env`.

**Shared secret:** `INTERNAL_API_SECRET` and `API_SECRET` must be **identical**.

Generate secrets:

```bash
openssl rand -hex 32   # API_SECRET / INTERNAL_API_SECRET / AUTH_SECRET
openssl rand -hex 24   # POSTGRES_PASSWORD
```

Copy templates from your laptop:

```bash
scp -r deploy/* YOUR_SERVER:/opt/rolefit/
# On server: rename *.example → real files and fill in values
```

### Prepare PostgreSQL host directory

PostgreSQL data is stored on the host at `/opt/rolefit/postgres-data` (bind
mount), not in a Docker named volume.

```bash
sudo mkdir -p /opt/rolefit/postgres-data
sudo chown -R 999:999 /opt/rolefit/postgres-data
```

The official `postgres:16` image runs as the `postgres` user (UID **999**).
Correct ownership lets the container write to the host directory.

**Do not delete** `/opt/rolefit/postgres-data` unless you intentionally want to
wipe the database.

### Run production stack

Create the app directory on the server and deploy:

```bash
sudo mkdir -p /opt/rolefit
cd /opt/rolefit

sudo mkdir -p /opt/rolefit/postgres-data
sudo chown -R 999:999 /opt/rolefit/postgres-data
```

Clone or copy **`deploy/`** into `/opt/rolefit`, configure env files, then:

```bash
cd /opt/rolefit
docker compose pull
docker compose up -d
```

Run migrations:

```bash
docker compose exec api alembic upgrade head
```

Check logs:

```bash
docker compose logs -f rolefit-postgres
docker compose logs -f api
docker compose logs -f web
```

**Networking:** **Caddy** exposes ports **80/443** and proxies to `web:3000` on
the Docker network. **web**, **api**, and **rolefit-postgres** are not published
to the host. See `deploy/Caddyfile.example` and `deploy/README.md`.

### Database backup and restore

Manual backup:

```bash
docker exec rolefit-postgres pg_dump -U postgres rolefit > rolefit_backup_$(date +%F_%H-%M).sql
```

Restore:

```bash
cat backup.sql | docker exec -i rolefit-postgres psql -U postgres -d rolefit
```

### Production safety notes

- **Do not expose PostgreSQL publicly** — no `5432:5432` port mapping on the
  host. Only **api** connects over the Docker network.
- Use a **strong** `POSTGRES_PASSWORD` and keep it out of git.
- Back up regularly: run `pg_dump` (above) and/or snapshot
  `/opt/rolefit/postgres-data` at the VM level.
- When the product grows, consider moving to **DigitalOcean Managed PostgreSQL**
  and pointing `DATABASE_URL` at the managed instance instead of the container.

### Test production images locally (optional)

```bash
export POSTGRES_PASSWORD=postgres
# Create .env.production, apps/api/.env.production, apps/web/.env.production first
# For local testing, use a different bind path or create /opt/rolefit/postgres-data with sudo
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml exec api alembic upgrade head
```

Open http://localhost:3000 after migrations complete.

### Production deployment checklist

Before going live:

- [ ] Set a strong `NEXTAUTH_SECRET` / `AUTH_SECRET`
- [ ] Set matching `INTERNAL_API_SECRET` and `API_SECRET`
- [ ] Set a strong `POSTGRES_PASSWORD` and matching `DATABASE_URL`
- [ ] Create `/opt/rolefit/postgres-data` with `chown 999:999`
- [ ] Add Google OAuth production redirect URI:
      `https://rolefit.mnijhum.com/api/auth/callback/google`
- [ ] Set S3 credentials (`S3_*` in api env)
- [ ] Set `OPENAI_API_KEY`
- [ ] Run `alembic upgrade head` in the api container
- [ ] Promote first admin user manually in Postgres (`rolefit` database)
- [ ] Confirm FastAPI is **not** publicly exposed (no host port for api)
- [ ] Confirm PostgreSQL is **not** publicly exposed
- [ ] Put Caddy (or another reverse proxy) in front of web with HTTPS
- [ ] FastAPI `/docs` and `/redoc` are disabled when `APP_ENV=production`
- [ ] Set up regular `pg_dump` backups

