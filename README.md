# StockFlow — Inventory Management System

## Pemrograman Web UAS — Kelompok 05

StockFlow merupakan aplikasi pengelolaan inventaris berbasis web yang dikembangkan menggunakan Node.js, Express.js, EJS, MySQL, CSS, dan Vanilla JavaScript ES6+ dengan arsitektur MVC (Model-View-Controller).

## Pembagian Tugas Anggota

| Anggota | Nama | NIM | Modul |
|---|---|---|---|
| A | Angelina Sastra Guna | [NIM kamu] | Barang Keluar |
| B | Sharon Rebecca Wijaya | 42530060 | Barang Masuk |
| R | Rachel Sydney Tauran | 42530063 | Data Barang |
| Z | Zebaoth Havy | 42530016 | Supplier |

## Teknologi yang Digunakan

- HTML5 dan EJS
- CSS3
- Vanilla JavaScript ES6+ (tanpa jQuery)
- Node.js
- Express.js
- MySQL
- Git dan GitHub

## Milestone 1 — Frontend Interactivity

Pengembangan fungsi interaktif menggunakan manipulasi DOM, event listeners, validasi formulir berbasis Regular Expression (Regex), dan visual feedback.

### Anggota A — Modul Barang Keluar

Branch: `feature/frontend-barang-keluar-a`

#### Fitur yang Dikembangkan

1. Live Search
   - Pencarian transaksi berdasarkan nama barang, tanggal, dan tujuan.
   - Komponen tabel dan jumlah hasil pencarian berubah secara dinamis.

2. Custom Modal Confirmation
   - Modal konfirmasi sebelum menghapus transaksi.
   - Menggantikan dialog konfirmasi bawaan browser.
   - Mendukung pembatalan melalui tombol Batal, Escape, dan klik di luar modal.

3. Real-Time Form Validation
   - Validasi formulir menggunakan Regex.
   - Validasi nama barang, tanggal, jumlah, dan tujuan pengeluaran.
   - Mencegah pengiriman formulir tidak valid menggunakan `preventDefault()`.

4. Visual Feedback
   - Indikator hijau untuk input valid.
   - Indikator merah dan pesan kesalahan untuk input tidak valid.
   - Perubahan class CSS secara dinamis.

5. Toast Notification
   - Notifikasi keberhasilan tambah, edit, dan hapus transaksi.
   - Notifikasi kesalahan validasi formulir.

6. Backend dan Database
   - Penyesuaian Routes, Controller, dan Model.
   - Integrasi transaksi barang keluar dengan MySQL.
   - Pengurangan dan pengembalian stok sesuai transaksi.
   - Penanganan rollback ketika transaksi database gagal.

#### File yang Dikembangkan

| File | Fungsi |
|---|---|
| `views/barang-keluar/index.ejs` | Daftar transaksi, pencarian, dan modal |
| `views/barang-keluar/tambah.ejs` | Form tambah transaksi |
| `views/barang-keluar/edit.ejs` | Form edit transaksi |
| `public/js/barang-keluar.js` | Interaktivitas DOM dan validasi |
| `public/css/barang-keluar.css` | Styling modal dan visual feedback |
| `routes/keluarRoutes.js` | Routing transaksi |
| `controllers/keluarController.js` | Logika dan validasi server |
| `models/keluarModel.js` | Query MySQL dan pengelolaan stok |

#### Hasil Pengujian Modul Barang Keluar

| Pengujian | Hasil |
|---|---|
| Tambah transaksi | Berhasil |
| Edit transaksi | Berhasil |
| Hapus transaksi | Berhasil |
| Live Search | Berhasil |
| Custom Modal | Berhasil ditampilkan |
| Validasi jumlah nol dan negatif | Berhasil ditolak |
| Visual feedback | Berhasil |
| Toast Notification | Berhasil |
| Koneksi dan pembacaan data MySQL | Berhasil |

Pengujian fitur dilakukan pada project lokal sebelum pemindahan ke repository UAS. Halaman Barang Keluar juga berhasil dibuka pada project UAS.

### Anggota B — Modul Barang Masuk

Dokumentasi kontribusi dilengkapi oleh anggota B.

### Anggota R — Modul Data Barang

Dokumentasi kontribusi dilengkapi oleh anggota R.

### Anggota Z — Modul Supplier

Dokumentasi kontribusi dilengkapi oleh anggota Z.

## Instalasi Project

1. Clone repository.

   ```bash
   git clone https://github.com/zebaoth-havy/pemweb-uas-kelompok-05.git
   cd pemweb-uas-kelompok-05
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Buat file `.env` berdasarkan `.env.example`.

   Sesuaikan konfigurasi dengan MySQL pada perangkat masing-masing.

4. Untuk instalasi database baru, import file `database/database.sql` ke MySQL.

5. Jalankan aplikasi.

   ```bash
   npm run dev
   ```

6. Akses aplikasi melalui:

   http://localhost:3000

## Git Workflow

- `main`: branch utama project.
- `development`: branch integrasi pengembangan.
- `feature/*`: branch pengembangan setiap anggota.

Setiap anggota melakukan commit sesuai kontribusi masing-masing dan mengajukan Pull Request menuju branch `development`.

## Catatan Integrasi

Modul Supplier masih memerlukan perbaikan pada Controller agar seluruh modul dapat dijalankan secara bersamaan.
