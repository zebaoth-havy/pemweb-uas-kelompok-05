const Keluar = require('../models/keluarModel');

// Validasi bilangan bulat positif
const angkaValid = (value) => {
    return ['string', 'number'].includes(typeof value) &&
        /^[1-9]\d*$/.test(String(value)) &&
        Number.isSafeInteger(Number(value));
};

// Validasi input
const validateInput = (body) => {
    if (!body || typeof body !== 'object') {
        return { error: 'Data wajib diisi.' };
    }

    const barang_id = Number(body.barang_id);
    const jumlah = Number(body.jumlah);
    const tanggal = body.tanggal;
    const tujuan = typeof body.tujuan === 'string'
        ? body.tujuan.trim()
        : '';

    if (!angkaValid(body.barang_id)) {
        return { error: 'Silakan pilih barang yang valid.' };
    }

    if (!angkaValid(body.jumlah)) {
        return { error: 'Jumlah barang harus berupa angka positif.' };
    }

    if (
        typeof tanggal !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)
    ) {
        return { error: 'Tanggal transaksi tidak valid.' };
    }

    const date = new Date(`${tanggal}T00:00:00Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== tanggal
    ) {
        return { error: 'Tanggal transaksi tidak valid.' };
    }

    if (!tujuan) {
        return { error: 'Tujuan barang wajib diisi.' };
    }

    return {
        data: { barang_id, jumlah, tanggal, tujuan }
    };
};

// Respons error
const gagal = (res, status, pesan) => {
    return res.status(status).json({
        sukses: false,
        pesan
    });
};

// Penanganan kesalahan server
const handleError = (res, error) => {
    if (error.message === 'Data barang keluar tidak ditemukan.') {
        return gagal(res, 404, error.message);
    }

    if (
        error.message === 'Barang tidak ditemukan.' ||
        error.message === 'Stok barang tidak mencukupi.'
    ) {
        return gagal(res, 400, error.message);
    }

    console.error(error);

    return gagal(res, 500, 'Terjadi kesalahan pada server.');
};

// GET - daftar transaksi dan pencarian
exports.index = async (req, res) => {
    try {
        const q = typeof req.query.q === 'string'
            ? req.query.q.trim()
            : '';

        const data = await Keluar.getAll(q);

        return res.status(200).json({
            sukses: true,
            pesan: 'Data berhasil dimuat.',
            total: data.length,
            data
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// GET - detail transaksi
exports.show = async (req, res) => {
    try {
        if (!angkaValid(req.params.id)) {
            return gagal(res, 404, 'Data tidak ditemukan.');
        }

        const data = await Keluar.getById(req.params.id);

        if (!data) {
            return gagal(res, 404, 'Data tidak ditemukan.');
        }

        return res.status(200).json({
            sukses: true,
            pesan: 'Detail berhasil dimuat.',
            data
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// POST - tambah transaksi
exports.store = async (req, res) => {
    try {
        const validation = validateInput(req.body);

        if (validation.error) {
            return gagal(res, 400, validation.error);
        }

        const insertId = await Keluar.create(
            validation.data,
            true
        );

        const data = await Keluar.getById(insertId);

        return res.status(201).json({
            sukses: true,
            pesan: 'Barang keluar berhasil ditambahkan.',
            insertId,
            data
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// PUT - edit transaksi
exports.update = async (req, res) => {
    try {
        if (!angkaValid(req.params.id)) {
            return gagal(res, 404, 'Data tidak ditemukan.');
        }

        const validation = validateInput(req.body);

        if (validation.error) {
            return gagal(res, 400, validation.error);
        }

        await Keluar.update(
            req.params.id,
            validation.data
        );

        const data = await Keluar.getById(req.params.id);

        return res.status(200).json({
            sukses: true,
            pesan: 'Data barang keluar berhasil diperbarui.',
            data
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE - hapus transaksi
exports.destroy = async (req, res) => {
    try {
        if (!angkaValid(req.params.id)) {
            return gagal(res, 404, 'Data tidak ditemukan.');
        }

        await Keluar.deleteData(req.params.id);

        return res.status(200).json({
            sukses: true,
            pesan: 'Data barang keluar berhasil dihapus.'
        });

    } catch (error) {
        return handleError(res, error);
    }
};
exports.barang = async (req, res) => {
    try {
        const data = await Keluar.getBarang();

        return res.status(200).json({
            sukses: true,
            pesan: 'Daftar barang berhasil dimuat.',
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};