# Dokumentasi Endpoint API FlipPlay

Base URL: `http://127.0.0.1:8000/api`

Semua request mengirim header `Accept: application/json`. Endpoint dengan Auth "Ya" memerlukan header `Authorization: Bearer <token>` (token didapat dari `POST /api/auth/login`).

Role:
- **-** : tidak perlu login
- **user / creator** : semua pengguna yang sudah login
- **creator** : hanya akun dengan role `creator` (akun user mendapat 403)

## Auth

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/api/auth/register` | Tidak | - | Mendaftarkan akun baru (role otomatis `user`) |
| POST | `/api/auth/login` | Tidak | - | Login, mengembalikan `token` JWT dan data `user` (termasuk `role`) |
| GET | `/api/auth/me` | Ya (Bearer) | user / creator | Menampilkan profil pengguna pemilik token |
| POST | `/api/auth/logout` | Ya (Bearer) | user / creator | Mengakhiri sesi, token dimasukkan ke blacklist |

## Media (publik)

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/api/media` | Tidak | - | Daftar media (10 per halaman). Filter: `?search=judul`, `?type=anime`, `?page=2` |
| GET | `/api/media/{id}` | Tidak | - | Detail satu media. 404 jika tidak ada |

## Pengguna dan koleksi

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/api/users` | Ya (Bearer) | user / creator | Daftar pengguna |
| GET | `/api/users/{id}` | Ya (Bearer) | user / creator | Detail pengguna beserta koleksinya |
| GET | `/api/users/{id}/collection` | Ya (Bearer) | user / creator | Koleksi media milik pengguna |
| POST | `/api/users/{id}/collection` | Ya (Bearer) | user / creator (pemilik) | Menambah media ke koleksi. Body: `media_id`. 409 jika sudah ada, 403 jika bukan koleksi sendiri |
| DELETE | `/api/users/{id}/collection/{mediaId}` | Ya (Bearer) | user / creator (pemilik) | Menghapus media dari koleksi |

## Creator Studio

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/api/creator/media` | Ya (Bearer) | creator | Daftar media untuk dikelola (10 per halaman) |
| GET | `/api/creator/media/{id}` | Ya (Bearer) | creator | Detail satu media |
| POST | `/api/creator/media` | Ya (Bearer) | creator | Menambah media. `multipart/form-data`: `title`, `type`, `genre`, `year`, `total_units`, `score` (opsional), `thumbnail` (opsional, jpg/jpeg/png/webp, maks 2 MB). Berhasil: 201 |
| POST | `/api/creator/media/{id}` + field `_method=PATCH` | Ya (Bearer) | creator | Mengubah media dan/atau mengganti file thumbnail (method spoofing, karena PHP tidak membaca multipart pada PATCH) |
| PATCH | `/api/creator/media/{id}` | Ya (Bearer) | creator | Mengubah data teks (JSON) tanpa file |
| DELETE | `/api/creator/media/{id}` | Ya (Bearer) | creator | Menghapus media beserta file thumbnail |

## Kode status

| Kode | Arti |
|---|---|
| 200 / 201 | Berhasil / berhasil dibuat |
| 401 | Token tidak ada, tidak valid, kedaluwarsa, atau sudah logout |
| 403 | Token valid tetapi role tidak berhak (atau bukan pemilik koleksi) |
| 404 | Data tidak ditemukan |
| 409 | Konflik, misalnya media sudah ada di koleksi |
| 422 | Validasi gagal. Body berisi `errors` per field |
