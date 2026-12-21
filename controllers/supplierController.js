
const Supplier = require('../models/supplierModel');

const supplierController = {

    // Menampilkan daftar supplier
    index: async (req, res) => {
        try {
            const supplier = await Supplier.getAll();

            res.render('supplier/index', {
                title: 'Data Supplier',
                supplier,
                success: req.query.success,
                error: req.query.error
            });

        } catch (error) {
            console.error(error);
            res.status(500).send('Gagal mengambil data supplier.');
        }
    },

    // Menampilkan form tambah supplier
    createForm: (req, res) => {
        res.render('supplier/form', {
            title: 'Tambah Supplier',
            supplier: null,
            error: null
        });
    },

    // Menyimpan supplier baru
    store: async (req, res) => {
        try {
            const { nama, telepon, email, alamat } = req.body;

            if (!nama || !telepon || !email || !alamat) {
                return res.status(400).render('supplier/form', {
                    title: 'Tambah Supplier',
                    supplier: req.body,
                    error: 'Semua field wajib diisi.'
                });
            }

            await Supplier.create({
                nama: nama.trim(),
                telepon: telepon.trim(),
                email: email.trim(),
                alamat: alamat.trim()
            });

            res.redirect('/supplier?success=Supplier berhasil ditambahkan');

        } catch (error) {
            console.error(error);
            res.status(500).send('Gagal menyimpan supplier.');
        }
    },

    // Menampilkan form edit supplier
    editForm: async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id < 1) {
                return res.status(400).send('ID supplier tidak valid.');
            }

            const supplier = await Supplier.getById(id);

            if (!supplier) {
                return res.status(404).send('Supplier tidak ditemukan.');
            }

            res.render('supplier/form', {
                title: 'Edit Supplier',
                supplier,
                error: null
            });

        } catch (error) {
            console.error(error);
            res.status(500).send('Gagal membuka data supplier.');
        }
    },

    // Memperbarui supplier
    update: async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id < 1) {
                return res.status(400).send('ID supplier tidak valid.');
            }

            const existing = await Supplier.getById(id);

            if (!existing) {
                return res.status(404).send('Supplier tidak ditemukan.');
            }

            const { nama, telepon, email, alamat } = req.body;

            if (!nama || !telepon || !email || !alamat) {
                return res.status(400).render('supplier/form', {
                    title: 'Edit Supplier',
                    supplier: { ...req.body, id },
                    error: 'Semua field wajib diisi.'
                });
            }

            await Supplier.update(id, {
                nama: nama.trim(),
                telepon: telepon.trim(),
                email: email.trim(),
                alamat: alamat.trim()
            });

            res.redirect('/supplier?success=Supplier berhasil diperbarui');

        } catch (error) {
            console.error(error);
            res.status(500).send('Gagal memperbarui supplier.');
        }
    },

    // Menghapus supplier
    destroy: async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id < 1) {
                return res.redirect('/supplier?error=ID supplier tidak valid');
            }

            const supplier = await Supplier.getById(id);

            if (!supplier) {
                return res.redirect('/supplier?error=Supplier tidak ditemukan');
            }

            const isUsed = await Supplier.isUsed(id);

            if (isUsed) {
                return res.redirect(
                    '/supplier?error=Supplier masih digunakan oleh barang'
                );
            }

            await Supplier.remove(id);

            res.redirect('/supplier?success=Supplier berhasil dihapus');

        } catch (error) {
            console.error(error);
            res.redirect('/supplier?error=Gagal menghapus supplier');
        }
    }

};

module.exports = supplierController;
