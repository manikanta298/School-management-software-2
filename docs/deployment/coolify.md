# Coolify deployment (Docker Compose)

Deploy this repository as **one Docker Compose resource**, not as three unrelated application resources. The root Compose file builds the frontend and backend with their correct build contexts and keeps PostgreSQL on the private Compose network.

## Coolify resource settings

- Repository: `manikanta298/School-management-software-2`
- Branch: `main` (after merging the Coolify deployment PR)
- Base Directory: `/` (repository root)
- Compose file: `docker-compose.yml`
- Do not configure a separate Dockerfile for the frontend or backend.
- In the Compose service domain settings, assign the public HTTPS domain to service `frontend`, container port `80`.
- Do not publish PostgreSQL port `5432`.
- Backend is private on the Compose network at `backend:4000`; it does not need a public domain for the frontend to call it.

The frontend Nginx configuration serves the Vite build and proxies `/api/*` to `http://backend:4000`. The browser therefore calls the same-origin `/api` path; do not put a Compose-only hostname such as `backend` in a browser-side Vite variable.

## Required environment variables

Set these on the Compose resource in Coolify (not in a committed file):

- `POSTGRES_PASSWORD`: strong URL-safe password. Avoid URL-reserved characters because it is embedded in `DATABASE_URL`.
- `JWT_SECRET`: random secret with at least 48 characters.
- `FRONTEND_ORIGIN`: exact public frontend origin, including scheme, e.g. `https://school.example.com` (no trailing slash).
- `ADMIN_EMAIL`: initial administrator email.
- `ADMIN_PASSWORD`: unique strong initial administrator password (12+ characters; maximum 72 UTF-8 bytes).
- `ADMIN_NAME`: optional; defaults to `School Administrator`.

Do not commit real secrets or upload a real `.env` file to GitHub. The backend runs migrations during startup and creates the initial administrator only when configured; existing administrator credentials are not overwritten.

## Ports and routing

| Service | Internal port | Public exposure |
|---|---:|---|
| frontend | 80 | Yes, through the Coolify domain/proxy |
| backend | 4000 | No; private Compose network only |
| postgres | 5432 | No; private Compose network only |

The backend health check uses `GET /api/health`. Frontend startup waits for the backend health check, and the backend waits for PostgreSQL to become healthy.

## Deployment checks

1. Deploy the Compose resource and confirm all three services are running/healthy.
2. Open the frontend HTTPS domain. A client-side route refresh should return the SPA entry point rather than an Nginx 404.
3. Open `https://YOUR_FRONTEND_DOMAIN/api/health`; expect JSON containing `{"status":"ok"}`.
4. Sign in using the configured initial admin account.
5. If the health URL returns 502, inspect backend logs and verify its database connection/migrations. If the frontend itself returns 404/400, inspect the Coolify domain's selected service and exposed port.
6. Keep the `school_pgdata` volume. Do not use `docker compose down -v` or delete the Coolify volume when redeploying.

## Important

Do not deploy `frontend/Dockerfile` as a standalone root-context service. Its build context must be `frontend/` (as set in the root Compose file), otherwise `COPY nginx.conf` cannot find `frontend/nginx.conf`. The recommended setup above avoids this mismatch by deploying the root Compose file as one resource.
