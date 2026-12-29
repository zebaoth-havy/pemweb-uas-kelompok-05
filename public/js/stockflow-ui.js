
document.addEventListener('DOMContentLoaded', () => {
    // ==================================
    // 1. CUSTOM MODAL
    // ==================================

    const style = document.createElement('style');

    style.textContent = `
        .sf-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.45);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            padding: 20px;
        }

        .sf-modal-overlay.active {
            display: flex;
        }

        .sf-modal {
            background: white;
            padding: 25px;
            border-radius: 12px;
            width: 100%;
            max-width: 400px;
            box-shadow: 0 10px 40px #0002;
        }

        .sf-modal h3 {
            margin: 0 0 12px;
            color: #26352f;
        }

        .sf-modal p {
            color: #64748b;
            margin-bottom: 20px;
        }

        .sf-modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
        }

        .sf-modal-actions button {
            padding: 10px 16px;
            border: 0;
            border-radius: 7px;
            cursor: pointer;
        }

        .sf-cancel {
            background: #edf0ed;
        }

        .sf-confirm {
            background: #c65353;
            color: white;
        }

        .sf-valid {
            border: 1px solid #16a34a !important;
        }

        .sf-invalid {
            border: 1px solid #dc2626 !important;
        }

        .sf-error {
            color: #dc2626;
            font-size: 11px;
            margin-top: 5px;
            display: block;
        }

        .sf-search {
            width: 100%;
            max-width: 350px;
            padding: 11px;
            border: 1px solid #dce2ea;
            border-radius: 7px;
            margin-bottom: 18px;
        }

        .sf-search-count {
            font-size: 12px;
            color: #64748b;
            margin-bottom: 12px;
        }
    `;

    document.head.appendChild(style);

    const overlay = document.createElement('div');

    overlay.className = 'sf-modal-overlay';

    overlay.innerHTML = `
        <div class="sf-modal" role="dialog"
             aria-modal="true" aria-labelledby="sf-title">
            <h3 id="sf-title">Konfirmasi Penghapusan</h3>
            <p id="sf-message">
                Apakah Anda yakin ingin menghapus data ini?
            </p>
            <div class="sf-modal-actions">
                <button type="button" class="sf-cancel">
                    Batal
                </button>
                <button type="button" class="sf-confirm">
                    Hapus
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    let pendingForm = null;
    let pendingButton = null;

    function closeModal() {
        overlay.classList.remove('active');
        pendingForm = null;
        pendingButton = null;
    }

    function openModal(form, button) {
        pendingForm = form;
        pendingButton = button;
        overlay.classList.add('active');
    }

    overlay.querySelector('.sf-cancel')
        .addEventListener('click', closeModal);

    overlay.addEventListener('click', event => {
        if (event.target === overlay) closeModal();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeModal();
    });

    overlay.querySelector('.sf-confirm')
        .addEventListener('click', () => {
            if (!pendingForm) return;

            const form = pendingForm;
            const button = pendingButton;

            closeModal();

            form.dataset.confirmed = 'true';

            if (button) {
                form.requestSubmit(button);
            } else {
                form.requestSubmit();
            }
        });

    // ==================================
    // 2. EVENT DELEGATION
    // ==================================

    document.querySelectorAll('tbody').forEach(tbody => {

        tbody.addEventListener('click', event => {

            const button = event.target.closest('button');

            if (!button) return;

            const form = button.closest('form');

            if (!form) return;

            const action = form.getAttribute('action') || '';

            const isDelete =
                action.includes('/hapus') ||
                action.includes('/delete');

            if (!isDelete) return;

            event.preventDefault();

            openModal(form, button);
        });

    });

    // Hilangkan confirm() bawaan yang masih tertulis di HTML.
    document.querySelectorAll('form[onsubmit]').forEach(form => {
        form.removeAttribute('onsubmit');
    });

    // ==================================
    // 3. LIVE SEARCH
    // ==================================

    document.querySelectorAll('table').forEach(table => {

        const tbody = table.querySelector('tbody');

        if (!tbody) return;

        // Jangan membuat pencarian untuk tabel tanpa data.
        const rows = [...tbody.querySelectorAll('tr')]
            .filter(row => row.querySelectorAll('td').length > 1);

        if (!rows.length) return;

        let search = document.querySelector(
            '#supplierSearch'
        );

        if (!search || !table.contains(search)) {
            search = document.createElement('input');
            search.type = 'search';
            search.placeholder = 'Cari data...';
            search.className = 'sf-search';
            search.id = 'sfLiveSearch';

            table.parentElement.insertBefore(
                search,
                table
            );
        }

        let counter = document.createElement('div');

        counter.className = 'sf-search-count';

        search.insertAdjacentElement('afterend', counter);

        function filterRows() {

            const keyword = search.value.toLowerCase();

            let visible = 0;

            rows.forEach(row => {

                const match = row.textContent
                    .toLowerCase()
                    .includes(keyword);

                row.style.display = match ? '' : 'none';

                if (match) visible++;
            });

            counter.textContent =
                `Menampilkan ${visible} dari ${rows.length} data`;
        }

        search.addEventListener('input', filterRows);

        filterRows();
    });

    // ==================================
    // 4. REGEX VALIDATION
    // ==================================

    const patterns = {

        kode: /^[A-Za-z0-9-]{3,20}$/,

        nama: /^[\p{L}\p{N}][\p{L}\p{N} .,'()-]{0,99}$/u,

        telepon: /^[0-9+()\-\s]{8,20}$/,

        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,

        stok: /^(0|[1-9]\d*)$/,

        jumlah: /^[1-9]\d*$/,

        tanggal: /^\d{4}-\d{2}-\d{2}$/,

        tujuan: /^[\p{L}\p{N} .,'()/-]{1,255}$/u,

        keterangan: /^.{0,255}$/s,

        alamat: /^.{3,255}$/s,

        satuan: /^[A-Za-z]{1,20}$/
    };

    function validateField(field) {

        const name = field.name;
        const value = field.value.trim();

        const error = field.parentElement
            .querySelector('.sf-error');

        if (error) error.remove();

        field.classList.remove(
            'sf-valid',
            'sf-invalid'
        );

        if (field.required && !value) {
            return showError(field, 'Field wajib diisi.');
        }

        if (!value && !field.required) return true;

        const pattern = patterns[name];

        if (pattern && !pattern.test(value)) {
            return showError(
                field,
                'Format input tidak sesuai.'
            );
        }

        if (name === 'tanggal') {
            const date = new Date(value + 'T00:00:00');

            if (
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== value
            ) {
                return showError(
                    field,
                    'Tanggal tidak valid.'
                );
            }
        }

        if (field.tagName === 'SELECT' && !value) {
            return showError(
                field,
                'Silakan pilih salah satu.'
            );
        }

        field.classList.add('sf-valid');

        return true;
    }

    function showError(field, message) {

        field.classList.add('sf-invalid');

        const error = document.createElement('small');

        error.className = 'sf-error';

        error.textContent = message;

        field.insertAdjacentElement('afterend', error);

        return false;
    }

    document.querySelectorAll('form').forEach(form => {

        // Abaikan form penghapusan.
        if (
            (form.getAttribute('action') || '')
                .match(/\/(hapus|delete)(\/|$)/)
        ) return;

        const fields = form.querySelectorAll(
            'input[name], select[name], textarea[name]'
        );

        fields.forEach(field => {

            field.addEventListener('input', () => {
                validateField(field);
            });

            field.addEventListener('change', () => {
                validateField(field);
            });

        });

        form.addEventListener('submit', event => {

            const results = [...fields].map(field =>
                validateField(field)
            );

            if (results.includes(false)) {
                event.preventDefault();
            }

        });

    });

});
