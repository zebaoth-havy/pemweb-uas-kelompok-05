const { db } = require('../config/db');

const Keluar = {
    // Mengambil semua data dan melakukan pencarian
    async getAll(q = '') {
        const keyword = `%${q}%`;

        const [rows] = await db.execute(`
            SELECT
                bk.*,
                b.nama AS nama_barang,
                b.kode AS kode_barang,
                b.satuan
            FROM barang_keluar bk
            JOIN barang b ON bk.barang_id = b.id
            WHERE b.nama LIKE ?
               OR b.kode LIKE ?
               OR bk.tujuan LIKE ?
            ORDER BY bk.id DESC
        `, [keyword, keyword, keyword]);

        return rows;
    },

    // Mempertahankan fungsi pencarian sebelumnya
    async search(keyword) {
        const [rows] = await db.execute(`
            SELECT
                bk.*,
                b.nama AS nama_barang,
                b.kode AS kode_barang,
                b.satuan
            FROM barang_keluar bk
            JOIN barang b ON bk.barang_id = b.id
            WHERE b.nama LIKE ?
               OR b.kode LIKE ?
               OR bk.tujuan LIKE ?
            ORDER BY bk.id DESC
        `, [keyword, keyword, keyword]);

        return rows;
    },

    // Mengambil daftar barang untuk dropdown
    async getBarang() {
        const [rows] = await db.execute(`
            SELECT id, kode, nama, stok, satuan
            FROM barang
            ORDER BY nama ASC
        `);

        return rows;
    },

    // Menambahkan transaksi dan mengurangi stok
    async create(data, returnId = false) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [rows] = await connection.execute(
                `SELECT stok FROM barang 
                 WHERE id = ? FOR UPDATE`,
                [data.barang_id]
            );

            if (rows.length === 0) {
                throw new Error('Barang tidak ditemukan.');
            }

            if (Number(rows[0].stok) < Number(data.jumlah)) {
                throw new Error('Stok barang tidak mencukupi.');
            }

            const [result] = await connection.execute(
                `INSERT INTO barang_keluar
                (barang_id, tanggal, jumlah, tujuan)
                VALUES (?, ?, ?, ?)`,
                [
                    data.barang_id,
                    data.tanggal,
                    data.jumlah,
                    data.tujuan
                ]
            );

            await connection.execute(
                `UPDATE barang SET stok = stok - ? 
                 WHERE id = ?`,
                [data.jumlah, data.barang_id]
            );

            await connection.commit();

            return returnId ? result.insertId : true;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    },

    // Mengambil transaksi berdasarkan ID
    async getById(id) {
        const [rows] = await db.execute(
            `SELECT * FROM barang_keluar WHERE id = ?`,
            [id]
        );

        return rows[0];
    },

    // Mengubah transaksi dan menyesuaikan stok
    async update(id, data) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [oldRows] = await connection.execute(
                `SELECT * FROM barang_keluar
                 WHERE id = ? FOR UPDATE`,
                [id]
            );

            if (oldRows.length === 0) {
                throw new Error(
                    'Data barang keluar tidak ditemukan.'
                );
            }

            const oldData = oldRows[0];

            // Mengembalikan stok transaksi lama
            await connection.execute(
                `UPDATE barang SET stok = stok + ?
                 WHERE id = ?`,
                [oldData.jumlah, oldData.barang_id]
            );

            // Memeriksa stok barang
            const [barangRows] = await connection.execute(
                `SELECT stok FROM barang
                 WHERE id = ? FOR UPDATE`,
                [data.barang_id]
            );

            if (barangRows.length === 0) {
                throw new Error('Barang tidak ditemukan.');
            }

            if (
                Number(barangRows[0].stok) <
                Number(data.jumlah)
            ) {
                throw new Error(
                    'Stok barang tidak mencukupi.'
                );
            }

            // Memperbarui transaksi
            await connection.execute(
                `UPDATE barang_keluar
                SET barang_id = ?, tanggal = ?,
                    jumlah = ?, tujuan = ?
                WHERE id = ?`,
                [
                    data.barang_id,
                    data.tanggal,
                    data.jumlah,
                    data.tujuan,
                    id
                ]
            );

            // Mengurangi stok sesuai transaksi baru
            await connection.execute(
                `UPDATE barang SET stok = stok - ?
                 WHERE id = ?`,
                [data.jumlah, data.barang_id]
            );

            await connection.commit();

            return true;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    },

    // Menghapus transaksi dan mengembalikan stok
    async deleteData(id) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [rows] = await connection.execute(
                `SELECT * FROM barang_keluar
                 WHERE id = ? FOR UPDATE`,
                [id]
            );

            if (rows.length === 0) {
                throw new Error(
                    'Data barang keluar tidak ditemukan.'
                );
            }

            const data = rows[0];

            // Mengembalikan stok barang
            await connection.execute(
                `UPDATE barang SET stok = stok + ?
                 WHERE id = ?`,
                [data.jumlah, data.barang_id]
            );

            // Menghapus transaksi
            await connection.execute(
                `DELETE FROM barang_keluar WHERE id = ?`,
                [id]
            );

            await connection.commit();

            return true;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    }
};

module.exports = Keluar;