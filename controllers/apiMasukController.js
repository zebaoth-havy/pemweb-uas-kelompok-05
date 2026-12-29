
const Masuk = require('../models/masukModel');

// Validasi data transaksi barang masuk
const validateInput = (data) => {
    const barang_id = Number(data.barang_id);
    const jumlah = Number(data.jumlah);
    const tanggal = data.tanggal;
    const keterangan = (data.keterangan || '').trim();

    if (!Number.isInteger(barang_id) || barang_id <= 0) {
        return {
            error: 'Silakan pilih barang yang valid.'
        };
    }

    if (!Number.isInteger(jumlah) || jumlah <= 0) {
        return {
            error: 'Jumlah barang harus berupa angka positif.'
        };
    }

    if (!tanggal || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
        return {
            error: 'Tanggal transaksi tidak valid.'
        };
    }

    const date = new Date(`${tanggal}T00:00:00Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== tanggal
    ) {
        return {
            error: 'Tanggal transaksi tidak valid.'
        };
    }

    if (keterangan.length > 255) {
        return {
            error: 'Keterangan maksimal 255 karakter.'
        };
    }

    return {
        data: {
            barang_id,
            jumlah,
            tanggal,
            keterangan
        }
    };
};

// GET: Mengambil seluruh transaksi barang masuk
// Endpoint: GET /api/barang-masuk
exports.index = async (req, res) => {
    try {
        const keyword = (req.query.q || '').trim();

        const transaksi = await Masuk.getAll(keyword);

        return res.status(200).json({
            sukses: true,
            total: transaksi.length,
            data: transaksi
        });

    } catch (error) {
        console.error('API Barang Masuk - GET:', error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal mengambil data barang masuk.'
        });
    }
};

// GET: Mengambil satu transaksi berdasarkan ID
// Endpoint: GET /api/barang-masuk/:id
exports.show = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                sukses: false,
                pesan: 'ID transaksi tidak valid.'
            });
        }

        const transaksi = await Masuk.getById(id);

        if (!transaksi) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Transaksi barang masuk tidak ditemukan.'
            });
        }

        return res.status(200).json({
            sukses: true,
            data: transaksi
        });

    } catch (error) {
        console.error('API Barang Masuk - GET DETAIL:', error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal mengambil detail transaksi.'
        });
    }
};

// POST: Menambahkan transaksi barang masuk
// Endpoint: POST /api/barang-masuk
exports.store = async (req, res) => {
    try {
        const validation = validateInput(req.body);

        if (validation.error) {
            return res.status(400).json({
                sukses: false,
                pesan: validation.error
            });
        }

        const barang = await Masuk.getBarang();

        const barangDitemukan = barang.some(
            item => Number(item.id) === validation.data.barang_id
        );

        if (!barangDitemukan) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Barang yang dipilih tidak ditemukan.'
            });
        }

        const id = await Masuk.create(validation.data);

        const transaksi = await Masuk.getById(id);

        return res.status(201).json({
            sukses: true,
            pesan: 'Transaksi barang masuk berhasil ditambahkan.',
            data: transaksi
        });

    } catch (error) {
        console.error('API Barang Masuk - POST:', error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal menambahkan transaksi barang masuk.'
        });
    }
};

// PUT: Memperbarui transaksi barang masuk
// Endpoint: PUT /api/barang-masuk/:id
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                sukses: false,
                pesan: 'ID transaksi tidak valid.'
            });
        }

        const transaksiLama = await Masuk.getById(id);

        if (!transaksiLama) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Transaksi barang masuk tidak ditemukan.'
            });
        }

        const validation = validateInput(req.body);

        if (validation.error) {
            return res.status(400).json({
                sukses: false,
                pesan: validation.error
            });
        }

        const barang = await Masuk.getBarang();

        const barangDitemukan = barang.some(
            item => Number(item.id) === validation.data.barang_id
        );

        if (!barangDitemukan) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Barang yang dipilih tidak ditemukan.'
            });
        }

        await Masuk.update(id, validation.data);

        const transaksiBaru = await Masuk.getById(id);

        return res.status(200).json({
            sukses: true,
            pesan: 'Transaksi barang masuk berhasil diperbarui.',
            data: transaksiBaru
        });

    } catch (error) {
        console.error('API Barang Masuk - PUT:', error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal memperbarui transaksi barang masuk.'
        });
    }
};

// DELETE: Menghapus transaksi barang masuk
// Endpoint: DELETE /api/barang-masuk/:id
exports.destroy = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                sukses: false,
                pesan: 'ID transaksi tidak valid.'
            });
        }

        const transaksi = await Masuk.getById(id);

        if (!transaksi) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Transaksi barang masuk tidak ditemukan.'
            });
        }

        await Masuk.deleteData(id);

        return res.status(200).json({
            sukses: true,
            pesan: 'Transaksi barang masuk berhasil dihapus.'
        });

    } catch (error) {
        console.error('API Barang Masuk - DELETE:', error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal menghapus transaksi barang masuk.'
        });
    }
};
