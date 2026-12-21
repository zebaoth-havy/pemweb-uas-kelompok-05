
const supplierModel = require('../models/supplierModel');

// Menampilkan daftar supplier
const index = async (req, res) => {
    try {
        const suppliers = await supplierModel.getAll();

        res.render('supplier/index', {
            title: 'Data Supplier',
            suppliers,
            message: req.query.message || null,
            error: req.query.error || null
        });
    } catch (error) {
        console.error('Gagal mengambil data supplier:', error);
        res.status(500).send('Gagal memuat data supplier.');
    }
};

// Menampilkan form tambah supplier
const createForm = (req, res) => {
    res.render('supplier/form', {
        title: 'Tambah Supplier',
        supplier: {},
        errors: []
    });
};

// Menyimpan supplier baru
const store = async (req, res) => {
    try {
        const { nama, telepon, email, alamat } = req.body;

        if (!nama || !telepon || !email || !alamat) {
            return res.status(400).render('supplier/form', {
                title: 'Tambah Supplier',
                supplier: req.body,
                errors: ['Semua data supplier wajib diisi.']
            });
        }

        await supplierModel.create({
            nama,
            telepon,
            email,
            alamat
        });

        res.redirect('/supplier?message=Supplier berhasil ditambahkan');
    } catch (error) {
        console.error('Gagal menambahkan supplier:', error);
        res.status(500).send('Gagal menyimpan supplier.');
    }
};

// Menampilkan form edit supplier
const editForm = async (req, res) => {
    try {
        const supplier = await supplierModel.getById(req.params.id);

        if (!supplier) {
            return res.status(404).send('Supplier tidak ditemukan.');
        }

        res.render('supplier/form', {
            title: 'Edit Supplier',
            supplier,
            errors: []
        });
    } catch (error) {
        console.error('Gagal mengambil supplier:', error);
        res.status(500).send('Gagal memuat form edit supplier.');
    }
};

// Memperbarui supplier
const update = async (req, res) => {
    try {
        const { nama, telepon, email, alamat } = req.body;
        const id = req.params.id;

        if (!nama || !telepon || !email || !alamat) {
            return res.status(400).render('supplier/form', {
                title: 'Edit Supplier',
                supplier: { ...req.body, id },
                errors: ['Semua data supplier wajib diisi.']
            });
        }

        const supplier = await supplierModel.getById(id);

        if (!supplier) {
            return res.status(404).send('Supplier tidak ditemukan.');
        }

        await supplierModel.update(id, {
            nama,
            telepon,
            email,
            alamat
        });

        res.redirect('/supplier?message=Supplier berhasil diperbarui');
    } catch (error) {
        console.error('Gagal memperbarui supplier:', error);
        res.status(500).send('Gagal memperbarui supplier.');
    }
};

// Menghapus supplier
const destroy = async (req, res) => {
    try {
        const id = req.params.id;
        const supplier = await supplierModel.getById(id);

        if (!supplier) {
            return res.status(404).send('Supplier tidak ditemukan.');
        }

        const used = await supplierModel.isUsed(id);
        if (used) {
            return res.redirect(
                '/supplier?error=Supplier masih digunakan oleh data barang'
            );
        }

        await supplierModel.remove(id);

        res.redirect('/supplier?message=Supplier berhasil dihapus');
    } catch (error) {
        console.error('Gagal menghapus supplier:', error);
        res.status(500).send('Gagal menghapus supplier.');
    }
};

module.exports = {
    index,
    createForm,
    store,
    editForm,
    update,
    destroy
};
