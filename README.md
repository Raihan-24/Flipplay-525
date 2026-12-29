# FlipPlay

FlipPlay adalah katalog anime, drama, manga, dan light novel. Pengguna dapat mendaftar, login, melihat katalog, dan menyimpan koleksi. Akun **creator** punya halaman **Creator Studio** untuk menambah, mengubah, dan menghapus konten, termasuk mengunggah gambar cover.

Project ini satu folder (`flipplay-api`) yang berisi dua bagian:

| Bagian | Isi |
|---|---|
| `flipplay-api/` (root) | Backend REST API (Laravel, MySQL, JWT) |
| `flipplay-api/frontend/` | Frontend (HTML, CSS, JavaScript murni) |

## Teknologi

Laravel, MySQL, JWT (`php-open-source-saver/jwt-auth`), JavaScript (fetch API), Laragon, Postman.

## Cara instalasi backend (folder `flipplay-api`)

1. Jalankan Laragon, klik **Start All** (MySQL harus menyala).
2. Buka terminal di folder `flipplay-api`, lalu jalankan:
   ```
   composer install
   copy .env.example .env
   php artisan key:generate
   php artisan jwt:secret
   ```
3. Buka `.env`, isi `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` sesuai MySQL Anda. Buat database kosong dengan nama yang sama (misalnya lewat HeidiSQL).
4. Siapkan tabel, data awal, dan tautan folder upload:
   ```
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```
5. Pastikan `FRONTEND_URL` di `.env` sama dengan alamat frontend (default `http://127.0.0.1:5500`). Nilai ini dipakai `config/cors.php`.

## Cara menjalankan

**Backend** (terminal 1, di folder `flipplay-api`):
```
php artisan serve
```
Berjalan di `http://127.0.0.1:8000`.

**Frontend** (terminal 2, masuk ke folder `frontend` di dalam `flipplay-api`):
```
cd frontend
php -S 127.0.0.1:5500
```
Buka `http://127.0.0.1:5500` di browser. Jangan membuka file HTML dengan klik dua kali (alamat `file://` tidak diizinkan CORS).

Base URL API diatur di satu tempat: `frontend/js/config.js` (`API_BASE_URL`). Ubah di sana jika backend pindah alamat.

## Akun demo

| Role | Email | Password |
|---|---|---|
| user | budi@example.com | password |
| creator | creator@flipplay.test | creator123 |

Akun user baru juga bisa dibuat lewat halaman **Daftar** (role otomatis `user`). Akun creator hanya dibuat lewat seeder.

## Daftar fitur dan cara penggunaan

| Fitur | Cara menggunakan |
|---|---|
| Katalog media | Buka beranda. Cari lewat kolom pencarian, filter jenis (anime, drama, manga, light novel), dan pindah halaman dengan tombol Sebelumnya/Berikutnya. Tidak perlu login. |
| Register | Menu **Daftar**, isi nama, email, dan password (minimal 8 karakter). Role otomatis `user`. |
| Login dan logout | Menu **Masuk**, isi email dan password. Token JWT disimpan di browser. Tombol **Keluar** menghapus sesi dan memasukkan token ke blacklist. |
| Koleksi pribadi | Setelah login, klik **Simpan** pada kartu media. Media yang sudah ada di koleksi ditolak (409). |
| Creator Studio | Login sebagai creator, buka menu **Creator Studio**. Tambah, ubah, hapus konten, dan unggah cover (jpg, jpeg, png, webp, maksimal 2 MB). User biasa tidak bisa membukanya (403). |
| Sesi berakhir | Jika token kedaluwarsa, pengguna diarahkan ke halaman login dengan pesan. |

## Struktur folder

```
flipplay-api/
  app/Http/Controllers/      AuthController, MediaController, UserController
  app/Http/Middleware/       CheckRole (role:creator)
  app/Http/Requests/         validasi (Register, Login, StoreMedia, AddToCollection)
  app/Http/Resources/        format JSON (MediaResource, UserResource)
  config/cors.php            origin frontend yang diizinkan
  database/seeders/          data awal dan akun creator
  routes/api.php             daftar endpoint
  docs/API.md                dokumentasi endpoint
  postman/                   Postman Collection + file uji upload

frontend/
  index.html                 beranda (katalog)
  login.html, register.html  autentikasi
  studio.html                Creator Studio (khusus creator)
  style.css
  js/config.js               base URL API (satu tempat)
  js/api.js                  apiFetch, sesi (token, role), navigasi, helper
  js/home.js, login.js, register.js, studio.js
```

## Dokumentasi API dan pengujian

- Daftar endpoint (method, endpoint, Auth, role, deskripsi): [docs/API.md](docs/API.md)
- Postman: import `postman/FlipPlay-API.postman_collection.json`, lalu jalankan folder 1 sampai 5 berurutan. Untuk request upload, pilih file dari `postman/test-files`.

## Catatan keamanan

`.env` berisi rahasia (`DB_PASSWORD`, `JWT_SECRET`, `APP_KEY`) dan tidak boleh di-commit. Gunakan `.env.example` sebagai panduan. Sebelum deploy: `APP_ENV=production`, `APP_DEBUG=false`, buat `APP_KEY` dan `JWT_SECRET` baru, jalankan `php artisan migrate --force`, dan isi `FRONTEND_URL` dengan alamat frontend produksi.
