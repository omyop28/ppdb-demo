const STORAGE_KEY = "ppdb_data_demo";

function getData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function makeId() {
  return "PPDB-" + Date.now();
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getStatusClass(status) {
  if (status === "Diterima") return "accept";
  if (status === "Ditolak") return "reject";
  return "wait";
}

function renderStats() {
  const data = getData();
  document.getElementById("statTotal").textContent = data.length;
  document.getElementById("statWait").textContent = data.filter(
    (x) => x.status === "Menunggu Verifikasi",
  ).length;
  document.getElementById("statAccept").textContent = data.filter(
    (x) => x.status === "Diterima",
  ).length;
  document.getElementById("statReject").textContent = data.filter(
    (x) => x.status === "Ditolak",
  ).length;
}

function renderTable() {
  const tbody = document.getElementById("tableBody");
  const search = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();
  const filterStatus = document.getElementById("filterStatus").value;

  let data = getData();

  if (search) {
    data = data.filter(
      (item) =>
        (item.namaLengkap || "").toLowerCase().includes(search) ||
        (item.nisn || "").toLowerCase().includes(search) ||
        (item.nomorPendaftaran || "").toLowerCase().includes(search),
    );
  }

  if (filterStatus) {
    data = data.filter((item) => item.status === filterStatus);
  }

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty">Belum ada data pendaftar.</td></tr>`;
    renderStats();
    return;
  }

  tbody.innerHTML = data
    .map((item) => {
      const dok = item.dokumen || {};
      return `
          <tr>
            <td>
              <strong>${escapeHtml(item.nomorPendaftaran || "-")}</strong><br>
              <span class="small">NISN: ${escapeHtml(item.nisn || "-")}</span>
            </td>
            <td>
              <strong>${escapeHtml(item.namaLengkap || "-")}</strong><br>
              <span class="small">${escapeHtml(item.asalSekolah || "-")}</span><br>
              <span class="small">HP: ${escapeHtml(item.noHp || "-")}</span>
            </td>
            <td>${escapeHtml(item.jurusan || "-")}</td>
            <td>
              <span class="pill ${getStatusClass(item.status)}">${escapeHtml(item.status || "-")}</span>
            </td>
            <td>
              <ul class="doc-list">
                <li>KK: ${escapeHtml(dok.kartuKeluarga || "-")}</li>
                <li>Akta: ${escapeHtml(dok.aktaKelahiran || "-")}</li>
                <li>Ijazah/SKL: ${escapeHtml(dok.ijazahSkl || "-")}</li>
                <li>Pas Foto: ${escapeHtml(dok.pasFoto || "-")}</li>
                <li>Rapor: ${escapeHtml(dok.rapor || "-")}</li>
              </ul>
            </td>
            <td>${item.createdAt ? new Date(item.createdAt).toLocaleString("id-ID") : "-"}</td>
            <td class="action-col">
              <button class="btn btn-secondary" onclick="editData('${item.id}')">Edit</button>
              <button class="btn btn-danger" onclick="deleteData('${item.id}')">Hapus</button>
              <select onchange="changeStatus('${item.id}', this.value)">
                <option value="">Ubah Status</option>
                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                <option value="Diterima">Diterima</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </td>
          </tr>
        `;
    })
    .join("");

  renderStats();
}

function resetForm() {
  document.getElementById("adminForm").reset();
  document.getElementById("formId").value = "";
}

function editData(id) {
  const data = getData();
  const item = data.find((x) => x.id === id);
  if (!item) return;

  document.getElementById("formId").value = item.id || "";
  document.getElementById("nomorPendaftaran").value =
    item.nomorPendaftaran || "";
  document.getElementById("namaLengkap").value = item.namaLengkap || "";
  document.getElementById("nisn").value = item.nisn || "";
  document.getElementById("jurusan").value = item.jurusan || "";
  document.getElementById("asalSekolah").value = item.asalSekolah || "";
  document.getElementById("noHp").value = item.noHp || "";
  document.getElementById("namaOrtu").value = item.namaOrtu || "";
  document.getElementById("status").value =
    item.status || "Menunggu Verifikasi";
  document.getElementById("alamat").value = item.alamat || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteData(id) {
  if (!confirm("Yakin ingin menghapus data ini?")) return;
  const data = getData().filter((x) => x.id !== id);
  saveData(data);
  renderTable();
  renderStats();
  resetForm();
}

function changeStatus(id, status) {
  if (!status) return;
  const data = getData();
  const index = data.findIndex((x) => x.id === id);
  if (index === -1) return;
  data[index].status = status;
  saveData(data);
  renderTable();
}

function clearAllData() {
  if (!confirm("Semua data pendaftar akan dihapus. Lanjutkan?")) return;
  localStorage.removeItem(STORAGE_KEY);
  resetForm();
  renderTable();
  renderStats();
}

document.getElementById("adminForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const data = getData();
  const formId = document.getElementById("formId").value;
  const nomorPendaftaran =
    document.getElementById("nomorPendaftaran").value || makeId();

  const payload = {
    id: formId || nomorPendaftaran,
    nomorPendaftaran,
    createdAt: new Date().toISOString(),
    status: document.getElementById("status").value,
    namaLengkap: document.getElementById("namaLengkap").value,
    nisn: document.getElementById("nisn").value,
    jurusan: document.getElementById("jurusan").value,
    asalSekolah: document.getElementById("asalSekolah").value,
    noHp: document.getElementById("noHp").value,
    namaOrtu: document.getElementById("namaOrtu").value,
    alamat: document.getElementById("alamat").value,
    dokumen: {
      kartuKeluarga: "-",
      aktaKelahiran: "-",
      ijazahSkl: "-",
      pasFoto: "-",
      rapor: "-",
      kipPkh: "-",
    },
  };

  if (formId) {
    const index = data.findIndex((x) => x.id === formId);
    if (index !== -1) {
      payload.createdAt = data[index].createdAt || payload.createdAt;
      payload.dokumen = data[index].dokumen || payload.dokumen;
      data[index] = { ...data[index], ...payload };
    }
  } else {
    data.push(payload);
  }

  saveData(data);
  resetForm();
  renderTable();
  renderStats();
  alert("Data berhasil disimpan.");
});

document.getElementById("searchInput").addEventListener("input", renderTable);
document.getElementById("filterStatus").addEventListener("change", renderTable);

renderTable();
renderStats();
