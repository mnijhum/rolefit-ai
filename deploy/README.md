# RoleFit production server files (no full repo required)

Copy only this `deploy/` folder to your server, e.g. `/opt/rolefit/`.

## Server layout

```
/opt/rolefit/
  docker-compose.yml
  Caddyfile
  .env                  ← all secrets (web + api + postgres)
  caddy_data/           ← TLS certs (persist)
  caddy_config/
  postgres-data/        ← database bind mount (chown 999:999)
```

Both **web** and **api** containers load the same `.env` file.

## 1. Create directories

```bash
sudo mkdir -p /opt/rolefit/postgres-data
sudo chown -R 999:999 /opt/rolefit/postgres-data
```

## 2. Copy deploy files

```bash
scp deploy/docker-compose.yml YOUR_SERVER:/opt/rolefit/docker-compose.yml
scp deploy/.env.example YOUR_SERVER:/opt/rolefit/.env.example
scp deploy/Caddyfile.example YOUR_SERVER:/opt/rolefit/Caddyfile
```

On the server:

```bash
cd /opt/rolefit
mkdir -p caddy_data caddy_config
cp .env.example .env
chmod 600 .env
sudo chown -R 999:999 postgres-data
nano .env   # fill in all values
```

## 3. Fill in `.env` (one file for everything)

Copy from `.env.example` and set every value. Critical fields:

```env
POSTGRES_PASSWORD=...

NEXTAUTH_URL=https://rolefit.mnijhum.com
AUTH_URL=https://rolefit.mnijhum.com
NEXTAUTH_SECRET=...
AUTH_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXT_PUBLIC_APP_URL=https://rolefit.mnijhum.com

INTERNAL_API_URL=http://api:8000
INTERNAL_API_SECRET=...    # same as API_SECRET

APP_ENV=production
FRONTEND_URL=https://rolefit.mnijhum.com
API_SECRET=...             # same as INTERNAL_API_SECRET

OPENAI_API_KEY=...
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=...
S3_ENDPOINT_URL=...
```

**Must match:** `INTERNAL_API_SECRET` = `API_SECRET`

**Do not set** `DATABASE_URL` — Compose builds it from `POSTGRES_PASSWORD`.

Generate secrets:

```bash
openssl rand -hex 32   # API_SECRET / INTERNAL_API_SECRET / AUTH_SECRET
openssl rand -hex 24   # POSTGRES_PASSWORD
```

## 4. Google OAuth (production)

- **Authorized JavaScript origins:** `https://rolefit.mnijhum.com`
- **Redirect URI:** `https://rolefit.mnijhum.com/api/auth/callback/google`

## 5. Caddy

`/opt/rolefit/Caddyfile`:

```caddy
rolefit.mnijhum.com {
	encode gzip
	reverse_proxy web:3000
}
```

## 6. Start stack

```bash
cd /opt/rolefit
docker compose pull
docker compose up -d
docker compose exec api alembic upgrade head
```

**After editing `.env`**, always recreate containers:

```bash
docker compose up -d
```

## 7. Make yourself admin

```bash
docker exec -it rolefit-postgres psql -U postgres -d rolefit
```

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@gmail.com';
```

## Logs

```bash
docker compose logs -f api
docker compose logs -f web
docker compose logs -f caddy
```

## Troubleshooting: "Could not sync your account"

```bash
cd /opt/rolefit

docker compose logs api --tail 100
docker compose exec api alembic upgrade head
grep -E 'API_SECRET|INTERNAL_API_SECRET|INTERNAL_API_URL' .env
docker compose exec web wget -qO- http://api:8000/health
docker compose up -d   # after .env changes
```

| Check | Expected |
|-------|----------|
| `INTERNAL_API_URL` | `http://api:8000` |
| `API_SECRET` = `INTERNAL_API_SECRET` | identical |
| Migrations | `alembic upgrade head` done |
| `.env` loaded | `docker compose up -d` after edits |
