# FlipPlay Frontend

Frontend FlipPlay (HTML, CSS, JavaScript murni). Folder ini ada di dalam project `flipplay-api` dan butuh backend yang sedang berjalan.

## Menjalankan

1. Jalankan backend: `php artisan serve` (di folder `flipplay-api`), alamat `http://127.0.0.1:8000`.
2. Di folder `frontend` ini, jalankan: `php -S 127.0.0.1:5500`
3. Buka `http://127.0.0.1:5500`.

## Konfigurasi

Base URL API ada di satu file: `js/config.js`.

```js
const APP_CONFIG = {
  API_BASE_URL: 'http://127.0.0.1:8000/api',
};
```

Alamat frontend (`http://127.0.0.1:5500`) harus terdaftar di `FRONTEND_URL` pada `.env` backend.

## Akun demo

| Role | Email | Password |
|---|---|---|
| user | budi@example.com | password |
| creator | creator@flipplay.test | creator123 |

Dokumentasi lengkap ada di `../README.md`.
