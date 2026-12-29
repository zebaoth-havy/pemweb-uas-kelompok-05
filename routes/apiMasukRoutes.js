
const express = require('express');
const router = express.Router();

const apiMasukController = require('../controllers/apiMasukController');

// GET: Menampilkan semua transaksi
router.get('/', apiMasukController.index);

// GET: Menampilkan detail transaksi berdasarkan ID
router.get('/:id', apiMasukController.show);

// POST: Menambahkan transaksi baru
router.post('/', apiMasukController.store);

// PUT: Memperbarui transaksi
router.put('/:id', apiMasukController.update);

// DELETE: Menghapus transaksi
router.delete('/:id', apiMasukController.destroy);

module.exports = router;
