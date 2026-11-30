# MIKON Company Profile

Company profile website for **CV. Srity Mitra Konstruksi** built with Next.js 16 and MySQL/MariaDB.

## Features

- Public company profile: about, vision & mission, products, project experience, photo gallery, contact form.
- Admin portal at `/admin` with login, dashboard, editable company profile, product/project/gallery CRUD, contact inbox, and password change.
- All public content lives in MySQL. Admin changes revalidate the cached public page immediately.
- Image upload endpoint stores files under `public/uploads/YYYY-MM/` (max 5 MB, JPG/PNG/WEBP).

## Local development

```bash
npm install
cp .env.example .env.local   # then fill DB credentials and secrets
npm run db:seed              # creates schema + initial content + admin user
npm run dev
```

Default admin (from seeder): `admin@mikon.co.id` / `admin123`.
Change it immediately in `/admin/account` and set `ADMIN_SESSION_SECRET` before going live.

## Database

`src/lib/schema.sql` contains the MySQL schema. `npm run db:seed` is idempotent: it creates missing
tables and fills empty tables with content from the 2026 company profile PDF. It will not overwrite
existing company data or admin passwords.

## Deployment (cPanel / Hostinger / Jagoan Hosting)

1. Create a MySQL database and user in hosting panel; import `src/lib/schema.sql` (or run seeder locally against the remote DB).
2. Set environment variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. `npm run build` locally, then upload the project (excluding `node_modules`, `.next/cache`) and run `npm install --omit=dev && npm run build` on the hosting Node.js setup.
4. Start with `npm run start` using the hosting panel's Node.js app manager (or a process manager such as PM2 on VPS). Point the domain to the assigned port via the panel.
5. Uploaded images persist in `public/uploads/`. On platforms with ephemeral storage, use object storage instead.
