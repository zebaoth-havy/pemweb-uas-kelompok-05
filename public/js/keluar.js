const API = '/api/barang-keluar';

const $ = (id) => document.getElementById(id);

const tabel = $('tabelKeluar');
const modalForm = $('modalForm');
const modalHapus = $('modalHapus');
const form = $('formKeluar');

let hapusId = null;
let formId = null;
let sedangMemuat = false;
let sedangSimpan = false;
let sedangHapus = false;

// Fetch API
async function request(url, options = {}) {
    const res = await fetch(url, options);
    const hasil = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(
            hasil.pesan || `HTTP Error ${res.status}`
        );
    }

    return hasil;
}

// UI State
function setState(state, pesan) {
    $('status').dataset.state = state;
    $('status').textContent = pesan;
    $('btnRetry').hidden = state !== 'error';
}

// Format tanggal sesuai waktu Bali
function tanggalInput(value = new Date()) {
    if (typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Makassar',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(new Date(value));

    const get = (type) =>
        parts.find(part => part.type === type).value;

    return `${get('year')}-${get('month')}-${get('day')}`;
}

// Membuat tombol aksi
function buatTombol(text, kelas, aksi, id) {
    const button = document.createElement('button');

    button.textContent = text;
    button.className = `btn ${kelas}`;
    button.dataset.aksi = aksi;
    button.dataset.id = id;
    button.type = 'button';

    return button;
}

// Render tabel dengan DocumentFragment
function renderTabel(data) {
    const fragment = document.createDocumentFragment();

    if (data.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');

        td.colSpan = 7;
        td.className = 'empty';
        td.textContent = 'Tidak ada transaksi ditemukan.';

        tr.appendChild(td);
        fragment.appendChild(tr);
    }

    data.forEach((item, index) => {
        const tr = document.createElement('tr');

        const values = [
            index + 1,
            new Date(
                tanggalInput(item.tanggal) + 'T00:00:00Z'
            ).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC'
            }),
            item.kode_barang,
            item.nama_barang,
            `-${item.jumlah} ${item.satuan}`,
            item.tujuan || '-'
        ];

        values.forEach(value => {
            const td = document.createElement('td');
            td.textContent = value;
            tr.appendChild(td);
        });

        const aksi = document.createElement('td');
        const div = document.createElement('div');

        div.className = 'actions';

        div.append(
            buatTombol(
                'Edit', 'btn-edit', 'edit', item.id
            ),
            buatTombol(
                'Hapus', 'btn-delete', 'hapus', item.id
            )
        );

        aksi.appendChild(div);
        tr.appendChild(aksi);

        fragment.appendChild(tr);
    });

    tabel.replaceChildren(fragment);
}

// GET daftar transaksi
async function muatData(pesan = '') {
    if (sedangMemuat) return;

    sedangMemuat = true;
    $('formCari').querySelector('button').disabled = true;

    setState('loading', 'Sedang memuat data...');

    try {
        const q = $('searchInput').value.trim();

        const hasil = await request(
            `${API}?q=${encodeURIComponent(q)}`
        );

        renderTabel(hasil.data);

        if (hasil.data.length === 0) {
            setState('empty',
                pesan || 'Tidak ada data ditemukan.');
        } else {
            setState('success',
                pesan || `${hasil.total} transaksi dimuat.`);
        }

    } catch (error) {
        setState('error', error.message);

    } finally {
        sedangMemuat = false;
        $('formCari').querySelector('button').disabled = false;
    }
}

// GET daftar barang untuk dropdown
async function muatBarang() {
    const hasil = await request(`${API}/barang`);
    const fragment = document.createDocumentFragment();

    fragment.appendChild(
        new Option('-- Pilih Barang --', '')
    );

    hasil.data.forEach(item => {
        const option = document.createElement('option');

        option.value = item.id;
        option.textContent =
            `${item.kode} - ${item.nama} ` +
            `(Stok: ${item.stok} ${item.satuan})`;

        fragment.appendChild(option);
    });

    $('barang_id').replaceChildren(fragment);
}

// Buka modal tambah atau edit
async function bukaForm(id = null) {
    formId = id;
    form.reset();

    $('editId').value = id || '';
    $('tanggal').value = tanggalInput();
    $('judulForm').textContent = id
        ? 'Edit Barang Keluar'
        : 'Tambah Barang Keluar';

    $('formError').textContent = 'Memuat data...';
    $('btnSimpan').disabled = true;
    $('retryForm').hidden = true;
    $('btnBatal').disabled = true;

    if (!modalForm.open) modalForm.showModal();

    try {
        await muatBarang();

        if (id) {
            const hasil = await request(`${API}/${id}`);
            const data = hasil.data;

            $('barang_id').value = data.barang_id;
            $('tanggal').value = tanggalInput(data.tanggal);
            $('jumlah').value = data.jumlah;
            $('tujuan').value = data.tujuan;
        }

        $('formError').textContent = '';
        $('btnSimpan').disabled = false;

    } catch (error) {
        $('formError').textContent = error.message;
        $('retryForm').hidden = false;

    } finally {
        $('btnBatal').disabled = false;
    }
}

// Validasi Regex
function validasi() {
    if (!/^[1-9]\d*$/.test($('barang_id').value)) {
        return 'Silakan pilih barang.';
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test($('tanggal').value)) {
        return 'Tanggal wajib diisi.';
    }

    if (!/^[1-9]\d*$/.test($('jumlah').value)) {
        return 'Jumlah harus berupa bilangan bulat positif.';
    }

    if (!/^[\s\S]{1,255}$/.test($('tujuan').value.trim())) {
        return 'Tujuan wajib diisi, maksimal 255 karakter.';
    }

    return '';
}

// Validasi real-time
form.addEventListener('input', () => {
    if (!$('btnSimpan').disabled) {
        $('formError').textContent = validasi();
    }
});

// POST dan PUT tanpa reload
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (sedangSimpan || $('btnSimpan').disabled) return;

    const error = validasi();

    if (error) {
        $('formError').textContent = error;
        return;
    }

    const id = $('editId').value;

    const payload = {
        barang_id: Number($('barang_id').value),
        tanggal: $('tanggal').value,
        jumlah: Number($('jumlah').value),
        tujuan: $('tujuan').value.trim()
    };

    sedangSimpan = true;
    $('btnSimpan').disabled = true;
    $('btnBatal').disabled = true;
    $('btnSimpan').textContent = 'Menyimpan...';
    $('formError').textContent = '';

    try {
        const hasil = await request(
            id ? `${API}/${id}` : API,
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            }
        );

        modalForm.close();

        await muatData(hasil.pesan);

    } catch (error) {
        $('formError').textContent =
            error.message +
            ' Periksa daftar sebelum mengulang jika koneksi terputus.';

    } finally {
        sedangSimpan = false;
        $('btnSimpan').disabled = false;
        $('btnBatal').disabled = false;
        $('btnSimpan').textContent = 'Simpan';
    }
});

// Event Delegation
tabel.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-aksi]');

    if (!button || !tabel.contains(button)) return;

    const { aksi, id } = button.dataset;

    if (aksi === 'edit') {
        bukaForm(id);
    }

    if (aksi === 'hapus') {
        hapusId = id;
        $('hapusError').textContent = '';
        modalHapus.showModal();
    }
});

// DELETE tanpa reload
$('konfirmasiHapus').addEventListener('click', async () => {
    if (!hapusId || sedangHapus) return;

    sedangHapus = true;
    $('konfirmasiHapus').disabled = true;
    $('batalHapus').disabled = true;
    $('konfirmasiHapus').textContent = 'Menghapus...';

    try {
        const hasil = await request(`${API}/${hapusId}`, {
            method: 'DELETE'
        });

        modalHapus.close();
        hapusId = null;

        await muatData(hasil.pesan);

    } catch (error) {
        $('hapusError').textContent = error.message;

    } finally {
        sedangHapus = false;
        $('konfirmasiHapus').disabled = false;
        $('batalHapus').disabled = false;
        $('konfirmasiHapus').textContent = 'Ya, Hapus';
    }
});

// Pencarian tanpa reload
$('formCari').addEventListener('submit', (event) => {
    event.preventDefault();
    muatData();
});

// Tombol modal dan Retry
$('btnTambah').addEventListener('click', () => bukaForm());
$('btnRetry').addEventListener('click', () => muatData());
$('retryForm').addEventListener('click', () => bukaForm(formId));

$('btnBatal').addEventListener('click', () => {
    modalForm.close();
});

$('batalHapus').addEventListener('click', () => {
    modalHapus.close();
});

modalForm.addEventListener('cancel', (event) => {
    if ($('btnBatal').disabled) event.preventDefault();
});

modalHapus.addEventListener('cancel', (event) => {
    if (sedangHapus) event.preventDefault();
});

// Muat data awal
muatData();