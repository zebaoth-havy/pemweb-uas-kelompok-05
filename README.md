# StockFlow - Sistem Manajemen Inventaris

## Milestone 2 - Integrasi REST API

StockFlow merupakan aplikasi pengelolaan inventaris
berbasis web menggunakan Express.js, EJS, MySQL,
dan Vanilla JavaScript.

## Modul Aplikasi

- Barang Keluar
- Barang Masuk
- Daftar Barang
- Supplier

## Teknologi

- Node.js
- Express.js
- MySQL
- EJS
- Fetch API
- Vanilla JavaScript

## Cara Menjalankan Aplikasi

1. Clone repository.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`.
4. Sesuaikan konfigurasi database MySQL.
5. Impor file SQL pada folder database jika belum tersedia.
6. Jalankan `npm run dev`.
7. Buka http://localhost:3000.

## Dokumentasi REST API

### Modul Barang Keluar

Penanggung jawab: Angelina ([42530016])

| Method | Endpoint | Fungsi | Status Code |
|---|---|---|---|
| GET | /api/barang-keluar?q=... | Daftar dan pencarian transaksi | 200, 500 |
| GET | /api/barang-keluar/:id | Detail transaksi | 200, 404, 500 |
| GET | /api/barang-keluar/barang | Daftar barang untuk dropdown | 200, 500 |
| POST | /api/barang-keluar | Tambah transaksi | 201, 400, 500 |
| PUT | /api/barang-keluar/:id | Edit transaksi | 200, 400, 404, 500 |
| DELETE | /api/barang-keluar/:id | Hapus transaksi | 200, 404, 500 |

#### Contoh Request POST dan PUT

```json
{
    "barang_id": 1,
    "tanggal": "2026-12-28",
    "jumlah": 2,
    "tujuan": "Kebutuhan kantor"
}
```

#### Contoh Response Sukses

```json
{
    "sukses": true,
    "pesan": "Data berhasil dimuat.",
    "total": 0,
    "data": []
}
```

#### Contoh Response Error

```json
{
    "sukses": false,
    "pesan": "Stok barang tidak mencukupi."
}
```

#### Implementasi Fitur

- REST API menggunakan Express.js.
- Prepared statement dan database transaction.
- Fetch API menggunakan async/await.
- CRUD dan pencarian tanpa reload.
- Custom modal tambah, edit, dan hapus.
- Validasi Regex secara real-time.
- Event Delegation.
- DocumentFragment, textContent, dan replaceChildren().
- Idle, Loading, Success, Empty, Error dan Retry.

#### Pengujian

- GET daftar transaksi dan pencarian.
- GET detail transaksi.
- Tambah, edit, dan hapus tanpa reload.
- Validasi input.
- Empty State.
- Error State dan Retry melalui mode Offline DevTools.