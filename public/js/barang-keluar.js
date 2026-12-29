"use strict";

// ======================================
// 1. TOAST NOTIFICATION
// ======================================

let toastTimer;

const showToast = (message, type = "success") => {

  let toast = document.querySelector("#bk-toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "bk-toast";
    toast.classList.add("bk-toast");
    toast.setAttribute("role", "status");

    document.body.appendChild(toast);
  }

  toast.textContent = message;

  toast.classList.remove("success", "error");
  toast.classList.add(type, "show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
};
const serverMessage = document.querySelector(
  "#bk-server-message"
);

if (serverMessage) {

  if (serverMessage.dataset.success) {

    showToast(
      serverMessage.dataset.success,
      "success"
    );

  } else if (serverMessage.dataset.error) {

    showToast(
      serverMessage.dataset.error,
      "error"
    );

  }

}

// ======================================
// 2. CUSTOM MODAL DAN EVENT DELEGATION
// ======================================

const tableBody = document.querySelector("#bk-table-body");
const modal = document.querySelector("#bk-modal");
const modalMessage = document.querySelector("#bk-modal-message");
const cancelButton = document.querySelector("#bk-cancel");
const confirmButton = document.querySelector("#bk-confirm");

if (tableBody && modal) {

  let selectedForm = null;
  let triggerButton = null;

  // Membuka modal
  const openModal = (button) => {

    triggerButton = button;
    selectedForm = button.closest("form");

    modalMessage.textContent =
      `Yakin ingin menghapus transaksi ${button.dataset.nama}?`;

    modal.hidden = false;
    modal.classList.add("is-open");

    cancelButton.focus();
  };

  // Menutup modal
  const closeModal = () => {

    modal.classList.remove("is-open");
    modal.hidden = true;

    selectedForm = null;

    triggerButton?.focus();
    triggerButton = null;
  };

  // Membatalkan penghapusan
  const cancelDelete = () => {

    closeModal();

    showToast("Penghapusan dibatalkan.");
  };

  // Event Delegation pada elemen induk tabel
  tableBody.addEventListener("click", (event) => {

    const button = event.target instanceof Element
      ? event.target.closest(".bk-delete-button")
      : null;

    if (!button || !tableBody.contains(button)) return;

    event.preventDefault();

    openModal(button);
  });

  // Menangani submit formulir hapus
  tableBody.addEventListener("submit", (event) => {

    if (!event.target.matches(".bk-delete-form")) return;

    event.preventDefault();

    openModal(
      event.target.querySelector(".bk-delete-button")
    );
  });

  // Tombol batal
  cancelButton.addEventListener("click", cancelDelete);

  // Tombol konfirmasi hapus
  confirmButton.addEventListener("click", () => {

    if (!selectedForm) return;

    confirmButton.disabled = true;

    HTMLFormElement.prototype.submit.call(selectedForm);
  });

  // Menutup modal ketika area luar diklik
  modal.addEventListener("click", (event) => {

    if (event.target === modal) {
      cancelDelete();
    }
  });

  // Menutup modal menggunakan Escape
  document.addEventListener("keydown", (event) => {

    if (!modal.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      cancelDelete();
    }

    // Menjaga fokus keyboard tetap di dalam modal
    if (event.key === "Tab") {

      if (
        event.shiftKey &&
        document.activeElement === cancelButton
      ) {
        event.preventDefault();
        confirmButton.focus();

      } else if (
        !event.shiftKey &&
        document.activeElement === confirmButton
      ) {
        event.preventDefault();
        cancelButton.focus();
      }
    }
  });

}


// ======================================
// 3. LIVE SEARCH DAN LIVE COUNTER
// ======================================

const searchInput = document.querySelector("#bk-search");
const countElement = document.querySelector("#bk-count");
const emptyMessage = document.querySelector("#bk-empty");

if (searchInput && tableBody) {

  const rows = [...tableBody.querySelectorAll("tr")];

  searchInput.addEventListener("input", () => {

    const keyword = searchInput.value.toLowerCase().trim();

    let visibleCount = 0;

    rows.forEach((row) => {

      const searchable = [1, 2, 4]
        .map((i) => row.cells[i].textContent.toLowerCase())
        .join(" ");

      const matches = searchable.includes(keyword);

      row.classList.toggle("bk-hidden", !matches);

      if (matches) {
        visibleCount++;
      }
    });

    countElement.textContent =
      `${visibleCount} dari ${rows.length} transaksi`;

    emptyMessage.hidden = visibleCount !== 0;

  });

}


// ======================================
// 4. VALIDASI REGEX REAL-TIME
// ======================================

const rules = {

  barang_id: {
    pattern: /^[1-9]\d*$/,
    message: "Silakan pilih barang."
  },

  tanggal: {
    pattern: /^\d{4}-\d{2}-\d{2}$/,
    message: "Masukkan tanggal yang valid."
  },

  jumlah: {
    pattern: /^[1-9]\d*$/,
    message: "Jumlah harus bilangan bulat minimal 1."
  },

  tujuan: {
    pattern: /^(?=.*\S)[^\r\n]{1,255}$/,
    message: "Tujuan wajib diisi, maksimal 255 karakter."
  }

};


// ======================================
// 5. VALIDASI FORM TAMBAH DAN EDIT
// ======================================

document.querySelectorAll(".bk-validation-form")
  .forEach((form) => {

    // Menggunakan validasi JavaScript sendiri
    form.noValidate = true;

    let formWasValid = false;

    const fields = Object.keys(rules)
      .map((name) => form.elements.namedItem(name))
      .filter(Boolean);

    // Membuat tempat pesan validasi
    fields.forEach((field) => {

      const feedback = document.createElement("small");

      feedback.id = `bk-feedback-${field.name}`;

      feedback.classList.add("bk-feedback");

      feedback.setAttribute("aria-live", "polite");

      field.insertAdjacentElement("afterend", feedback);

      field.setAttribute(
        "aria-describedby",
        feedback.id
      );

    });

    // Memeriksa nilai menggunakan Regex
    const checkField = (field) => {

      let valid =
        rules[field.name].pattern.test(field.value.trim()) &&
        field.validity.valid;

      if (field.name === "jumlah") {

        valid =
          valid &&
          Number.isSafeInteger(Number(field.value));

      }

      return valid;
    };

    // Menampilkan indikator valid atau tidak valid
    const validateField = (field) => {

      const valid = checkField(field);

      const feedback = document.getElementById(
        `bk-feedback-${field.name}`
      );

      field.classList.toggle("bk-valid", valid);

      field.classList.toggle("bk-invalid", !valid);

      field.setAttribute("aria-invalid", String(!valid));

      feedback.classList.toggle("success", valid);

      feedback.classList.toggle("error", !valid);

      // Menggunakan textContent untuk keamanan
      feedback.textContent = valid
        ? "Input valid."
        : rules[field.name].message;

      return valid;
    };

    // Validasi saat pengguna mengisi formulir
    const handleInput = (event) => {

      const field = event.target;

      if (!fields.includes(field)) return;

      validateField(field);

      const allValid = fields.every(checkField);

      if (allValid && !formWasValid) {

        showToast(
          "Semua input valid. Data siap disimpan."
        );

      }

      formWasValid = allValid;
    };

    // Event Listener
    form.addEventListener("input", handleInput);

    form.addEventListener("change", handleInput);

    // Validasi ketika form dikirim
    form.addEventListener("submit", (event) => {

      const results = fields.map(validateField);

      const allValid = results.every(Boolean);

      if (!allValid) {

        event.preventDefault();

        showToast(
          "Periksa kembali formulir kamu.",
          "error"
        );

        fields.find((field) => !checkField(field))?.focus();

      }

    });

  });