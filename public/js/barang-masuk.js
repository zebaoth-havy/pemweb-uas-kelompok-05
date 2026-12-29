
// LIVE SEARCH BARANG MASUK
const table = document.querySelector('table');

if (table) {
    const searchInput = document.createElement('input');

    searchInput.type = 'text';
    searchInput.placeholder = 'Cari kode barang, nama barang, tanggal, atau keterangan...';

    searchInput.style.width = '100%';
    searchInput.style.padding = '12px';
    searchInput.style.marginBottom = '15px';
    searchInput.style.border = '1px solid #ddd';
    searchInput.style.borderRadius = '7px';

    table.parentElement.insertBefore(searchInput, table);

    searchInput.addEventListener('input', function () {
        const keyword = this.value.toLowerCase().trim();
        const rows = table.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(keyword) ? '' : 'none';
        });
    });
}
