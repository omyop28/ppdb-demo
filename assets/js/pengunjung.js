const STORAGE_KEY = "ppdb_data_demo";
const LAST_REG_KEY = "ppdb_last_registration";

function getData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function makeId() {
  return "PPDB-" + Date.now();
}

function getFileName(inputId) {
  const input = document.getElementById(inputId);
  return input.files && input.files[0] ? input.files[0].name : "";
}

function showLastRegistration() {
  const el = document.getElementById("lastData");
  const last = JSON.parse(localStorage.getItem(LAST_REG_KEY) || "null");

  if (!last) {
    el.innerHTML = "Belum ada data pendaftaran dari browser ini.";
    return;
  }

  el.innerHTML = `
        <strong>Nomor Pendaftaran:</strong> ${last.nomorPendaftaran}<br>
        <strong>Nama:</strong> ${last.namaLengkap}<br>
        <strong>NISN:</strong> ${last.nisn}<br>
        <strong>Jurusan:</strong> ${last.jurusan}<br>
        <strong>Status:</strong> ${last.status}<br>
        <strong>Tanggal Daftar:</strong> ${new Date(last.createdAt).toLocaleString("id-ID")}
      `;
}

document.getElementById("ppdbForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const kk = getFileName("docKK");
  const akta = getFileName("docAkta");
  const ijazah = getFileName("docIjazah");
  const pasFoto = getFileName("docPasFoto");
  const rapor = getFileName("docRapor");
  const kip = getFileName("docKip");

  if (!kk || !akta || !ijazah || !pasFoto || !rapor) {
    alert("Mohon lengkapi semua dokumen wajib.");
    return;
  }

  const data = getData();
  const nomorPendaftaran = makeId();

  const item = {
    id: nomorPendaftaran,
    nomorPendaftaran,
    createdAt: new Date().toISOString(),
    status: "Menunggu Verifikasi",
    namaLengkap: document.getElementById("namaLengkap").value,
    nisn: document.getElementById("nisn").value,
    nik: document.getElementById("nik").value,
    jenisKelamin: document.getElementById("jenisKelamin").value,
    tempatLahir: document.getElementById("tempatLahir").value,
    tanggalLahir: document.getElementById("tanggalLahir").value,
    asalSekolah: document.getElementById("asalSekolah").value,
    tahunLulus: document.getElementById("tahunLulus").value,
    jurusan: document.getElementById("jurusan").value,
    noHp: document.getElementById("noHp").value,
    namaOrtu: document.getElementById("namaOrtu").value,
    alamat: document.getElementById("alamat").value,
    dokumen: {
      kartuKeluarga: kk,
      aktaKelahiran: akta,
      ijazahSkl: ijazah,
      pasFoto: pasFoto,
      rapor: rapor,
      kipPkh: kip || "-",
    },
  };

  data.push(item);
  saveData(data);
  localStorage.setItem(LAST_REG_KEY, JSON.stringify(item));

  document.getElementById("resultBox").style.display = "block";
  document.getElementById("resultBox").innerHTML = `
        <strong>Pendaftaran berhasil dikirim.</strong><br>
        Nomor pendaftaran Anda: <strong>${nomorPendaftaran}</strong><br>
        Status awal: <strong>${item.status}</strong><br>
        Silakan hubungi pihak sekolah jika ingin verifikasi lebih lanjut.
      `;

  this.reset();
  showLastRegistration();
});

showLastRegistration();
