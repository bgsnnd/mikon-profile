# MIKON — Company Profile

Website company profile **CV. Srity Mitra Konstruksi (MIKON)** dengan portal admin di `/admin`.

## Stack

- Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- MySQL / MariaDB via `mysql2` (tanpa ORM)
- Autentikasi admin: bcryptjs + cookie session HMAC (`httpOnly`)
- Upload gambar: `/api/upload` → `public/uploads/YYYY-MM/`

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local
# isi .env.local sesuai database lokal
npm run db:seed       # sekali saja: buat tabel + data awal + admin
npm run dev           # http://localhost:3000
```

Build produksi:

```bash
npm run build
npm run start
```

## Environment variables

| Variable | Contoh | Catatan |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | Di shared hosting biasanya `localhost` |
| `DB_PORT` | `3306` | |
| `DB_USER` | `root` | User database hosting (sering ada prefix akun) |
| `DB_PASSWORD` | `1234` | Password database |
| `DB_NAME` | `mikon_profile` | Nama database hosting |
| `ADMIN_SESSION_SECRET` | random ≥32 karakter | Wajib diganti di produksi |
| `ADMIN_EMAIL` | `admin@mikon.co.id` | Dipakai seeder |
| `ADMIN_PASSWORD` | `admin123` | Dipakai seeder; ganti setelah login di `/admin/account` |

`.env.local` **tidak** ikut ke Git / ZIP. Isi lewat panel hosting (Hostinger: *Website → Advanced → Environment Variables*; cPanel: *Node.js Selector → Environment Variables*).

## Deploy ke Hostinger / cPanel (Node.js)

1. Buat database MySQL + user, lalu berikan *All Privileges*.
2. Upload source (ZIP atau Git), lalu isi environment variables di panel.
3. Di menu Node.js:
   - **Node version**: 20.x / 22.x
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Start command**: `npm run start`
   - **Application root**: folder hasil extract
4. Akses SSH ke folder aplikasi, jalankan **sekali**:

```bash
npm run db:seed
```

> `npm run db:seed` akan membuat tabel dan mengisi data awal. Jangan dijalankan ulang setelah ada data produksi.

## Akun admin

- URL: `/admin/login`
- Email: nilai `ADMIN_EMAIL` (default: `admin@mikon.co.id`)
- Password: nilai `ADMIN_PASSWORD` yang kamu isi sebelum menjalankan seeder

Jangan pernah memakai password default/umum. Segera ganti via `/admin/account` setelah login pertama, lalu hapus `ADMIN_PASSWORD` dari environment production bila sudah tidak dipakai seeder.

## Wilayah kerja (peta operasional)

Titik kota pada peta disimpan di tabel `work_areas` dan bisa dikelola di **`/admin/work-areas`** (tambah, edit, hapus, aktif/nonaktif). Kolom `lat`/`lng` dikonversi otomatis ke posisi SVG; bentuk dasar peta tetap berupa aset statis `src/lib/indonesia-map.json`.

Tabel `work_areas` dibuat otomatis beserta 12 kota awal saat halaman pertama kali diakses. Pastikan user database memiliki hak `CREATE TABLE`. Jika tidak, jalankan DDL di `src/lib/schema.sql` manual melalui phpMyAdmin.

## Kategori

Daftar kategori produk dan galeri disimpan di tabel `categories` dan dikelola di **`/admin/categories`**. Form produk/galeri memakai dropdown dari master ini, dan filter di halaman publik mengikuti urutan serta status aktifnya. Tabel dibuat otomatis beserta kategori awal saat pertama kali diakses. Kategori yang masih dipakai tidak bisa dihapus; mengganti nama kategori otomatis memperbarui item terkait.

## Catatan keamanan

- `ADMIN_SESSION_SECRET` wajib diisi dengan nilai acak minimal 32 karakter; tidak ada fallback. Menggantinya akan menginvalidasi semua sesi aktif.
- Sesi berlaku 1 hari, dan sandi akun menjadi bagian dari tanda tangan sesi: mengganti password otomatis membatalkan sesi lama.
- Seeder menolak jalan tanpa `ADMIN_PASSWORD`; tidak ada password default.
- Upload hanya menerima gambar dengan tanda tangan magic-byte yang sesuai, maksimal 5 MB, dan dilindungi auth + Origin check.
- Login, kontak, dan upload punya pembatasan laju sederhana berbasis IP (in-memory, best-effort pada shared hosting).
- Header keamanan (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS di produksi) ditambahkan lewat `next.config.mjs`.
- Jangan pernah meng-commit atau membagikan `.env` / `.env.local` / ZIP deployment yang berisi kredensial.

## Struktur penting

```
src/app/page.tsx              Halaman publik (home)
src/app/admin/(panel)/        Halaman admin terlindungi
src/app/actions.ts            Server actions (auth + CRUD)
src/app/api/upload/route.ts   Endpoint upload gambar
src/lib/db.ts                 Koneksi pool MySQL
src/lib/schema.sql            Schema database
scripts/seed.ts               Seeder data awal
scripts/build-map.mjs         Generator path SVG peta Indonesia
public/uploads/               Foto dokumentasi & hasil upload admin
```

## Catatan

- `npm audit` saat ini bersih (0 vulnerabilities). Jalankan ulang setelah menambah dependency.
- `next-env.d.ts` bisa berubah otomatis antara path `.next/types/...` (build) dan `.next/dev/types/...` (dev). Normal; tidak perlu di-commit ulang.
