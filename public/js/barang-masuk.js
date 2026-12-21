
document.addEventListener('DOMContentLoaded', function () {
    // ==========================================
    // TOAST NOTIFICATION
    // ==========================================

    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');

        if (!container) return;

        const toast = document.createElement('div');
        toast.classList.add('toast', type);
        toast.textContent = message;

        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');

            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // ==========================================
    // MEMBUAT CONTAINER TOAST
    // ==========================================

    let toastContainer = document.getElementById('toast-container');

    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.setAttribute('aria-live', 'polite');
        document.body.appendChild(toastContainer);
    }

    // Membaca notifikasi dari server dengan aman
    document.querySelectorAll('.alert').forEach(alert => {
        const message = alert.textContent.trim();

        if (message) {
            showToast(
                message,
                alert.classList.contains('error') ? 'error' : 'success'
            );
        }

        alert.remove();
    });

    // ==========================================
    // LIVE SEARCH
    // ==========================================

    const table = document.querySelector('table');
    const tbody = table ? table.querySelector('tbody') : null;

    if (table && tbody) {
        const searchInput = document.createElement('input');

        searchInput.type = 'search';
        searchInput.placeholder =
            'Cari kode barang, nama barang, tanggal, atau keterangan...';

        searchInput.setAttribute('aria-label', 'Cari transaksi barang masuk');

        searchInput.style.width = '100%';
        searchInput.style.padding = '12px';
        searchInput.style.marginBottom = '15px';
        searchInput.style.border = '1px solid #ddd';
        searchInput.style.borderRadius = '7px';

        table.parentElement.insertBefore(searchInput, table);

        searchInput.addEventListener('input', function () {
            const keyword = this.value.toLowerCase().trim();

            const rows = tbody.querySelectorAll('tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();

                row.style.display = text.includes(keyword) ? '' : 'none';
            });
        });
    }

    // ==========================================
    // CUSTOM DELETE MODAL
    // ==========================================

    let pendingDeleteForm = null;

    const modal = document.createElement('div');
    modal.id = 'delete-modal';
    modal.classList.add('custom-modal');

    const modalBox = document.createElement('div');
    modalBox.classList.add('modal-box');

    const modalTitle = document.createElement('h3');
    modalTitle.textContent = 'Konfirmasi Penghapusan';

    const modalMessage = document.createElement('p');
    modalMessage.textContent =
        'Apakah kamu yakin ingin menghapus transaksi barang masuk ini?';

    const modalActions = document.createElement('div');
    modalActions.classList.add('modal-actions');

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = 'Batal';
    cancelButton.classList.add('modal-cancel');

    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.textContent = 'Ya, Hapus';
    confirmButton.classList.add('modal-confirm');

    modalActions.append(cancelButton, confirmButton);
    modalBox.append(modalTitle, modalMessage, modalActions);
    modal.appendChild(modalBox);
    document.body.appendChild(modal);

    function openModal(form) {
        pendingDeleteForm = form;
        modal.classList.add('active');
        cancelButton.focus();
    }

    function closeModal() {
        modal.classList.remove('active');
        pendingDeleteForm = null;
    }

    cancelButton.addEventListener('click', closeModal);

    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    confirmButton.addEventListener('click', function () {
        if (!pendingDeleteForm) return;

        const form = pendingDeleteForm;

        // Mengirim form tanpa memicu event submit kedua
        closeModal();
        HTMLFormElement.prototype.submit.call(form);
    });

    // ==========================================
    // EVENT DELEGATION PADA TABEL
    // ==========================================

    if (tbody) {
        tbody.addEventListener('submit', function (event) {
            const form = event.target.closest('form[data-delete-form]');

            if (!form) return;

            event.preventDefault();
            openModal(form);
        });
    }

    // ==========================================
    // VALIDASI FORM DENGAN REGEX
    // ==========================================

    const transactionForm = document.querySelector(
        'form[data-barang-masuk-form]'
    );

    if (transactionForm) {
        const fields = [
            {
                id: 'barang_id',
                message: 'Silakan pilih barang terlebih dahulu.',
                pattern: /^[1-9]\d*$/
            },
            {
                id: 'tanggal',
                message: 'Tanggal transaksi tidak valid.',
                pattern: /^\d{4}-\d{2}-\d{2}$/
            },
            {
                id: 'jumlah',
                message: 'Jumlah harus berupa bilangan bulat lebih dari 0.',
                pattern: /^[1-9]\d*$/
            },
            {
                id: 'keterangan',
                message: 'Keterangan mengandung karakter yang tidak diizinkan.',
                pattern: /^[\p{L}\p{N}\s.,()/#&:'"-]{0,255}$/u
            }
        ];

        function validateField(field) {
            const input = transactionForm.querySelector('#' + field.id);

            if (!input) return true;

            const value = input.value.trim();
            let valid = field.pattern.test(value);

           if (field.id === 'tanggal' && valid) {
                const [year, month, day] = value.split('-').map(Number);
                const date = new Date(year, month - 1, day);

                valid =
                    date.getFullYear() === year &&
                    date.getMonth() === month - 1 &&
                    date.getDate() === day;
            }

            if (input.required && value === '') {
                valid = false;
            }

            if (field.id === 'keterangan' && value === '') {
                valid = true;
            }

            input.classList.remove('input-valid', 'input-invalid');

            let errorMessage = input.parentElement.querySelector(
                '[data-error-for="' + field.id + '"]'
            );

            if (!errorMessage) {
                errorMessage = document.createElement('small');
                errorMessage.dataset.errorFor = field.id;
                errorMessage.classList.add('field-error');
                input.insertAdjacentElement('afterend', errorMessage);
            }

            if (valid) {
                input.classList.add('input-valid');
                errorMessage.textContent = '';
            } else {
                input.classList.add('input-invalid');
                errorMessage.textContent = field.message;
            }

            return valid;
        }

        fields.forEach(field => {
            const input = transactionForm.querySelector('#' + field.id);

            if (!input) return;

            input.addEventListener('input', () => validateField(field));
            input.addEventListener('change', () => validateField(field));
        });

        transactionForm.addEventListener('submit', function (event) {
            let allValid = true;

            fields.forEach(field => {
                if (!validateField(field)) {
                    allValid = false;
                }
            });

            if (!allValid) {
                event.preventDefault();

                showToast(
                    'Periksa kembali data yang belum valid.',
                    'error'
                );

                const firstInvalid = transactionForm.querySelector(
                    '.input-invalid'
                );

                if (firstInvalid) {
                    firstInvalid.focus();
                }
            }
        });
    }
});
