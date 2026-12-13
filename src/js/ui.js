/*
 * ui.js
 * Mengatur antarmuka: pengisian dan penyimpanan Pengaturan, panel lipat,
 * pembacaan input artikel + metadata, serta keadaan kosong panel hasil/pratinjau.
 * Tahap 1: belum ada logika pengecekan.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  // Simpan referensi elemen setelah init().
  var el = {};

  // Keadaan pratinjau dan pendengar perubahan pengaturan (Tahap 3).
  var pratinjauLebar = "desktop";
  var hasilBarisTerakhir = null;
  var pendengarPengaturan = [];

  // Keadaan aturan tambahan per artikel (Tahap 5).
  var aturanArtikel = [];
  var pendengarRevisi = [];
  var kunciCekManual = ["gambar", "cta", "tag", "topik"];

  // Keadaan gambar, laporan, dan riwayat (Tahap 6).
  var fileGambar = [];
  var laporanTerakhir = null;
  var pendengarGambar = [];

  function $(id) {
    return document.getElementById(id);
  }

  function angka(nilai, cadangan) {
    var n = parseFloat(nilai);
    return isNaN(n) ? cadangan : n;
  }

  function ambilSemuaElemen() {
    el.modeInput = $("mode-input");
    el.teksArtikel = $("teks-artikel");

    el.keyword = $("meta-keyword");
    el.internalLink = $("meta-internal-link");
    el.namaMesin = $("meta-nama-mesin");
    el.tag = $("meta-tag");
    el.kategoriProses = $("meta-kategori-proses");
    el.kategoriWawasan = $("meta-kategori-wawasan");
    el.kategoriLain = $("meta-kategori-lain");
    el.gambarUnggulan = $("meta-gambar-unggulan");
    el.captionUnggulan = $("meta-caption-unggulan");

    el.lebarDesktop = $("set-lebar-desktop");
    el.lebarHp = $("set-lebar-hp");
    el.ukuranFont = $("set-ukuran-font");
    el.lineHeight = $("set-line-height");
    el.jenisFont = $("set-jenis-font");
    el.btnResetPengaturan = $("btn-reset-pengaturan");
    el.statusPengaturan = $("status-pengaturan");

    el.togglePengaturan = $("toggle-pengaturan");
    el.isiPengaturan = $("isi-pengaturan");

    el.aturanJenis = $("aturan-jenis");
    el.aturanPenjelasan = $("aturan-penjelasan");
    el.aturanTeks = $("aturan-teks");
    el.aturanJumlah = $("aturan-jumlah");
    el.aturanLevel = $("aturan-level");
    el.aturanKata = $("aturan-kata");
    el.aturanCatatan = $("aturan-catatan");
    el.fieldAturanTeks = $("field-aturan-teks");
    el.fieldAturanJumlah = $("field-aturan-jumlah");
    el.fieldAturanLevel = $("field-aturan-level");
    el.fieldAturanKata = $("field-aturan-kata");
    el.btnTambahAturan = $("btn-tambah-aturan");
    el.btnContohRevisi = $("btn-contoh-revisi");
    el.daftarAturanArtikel = $("daftar-aturan-artikel");
    el.statusRevisi = $("status-revisi");
    el.manualGambar = $("manual-gambar");
    el.manualCta = $("manual-cta");
    el.manualTag = $("manual-tag");
    el.manualTopik = $("manual-topik");
    el.profilNama = $("profil-nama");
    el.btnSimpanProfil = $("btn-simpan-profil");
    el.btnEksporProfil = $("btn-ekspor-profil");
    el.inputImporProfil = $("input-impor-profil");
    el.pilihProfil = $("pilih-profil");
    el.btnMuatProfil = $("btn-muat-profil");
    el.btnHapusProfil = $("btn-hapus-profil");

    el.isiHasil = $("isi-hasil");
    el.isiPratinjau = $("isi-pratinjau");
    el.btnLebarPratinjau = $("btn-lebar-pratinjau");
    el.labelLebarPratinjau = $("label-lebar-pratinjau");

    el.dropzoneGambar = $("dropzone-gambar");
    el.btnPilihGambar = $("btn-pilih-gambar");
    el.btnHapusGambar = $("btn-hapus-gambar");
    el.inputGambar = $("input-gambar");
    el.statusGambar = $("status-gambar");
    el.daftarFileGambar = $("daftar-file-gambar");

    el.alatLaporan = $("alat-laporan");
    el.btnSalinLaporan = $("btn-salin-laporan");
    el.btnUnduhTxt = $("btn-unduh-txt");
    el.btnUnduhHtml = $("btn-unduh-html");
    el.statusLaporan = $("status-laporan");
    el.daftarRiwayat = $("daftar-riwayat");
    el.btnBersihkanRiwayat = $("btn-bersihkan-riwayat");
    el.infoVersi = $("info-versi");
    el.infoBuild = $("info-build");
  }

  // ---------- Pengaturan ----------

  function statusPengaturan(pesan, gagal) {
    if (!el.statusPengaturan) {
      return;
    }
    el.statusPengaturan.textContent = pesan || "";
    el.statusPengaturan.className = "status-pesan" +
      (pesan ? (gagal ? " status-pesan--gagal" : " status-pesan--ok") : "");
  }

  function terapkanIdentitasRilis() {
    if (el.infoVersi) {
      el.infoVersi.textContent = AC.config.versi || "1.0.0";
    }
    if (el.infoBuild) {
      el.infoBuild.textContent = AC.config.tanggalBuild || "-";
    }
  }

  function muatPengaturan() {
    try {
      var teks = localStorage.getItem(AC.config.kunciPenyimpanan);
      if (!teks) {
        return;
      }
      var tersimpan = JSON.parse(teks);
      if (!tersimpan) {
        return;
      }
      if (tersimpan.lebarKolom) {
        if (typeof tersimpan.lebarKolom.desktop === "number") {
          AC.config.lebarKolom.desktop = tersimpan.lebarKolom.desktop;
        }
        if (typeof tersimpan.lebarKolom.hp === "number") {
          AC.config.lebarKolom.hp = tersimpan.lebarKolom.hp;
        }
      }
      if (tersimpan.fontArtikel) {
        if (typeof tersimpan.fontArtikel.keluarga === "string") {
          AC.config.fontArtikel.keluarga = tersimpan.fontArtikel.keluarga;
        }
        if (typeof tersimpan.fontArtikel.ukuran === "number") {
          AC.config.fontArtikel.ukuran = tersimpan.fontArtikel.ukuran;
        }
        if (typeof tersimpan.fontArtikel.lineHeight === "number") {
          AC.config.fontArtikel.lineHeight = tersimpan.fontArtikel.lineHeight;
        }
      }
    } catch (e) {
      console.warn("[Artikel Checker] Gagal memuat pengaturan:", e);
      statusPengaturan(
        "Pengaturan tersimpan tidak dapat dimuat. Tool memakai nilai default; " +
        "periksa izin penyimpanan browser.",
        true
      );
    }
  }

  function simpanPengaturan() {
    try {
      var data = {
        lebarKolom: {
          desktop: AC.config.lebarKolom.desktop,
          hp: AC.config.lebarKolom.hp
        },
        fontArtikel: {
          keluarga: AC.config.fontArtikel.keluarga,
          ukuran: AC.config.fontArtikel.ukuran,
          lineHeight: AC.config.fontArtikel.lineHeight
        }
      };
      localStorage.setItem(AC.config.kunciPenyimpanan, JSON.stringify(data));
      statusPengaturan("", false);
    } catch (e) {
      console.warn("[Artikel Checker] Gagal menyimpan pengaturan:", e);
      statusPengaturan(
        "Pengaturan tidak dapat disimpan di browser ini. Pemeriksaan tetap berjalan, " +
        "tetapi pengaturan akan kembali ke default saat halaman ditutup.",
        true
      );
    }
  }

  function terapkanPengaturanKeForm() {
    if (el.lebarDesktop) {
      el.lebarDesktop.value = AC.config.lebarKolom.desktop;
    }
    if (el.lebarHp) {
      el.lebarHp.value = AC.config.lebarKolom.hp;
    }
    if (el.ukuranFont) {
      el.ukuranFont.value = AC.config.fontArtikel.ukuran;
    }
    if (el.lineHeight) {
      el.lineHeight.value = AC.config.fontArtikel.lineHeight;
    }
    if (el.jenisFont) {
      el.jenisFont.value = AC.config.fontArtikel.keluarga;
    }
  }

  function bacaPengaturanDariForm() {
    AC.config.lebarKolom.desktop = angka(el.lebarDesktop.value, AC.config.lebarKolom.desktop);
    AC.config.lebarKolom.hp = angka(el.lebarHp.value, AC.config.lebarKolom.hp);
    AC.config.fontArtikel.ukuran = angka(el.ukuranFont.value, AC.config.fontArtikel.ukuran);
    AC.config.fontArtikel.lineHeight = angka(el.lineHeight.value, AC.config.fontArtikel.lineHeight);
    AC.config.fontArtikel.keluarga = el.jenisFont.value || AC.config.fontArtikel.keluarga;

    terapkanVariabelCss();
    simpanPengaturan();
    beritahuPerubahanPengaturan();
  }

  function terapkanVariabelCss() {
    var akar = document.documentElement.style;
    akar.setProperty("--lebar-artikel-desktop", AC.config.lebarKolom.desktop + "px");
    akar.setProperty("--lebar-artikel-hp", AC.config.lebarKolom.hp + "px");
    akar.setProperty("--font-artikel", AC.config.fontArtikel.keluarga);
    akar.setProperty("--ukuran-font-artikel", AC.config.fontArtikel.ukuran + "px");
    akar.setProperty("--line-height-artikel", String(AC.config.fontArtikel.lineHeight));

    perbaruiLabelPratinjau();
  }

  function kembalikanDefault() {
    AC.config.lebarKolom.desktop = AC.configBawaan.lebarKolom.desktop;
    AC.config.lebarKolom.hp = AC.configBawaan.lebarKolom.hp;
    AC.config.fontArtikel.keluarga = AC.configBawaan.fontArtikel.keluarga;
    AC.config.fontArtikel.ukuran = AC.configBawaan.fontArtikel.ukuran;
    AC.config.fontArtikel.lineHeight = AC.configBawaan.fontArtikel.lineHeight;

    terapkanPengaturanKeForm();
    terapkanVariabelCss();
    simpanPengaturan();
    beritahuPerubahanPengaturan();
  }

  function pasangPendengarPengaturan() {
    var daftar = [el.lebarDesktop, el.lebarHp, el.ukuranFont, el.lineHeight, el.jenisFont];
    daftar.forEach(function (input) {
      if (!input) {
        return;
      }
      input.addEventListener("input", bacaPengaturanDariForm);
      input.addEventListener("change", bacaPengaturanDariForm);
    });

    if (el.btnResetPengaturan) {
      el.btnResetPengaturan.addEventListener("click", kembalikanDefault);
    }
  }

  function pasangTogglePengaturan() {
    if (!el.togglePengaturan || !el.isiPengaturan) {
      return;
    }
    el.togglePengaturan.addEventListener("click", function () {
      var sedangTerbuka = el.togglePengaturan.getAttribute("aria-expanded") === "true";
      var terbukaBaru = !sedangTerbuka;
      el.togglePengaturan.setAttribute("aria-expanded", String(terbukaBaru));
      el.isiPengaturan.hidden = !terbukaBaru;
    });
  }

  // ---------- Input artikel + metadata ----------

  function bacaInput() {
    var tagMentah = el.tag ? el.tag.value : "";
    var daftarTag = tagMentah
      .split(/[\n,]+/)
      .map(function (t) {
        return t.trim();
      })
      .filter(function (t) {
        return t.length > 0;
      });

    var kategori = [];
    if (el.kategoriProses && el.kategoriProses.checked) {
      kategori.push("Proses");
    }
    if (el.kategoriWawasan && el.kategoriWawasan.checked) {
      kategori.push("Wawasan Produk");
    }
    var kategoriLain = el.kategoriLain ? el.kategoriLain.value.trim() : "";
    if (kategoriLain) {
      kategori
        .concat(
          kategoriLain
            .split(",")
            .map(function (k) {
              return k.trim();
            })
            .filter(function (k) {
              return k.length > 0;
            })
        )
        .forEach(function (k) {
          if (kategori.indexOf(k) === -1) {
            kategori.push(k);
          }
        });
    }

    return {
      teks: el.teksArtikel ? el.teksArtikel.value : "",
      modeInput: el.modeInput ? el.modeInput.value : "otomatis",
      metadata: {
        keyword: el.keyword ? el.keyword.value.trim() : "",
        internalLink: el.internalLink ? el.internalLink.value.trim() : "",
        namaMesin: el.namaMesin ? el.namaMesin.value.trim() : "",
        tag: daftarTag,
        kategori: kategori,
        gambarUnggulan: el.gambarUnggulan ? el.gambarUnggulan.value.trim() : "",
        captionUnggulan: el.captionUnggulan ? el.captionUnggulan.value.trim() : "",
        profilNama: el.profilNama ? el.profilNama.value.trim() : "",
        gambarFile: daftarFileUntukMeta(),
        aturanTambahan: salinData(aturanArtikel),
        cekManual: bacaCekManual()
      },
      pengaturan: {
        lebarKolom: {
          desktop: AC.config.lebarKolom.desktop,
          hp: AC.config.lebarKolom.hp
        },
        fontArtikel: {
          keluarga: AC.config.fontArtikel.keluarga,
          ukuran: AC.config.fontArtikel.ukuran,
          lineHeight: AC.config.fontArtikel.lineHeight
        }
      }
    };
  }

  function kosongkanArtikel() {
    if (el.teksArtikel) {
      el.teksArtikel.value = "";
      el.teksArtikel.focus();
    }
  }

  // ---------- Gambar artikel (Tahap 6) ----------

  function daftarFileUntukMeta() {
    var hasil = [];
    for (var i = 0; i < fileGambar.length; i++) {
      var f = fileGambar[i];
      hasil.push({
        nama: f.nama,
        ukuranKB: f.ukuranKB,
        lebar: f.lebar,
        tinggi: f.tinggi,
        tipe: f.tipe
      });
    }
    return hasil;
  }

  function statusGambar(pesan, gagal) {
    if (!el.statusGambar) {
      return;
    }
    el.statusGambar.textContent = pesan || "";
    el.statusGambar.className = "status-pesan" +
      (pesan ? (gagal ? " status-pesan--gagal" : " status-pesan--ok") : "");
  }

  function normalisasiNamaGambar(nama) {
    if (AC.gambarUtil && AC.gambarUtil.normalisasiNamaFile) {
      return AC.gambarUtil.normalisasiNamaFile(nama);
    }
    return String(nama || "").trim().toLowerCase();
  }

  function fileGambarValid(file) {
    if (!file || !file.name) {
      return false;
    }
    if (file.type && file.type.indexOf("image/") === 0) {
      return true;
    }
    return /\.(jpe?g|png|gif|webp|bmp|svg|avif)$/i.test(file.name);
  }

  function bacaPratinjau(file) {
    return new Promise(function (resolve) {
      var pembaca = new FileReader();
      pembaca.onload = function () {
        resolve(String(pembaca.result || ""));
      };
      pembaca.onerror = function () {
        resolve("");
      };
      try {
        pembaca.readAsDataURL(file);
      } catch (e) {
        resolve("");
      }
    });
  }

  function bacaSatuFileGambar(file) {
    return new Promise(function (resolve) {
      var ukuranKB = file.size / 1024;
      var tipe = file.type || "";
      var url = URL.createObjectURL(file);
      var img = new Image();
      var selesai = function (lebar, tinggi) {
        try {
          URL.revokeObjectURL(url);
        } catch (e) {
          // abaikan
        }
        bacaPratinjau(file).then(function (pratinjau) {
          resolve({
            nama: file.name,
            ukuranKB: ukuranKB,
            lebar: lebar,
            tinggi: tinggi,
            tipe: tipe,
            pratinjau: pratinjau
          });
        });
      };
      img.onload = function () {
        selesai(img.naturalWidth || img.width || null, img.naturalHeight || img.height || null);
      };
      img.onerror = function () {
        selesai(null, null);
      };
      img.src = url;
    });
  }

  function tambahFileGambar(daftarFile) {
    var masuk = [];
    for (var i = 0; i < daftarFile.length; i++) {
      if (fileGambarValid(daftarFile[i])) {
        masuk.push(daftarFile[i]);
      }
    }
    if (!masuk.length) {
      statusGambar("Tidak ada file gambar yang valid.", true);
      return;
    }
    statusGambar("Membaca " + masuk.length + " file gambar...", false);

    Promise.all(masuk.map(bacaSatuFileGambar)).then(function (hasilBaca) {
      var ditambah = 0;
      var diganti = 0;
      for (var j = 0; j < hasilBaca.length; j++) {
        var fileBaru = hasilBaca[j];
        if (!fileBaru) {
          continue;
        }
        var kunci = normalisasiNamaGambar(fileBaru.nama);
        var posisi = -1;
        for (var k = 0; k < fileGambar.length; k++) {
          if (normalisasiNamaGambar(fileGambar[k].nama) === kunci) {
            posisi = k;
            break;
          }
        }
        if (posisi === -1) {
          fileGambar.push(fileBaru);
          ditambah++;
        } else {
          fileGambar[posisi] = fileBaru;
          diganti++;
        }
      }
      renderDaftarFileGambar();
      beritahuPerubahanGambar();
      var pesan = fileGambar.length + " file gambar siap diperiksa.";
      if (diganti) {
        pesan += " " + diganti + " file diperbarui.";
      }
      if (!ditambah && !diganti) {
        pesan = "File gambar tidak berubah.";
      }
      statusGambar(pesan, false);
    }).catch(function (e) {
      statusGambar("Gagal membaca file gambar: " + e.message, true);
    });
  }

  function renderDaftarFileGambar() {
    if (!el.daftarFileGambar) {
      return;
    }
    if (el.btnHapusGambar) {
      el.btnHapusGambar.disabled = !fileGambar.length;
    }
    if (!fileGambar.length) {
      el.daftarFileGambar.innerHTML = "";
      return;
    }
    var maks = AC.config && AC.config.gambar ? AC.config.gambar.maksKB : 150;
    var html = "";
    for (var i = 0; i < fileGambar.length; i++) {
      var f = fileGambar[i];
      var besar = f.ukuranKB > maks;
      var dimensi = f.lebar && f.tinggi ? f.lebar + "×" + f.tinggi : "dimensi tidak terbaca";
      html += '<div class="file-gambar' + (besar ? " file-gambar--besar" : "") + '">';
      if (f.pratinjau) {
        html += '<img class="file-gambar__pratinjau" src="' + esc(f.pratinjau) + '" alt="" />';
      } else {
        html += '<span class="file-gambar__pratinjau file-gambar__pratinjau--kosong">?</span>';
      }
      html += '<div class="file-gambar__info">';
      html += '<div class="file-gambar__nama">' + esc(f.nama) + "</div>";
      html += '<div class="file-gambar__rinci">' + esc(AC.laporan.formatKB(f.ukuranKB)) +
        " · " + esc(dimensi) +
        (besar ? ' · <span class="file-gambar__peringatan">melebihi ' + esc(maks) + "KB</span>" : "") +
        "</div></div>";
      html += '<button type="button" class="tombol tombol--sekunder tombol--kecil" ' +
        'data-hapus-gambar="' + i + '">Hapus</button>';
      html += "</div>";
    }
    el.daftarFileGambar.innerHTML = html;
  }

  function hapusFileGambar(indeks) {
    if (isNaN(indeks) || !fileGambar[indeks]) {
      return;
    }
    fileGambar.splice(indeks, 1);
    renderDaftarFileGambar();
    beritahuPerubahanGambar();
    statusGambar(fileGambar.length ? fileGambar.length + " file gambar siap diperiksa." : "File gambar dihapus.", false);
  }

  function hapusSemuaFileGambar() {
    if (!fileGambar.length) {
      return;
    }
    fileGambar = [];
    renderDaftarFileGambar();
    beritahuPerubahanGambar();
    statusGambar("Semua file gambar dihapus.", false);
  }

  function bukaPilihGambar() {
    if (el.inputGambar) {
      el.inputGambar.value = "";
      el.inputGambar.click();
    }
  }

  function pasangPendengarGambar() {
    if (el.btnPilihGambar) {
      el.btnPilihGambar.addEventListener("click", function (e) {
        e.stopPropagation();
        bukaPilihGambar();
      });
    }
    if (el.btnHapusGambar) {
      el.btnHapusGambar.addEventListener("click", function (e) {
        e.stopPropagation();
        hapusSemuaFileGambar();
      });
    }
    if (el.inputGambar) {
      el.inputGambar.addEventListener("change", function (e) {
        var files = e.target && e.target.files ? Array.prototype.slice.call(e.target.files) : [];
        tambahFileGambar(files);
      });
    }
    if (el.daftarFileGambar) {
      el.daftarFileGambar.addEventListener("click", function (e) {
        var tombol = e.target && e.target.closest ? e.target.closest("[data-hapus-gambar]") : null;
        if (!tombol) {
          return;
        }
        hapusFileGambar(parseInt(tombol.getAttribute("data-hapus-gambar"), 10));
      });
    }
    if (!el.dropzoneGambar) {
      return;
    }
    el.dropzoneGambar.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("button,input")) {
        return;
      }
      bukaPilihGambar();
    });
    el.dropzoneGambar.addEventListener("keydown", function (e) {
      if (e.target !== el.dropzoneGambar) {
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        bukaPilihGambar();
      }
    });
    ["dragenter", "dragover"].forEach(function (nama) {
      el.dropzoneGambar.addEventListener(nama, function (e) {
        e.preventDefault();
        e.stopPropagation();
        el.dropzoneGambar.classList.add("dropzone--aktif");
      });
    });
    ["dragleave", "dragend"].forEach(function (nama) {
      el.dropzoneGambar.addEventListener(nama, function (e) {
        e.preventDefault();
        e.stopPropagation();
        el.dropzoneGambar.classList.remove("dropzone--aktif");
      });
    });
    el.dropzoneGambar.addEventListener("drop", function (e) {
      e.preventDefault();
      e.stopPropagation();
      el.dropzoneGambar.classList.remove("dropzone--aktif");
      var files = e.dataTransfer && e.dataTransfer.files
        ? Array.prototype.slice.call(e.dataTransfer.files)
        : [];
      tambahFileGambar(files);
    });
  }

  function beritahuPerubahanGambar() {
    for (var i = 0; i < pendengarGambar.length; i++) {
      try {
        pendengarGambar[i]();
      } catch (e) {
        console.warn("[Artikel Checker] Pendengar gambar gagal:", e);
      }
    }
  }

  function onGambarBerubah(fn) {
    if (typeof fn === "function") {
      pendengarGambar.push(fn);
    }
  }

  // ---------- Aturan tambahan per artikel (Tahap 5) ----------

  function salinData(nilai) {
    try {
      return JSON.parse(JSON.stringify(nilai));
    } catch (e) {
      return nilai;
    }
  }

  function infoJenisAturan(jenis) {
    var daftar = AC.jenisAturanArtikel || [];
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].jenis === jenis) {
        return daftar[i];
      }
    }
    return null;
  }

  function labelJenisAturan(jenis) {
    var info = infoJenisAturan(jenis);
    return info ? info.label : jenis;
  }

  function isiDropdownJenis() {
    if (!el.aturanJenis) {
      return;
    }
    var daftar = AC.jenisAturanArtikel || [];
    var html = "";
    for (var i = 0; i < daftar.length; i++) {
      html += '<option value="' + esc(daftar[i].jenis) + '">' + esc(daftar[i].label) + "</option>";
    }
    el.aturanJenis.innerHTML = html;
    if (!el.aturanJenis.value && daftar.length) {
      el.aturanJenis.value = daftar[0].jenis;
    }
  }

  function terapkanJenisForm() {
    if (!el.aturanJenis) {
      return;
    }
    var info = infoJenisAturan(el.aturanJenis.value);
    var butuh = info && info.butuh ? info.butuh : [];
    if (el.aturanPenjelasan) {
      el.aturanPenjelasan.textContent = info ? info.penjelasan : "";
    }
    var perluTeks = butuh.indexOf("teks") !== -1;
    var perluJumlah = butuh.indexOf("jumlah") !== -1;
    var perluLevel = butuh.indexOf("level") !== -1;
    var perluLevelOpsional = butuh.indexOf("level-opsional") !== -1;
    var perluKata = butuh.indexOf("kata") !== -1;

    if (el.fieldAturanTeks) {
      el.fieldAturanTeks.hidden = !perluTeks;
    }
    if (el.fieldAturanJumlah) {
      el.fieldAturanJumlah.hidden = !perluJumlah;
    }
    if (el.fieldAturanLevel) {
      el.fieldAturanLevel.hidden = !(perluLevel || perluLevelOpsional);
    }
    if (el.fieldAturanKata) {
      el.fieldAturanKata.hidden = !perluKata;
    }
    if (el.aturanLevel && perluLevel && !el.aturanLevel.value) {
      el.aturanLevel.value = "3";
    }
    if (el.aturanLevel && !perluLevel && !perluLevelOpsional) {
      el.aturanLevel.value = "";
    }
  }

  function idAturanBaru() {
    var maks = 0;
    for (var i = 0; i < aturanArtikel.length; i++) {
      var m = String(aturanArtikel[i].id || "").match(/(\d+)/);
      if (m) {
        maks = Math.max(maks, parseInt(m[1], 10));
      }
    }
    var nomor = maks + 1;
    return "A" + (nomor < 10 ? "0" + nomor : nomor);
  }

  function statusRevisi(pesan, gagal) {
    if (!el.statusRevisi) {
      return;
    }
    el.statusRevisi.textContent = pesan || "";
    el.statusRevisi.className = "status-pesan" + (gagal ? " status-pesan--gagal" : " status-pesan--ok");
  }

  function bacaAturanDariForm() {
    if (!el.aturanJenis) {
      return { error: "Form aturan belum siap." };
    }
    var jenis = el.aturanJenis.value;
    var info = infoJenisAturan(jenis);
    if (!info) {
      return { error: "Jenis aturan tidak dikenal." };
    }
    var butuh = info.butuh || [];
    var parameter = {};
    var teks = el.aturanTeks ? el.aturanTeks.value.trim() : "";

    if (butuh.indexOf("teks") !== -1 && !teks) {
      return { error: "Teks heading wajib diisi." };
    }
    if (teks) {
      parameter.teks = teks;
    }
    if (butuh.indexOf("jumlah") !== -1) {
      var jumlah = parseInt(el.aturanJumlah ? el.aturanJumlah.value : "", 10);
      if (isNaN(jumlah) || jumlah < 1) {
        return { error: "Jumlah minimal sub-heading harus 1 atau lebih." };
      }
      parameter.jumlah = jumlah;
    }
    if (butuh.indexOf("level") !== -1) {
      var level = parseInt(el.aturanLevel ? el.aturanLevel.value : "", 10);
      if (isNaN(level)) {
        return { error: "Level heading wajib dipilih." };
      }
      parameter.level = level;
    } else if (butuh.indexOf("level-opsional") !== -1) {
      var levelOpsional = parseInt(el.aturanLevel ? el.aturanLevel.value : "", 10);
      if (!isNaN(levelOpsional)) {
        parameter.level = levelOpsional;
      }
    }
    if (butuh.indexOf("kata") !== -1) {
      var mentah = el.aturanKata ? el.aturanKata.value : "";
      var kata = mentah
        .split(/[\n,;]+/)
        .map(function (k) {
          return k.trim();
        })
        .filter(function (k) {
          return k.length > 0;
        });
      if (!kata.length) {
        return { error: "Daftar kata keyword wajib diisi." };
      }
      parameter.kata = kata;
    }

    return {
      definisi: {
        id: idAturanBaru(),
        jenis: jenis,
        parameter: parameter,
        catatan: el.aturanCatatan ? el.aturanCatatan.value.trim() : "",
        aktif: true
      }
    };
  }

  function tambahAturanDariForm() {
    var hasil = bacaAturanDariForm();
    if (hasil.error) {
      statusRevisi(hasil.error, true);
      return;
    }
    aturanArtikel.push(hasil.definisi);
    renderDaftarAturan();
    if (el.aturanTeks) {
      el.aturanTeks.value = "";
    }
    if (el.aturanJumlah) {
      el.aturanJumlah.value = "1";
    }
    if (el.aturanLevel && el.aturanLevel.value && infoJenisAturan(el.aturanJenis.value).butuh.indexOf("level") !== -1) {
      el.aturanLevel.value = "3";
    } else if (el.aturanLevel) {
      el.aturanLevel.value = "";
    }
    if (el.aturanKata) {
      el.aturanKata.value = "";
    }
    if (el.aturanCatatan) {
      el.aturanCatatan.value = "";
    }
    statusRevisi("Aturan ditambahkan.", false);
    beritahuPerubahanRevisi();
  }

  function ringkasParameter(def) {
    var p = (def && def.parameter) || {};
    var bagian = [];
    if (p.teks) {
      bagian.push('Heading: "' + p.teks + '"');
    }
    if (p.jumlah) {
      bagian.push("Minimal " + p.jumlah + " sub-heading");
    }
    if (p.level) {
      bagian.push("Level H" + p.level);
    }
    if (p.kata) {
      bagian.push("Kata: " + (Array.isArray(p.kata) ? p.kata.join(", ") : p.kata));
    }
    return bagian.join(" · ");
  }

  function renderDaftarAturan() {
    if (!el.daftarAturanArtikel) {
      return;
    }
    if (!aturanArtikel.length) {
      el.daftarAturanArtikel.innerHTML =
        '<p class="catatan-kecil">Belum ada aturan tambahan untuk artikel ini.</p>';
      return;
    }
    var html = "";
    for (var i = 0; i < aturanArtikel.length; i++) {
      var def = aturanArtikel[i] || {};
      var aktif = def.aktif !== false;
      var label = labelJenisAturan(def.jenis);
      html += '<div class="aturan-item' + (aktif ? "" : " aturan-item--nonaktif") + '">';
      html += '<div class="aturan-item__utama">';
      html += '<label class="checkbox aturan-item__aktif">';
      html += '<input type="checkbox" data-aksi="aktif" data-indeks="' + i + '"' +
        (aktif ? " checked" : "") + " />";
      html += "<span>" + esc(label) + "</span></label>";
      html += '<div class="aturan-item__rinci">' + esc(ringkasParameter(def) || "Tanpa parameter") + "</div>";
      if (def.catatan) {
        html += '<div class="aturan-item__catatan">Catatan: ' + esc(def.catatan) + "</div>";
      }
      html += "</div>";
      html += '<button type="button" class="tombol tombol--sekunder tombol--kecil" ' +
        'data-aksi="hapus" data-indeks="' + i + '">Hapus</button>';
      html += "</div>";
    }
    el.daftarAturanArtikel.innerHTML = html;
  }

  function pasangAksiDaftarAturan() {
    if (!el.daftarAturanArtikel) {
      return;
    }
    el.daftarAturanArtikel.addEventListener("click", function (e) {
      var tombol = e.target && e.target.closest ? e.target.closest('[data-aksi="hapus"]') : null;
      if (!tombol) {
        return;
      }
      var indeks = parseInt(tombol.getAttribute("data-indeks"), 10);
      if (isNaN(indeks) || !aturanArtikel[indeks]) {
        return;
      }
      aturanArtikel.splice(indeks, 1);
      renderDaftarAturan();
      statusRevisi("Aturan dihapus.", false);
      beritahuPerubahanRevisi();
    });
    el.daftarAturanArtikel.addEventListener("change", function (e) {
      var input = e.target;
      if (!input || input.getAttribute("data-aksi") !== "aktif") {
        return;
      }
      var indeks = parseInt(input.getAttribute("data-indeks"), 10);
      if (isNaN(indeks) || !aturanArtikel[indeks]) {
        return;
      }
      aturanArtikel[indeks].aktif = !!input.checked;
      renderDaftarAturan();
      beritahuPerubahanRevisi();
    });
  }

  function masukkanContohRevisi() {
    aturanArtikel = [
      {
        id: "A01",
        jenis: "heading-minimal-subheading",
        parameter: { teks: "Kelebihan Mesin Perontok Padi", jumlah: 7 },
        catatan: "Revisi Abshoor",
        aktif: true
      },
      {
        id: "A02",
        jenis: "heading-tanpa-list",
        parameter: { teks: "Siapa yang Cocok Menggunakan Mesin Perontok Padi" },
        catatan: "",
        aktif: true
      },
      {
        id: "A03",
        jenis: "heading-tanpa-list",
        parameter: { teks: "Tips Memilih Mesin Perontok Padi" },
        catatan: "",
        aktif: true
      },
      {
        id: "A04",
        jenis: "heading-tidak-boleh-ada",
        parameter: { teks: "Power Thresher Rumah Mesin, Solusi Perontokan Cepat dan Hemat" },
        catatan: "",
        aktif: true
      },
      {
        id: "A05",
        jenis: "heading-harus-level",
        parameter: { teks: "Rekomendasi Mesin Perontok Padi untuk Usaha Tani", level: 3 },
        catatan: "",
        aktif: true
      },
      {
        id: "A06",
        jenis: "heading-harus-level",
        parameter: { teks: "Video Mesin Perontok Padi Rumah Mesin", level: 3 },
        catatan: "",
        aktif: true
      },
      {
        id: "A07",
        jenis: "kata-harus-ada-di-heading",
        parameter: { kata: ["kelebihan", "mesin", "perontok", "padi"] },
        catatan: "",
        aktif: true
      }
    ];
    if (el.keyword) {
      el.keyword.value = "kelebihan mesin perontok padi";
    }
    if (el.profilNama && !el.profilNama.value.trim()) {
      el.profilNama.value = "Mesin Perontok Padi";
    }
    renderDaftarAturan();
    statusRevisi("Contoh revisi Mesin Perontok Padi dimasukkan.", false);
    beritahuPerubahanRevisi();
  }

  function bacaCekManual() {
    return {
      gambar: !!(el.manualGambar && el.manualGambar.checked),
      cta: !!(el.manualCta && el.manualCta.checked),
      tag: !!(el.manualTag && el.manualTag.checked),
      topik: !!(el.manualTopik && el.manualTopik.checked)
    };
  }

  function isiCekManual(nilai) {
    nilai = nilai || {};
    if (el.manualGambar) {
      el.manualGambar.checked = !!nilai.gambar;
    }
    if (el.manualCta) {
      el.manualCta.checked = !!nilai.cta;
    }
    if (el.manualTag) {
      el.manualTag.checked = !!nilai.tag;
    }
    if (el.manualTopik) {
      el.manualTopik.checked = !!nilai.topik;
    }
  }

  function terapkanMetadataKeForm(meta) {
    meta = meta || {};
    if (el.keyword) {
      el.keyword.value = meta.keyword || "";
    }
    if (el.internalLink) {
      el.internalLink.value = meta.internalLink || "";
    }
    if (el.namaMesin) {
      el.namaMesin.value = meta.namaMesin || "";
    }
    if (el.tag) {
      el.tag.value = Array.isArray(meta.tag) ? meta.tag.join(", ") : (meta.tag || "");
    }
    var kategori = Array.isArray(meta.kategori) ? meta.kategori : [];
    if (el.kategoriProses) {
      el.kategoriProses.checked = kategori.indexOf("Proses") !== -1;
    }
    if (el.kategoriWawasan) {
      el.kategoriWawasan.checked = kategori.indexOf("Wawasan Produk") !== -1;
    }
    if (el.kategoriLain) {
      el.kategoriLain.value = kategori.filter(function (k) {
        return k !== "Proses" && k !== "Wawasan Produk";
      }).join(", ");
    }
    if (el.gambarUnggulan) {
      el.gambarUnggulan.value = meta.gambarUnggulan || "";
    }
    if (el.captionUnggulan) {
      el.captionUnggulan.value = meta.captionUnggulan || "";
    }
  }

  function kunciNama(nama) {
    return String(nama || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function bacaProfilTersimpan() {
    try {
      var mentah = localStorage.getItem(AC.config.kunciProfil);
      if (!mentah) {
        return [];
      }
      var data = JSON.parse(mentah);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      console.warn("[Artikel Checker] Gagal memuat profil:", e);
      return [];
    }
  }

  function simpanProfilTersimpan(daftar) {
    try {
      localStorage.setItem(AC.config.kunciProfil, JSON.stringify(daftar));
      return true;
    } catch (e) {
      console.warn("[Artikel Checker] Gagal menyimpan profil:", e);
      return false;
    }
  }

  function segarkanDropdownProfil(pilihNama) {
    if (!el.pilihProfil) {
      return;
    }
    var daftar = bacaProfilTersimpan();
    var nilai = pilihNama || el.pilihProfil.value;
    var html = "";
    if (!daftar.length) {
      html = '<option value="">(belum ada profil)</option>';
    } else {
      for (var i = 0; i < daftar.length; i++) {
        var nama = daftar[i] && daftar[i].nama ? daftar[i].nama : "";
        if (!nama) {
          continue;
        }
        html += '<option value="' + esc(nama) + '">' + esc(nama) + "</option>";
      }
    }
    el.pilihProfil.innerHTML = html;
    if (nilai) {
      for (var j = 0; j < daftar.length; j++) {
        if (daftar[j].nama === nilai) {
          el.pilihProfil.value = nilai;
          break;
        }
      }
    }
  }

  function simpanProfilSaatIni() {
    var nama = el.profilNama ? el.profilNama.value.trim() : "";
    if (!nama) {
      statusRevisi("Nama profil wajib diisi.", true);
      return;
    }
    var input = bacaInput();
    var metadataProfil = salinData(input.metadata);
    delete metadataProfil.aturanTambahan;
    delete metadataProfil.cekManual;
    delete metadataProfil.gambarFile;
    delete metadataProfil.profilNama;
    var profil = {
      nama: nama,
      metadata: metadataProfil,
      aturan: salinData(aturanArtikel),
      cekManual: bacaCekManual(),
      diperbarui: new Date().toISOString()
    };
    var daftar = bacaProfilTersimpan();
    var kunci = kunciNama(nama);
    var posisi = -1;
    for (var i = 0; i < daftar.length; i++) {
      if (kunciNama(daftar[i].nama) === kunci) {
        posisi = i;
        break;
      }
    }
    if (posisi === -1) {
      daftar.push(profil);
    } else {
      daftar[posisi] = profil;
    }
    if (!simpanProfilTersimpan(daftar)) {
      statusRevisi("Profil gagal disimpan (penyimpanan penuh atau diblokir).", true);
      return;
    }
    segarkanDropdownProfil(nama);
    statusRevisi("Profil \"" + nama + "\" disimpan.", false);
  }

  function muatProfilTerpilih() {
    var nama = el.pilihProfil ? el.pilihProfil.value : "";
    if (!nama) {
      statusRevisi("Pilih profil yang ingin dimuat.", true);
      return;
    }
    var daftar = bacaProfilTersimpan();
    var profil = null;
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i] && daftar[i].nama === nama) {
        profil = daftar[i];
        break;
      }
    }
    if (!profil) {
      statusRevisi("Profil tidak ditemukan.", true);
      segarkanDropdownProfil();
      return;
    }
    terapkanMetadataKeForm(profil.metadata || {});
    aturanArtikel = Array.isArray(profil.aturan) ? salinData(profil.aturan) : [];
    isiCekManual(profil.cekManual || {});
    if (el.profilNama) {
      el.profilNama.value = profil.nama;
    }
    renderDaftarAturan();
    segarkanDropdownProfil(profil.nama);
    statusRevisi("Profil \"" + profil.nama + "\" dimuat.", false);
    beritahuPerubahanRevisi();
  }

  function hapusProfilTerpilih() {
    var nama = el.pilihProfil ? el.pilihProfil.value : "";
    if (!nama) {
      statusRevisi("Pilih profil yang ingin dihapus.", true);
      return;
    }
    if (typeof window.confirm === "function" && !window.confirm('Hapus profil "' + nama + '"?')) {
      return;
    }
    var daftar = bacaProfilTersimpan().filter(function (p) {
      return !p || p.nama !== nama;
    });
    if (!simpanProfilTersimpan(daftar)) {
      statusRevisi("Profil gagal dihapus dari penyimpanan.", true);
      return;
    }
    segarkanDropdownProfil();
    statusRevisi("Profil \"" + nama + "\" dihapus.", false);
  }

  function eksporProfil() {
    var daftar = bacaProfilTersimpan();
    if (!daftar.length) {
      statusRevisi("Belum ada profil untuk diekspor.", true);
      return;
    }
    var data = {
      versi: 1,
      diekspor: new Date().toISOString(),
      profil: daftar
    };
    try {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var tautan = document.createElement("a");
      tautan.href = url;
      tautan.download = "profil-artikel-checker.json";
      document.body.appendChild(tautan);
      tautan.click();
      document.body.removeChild(tautan);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      statusRevisi("Profil diekspor sebagai JSON.", false);
    } catch (e) {
      statusRevisi("Gagal mengekspor profil: " + e.message, true);
    }
  }

  function imporProfil(file) {
    if (!file) {
      return;
    }
    var pembaca = new FileReader();
    pembaca.onload = function () {
      try {
        var data = JSON.parse(String(pembaca.result || ""));
        var masuk = Array.isArray(data) ? data : (data && Array.isArray(data.profil) ? data.profil : [data]);
        var daftar = bacaProfilTersimpan();
        var jumlah = 0;
        for (var i = 0; i < masuk.length; i++) {
          var p = masuk[i];
          if (!p || typeof p.nama !== "string" || !p.nama.trim()) {
            continue;
          }
          var profil = {
            nama: p.nama.trim(),
            metadata: p.metadata && typeof p.metadata === "object" ? p.metadata : {},
            aturan: Array.isArray(p.aturan) ? p.aturan : [],
            cekManual: p.cekManual && typeof p.cekManual === "object" ? p.cekManual : {},
            diperbarui: p.diperbarui || new Date().toISOString()
          };
          var kunci = kunciNama(profil.nama);
          var posisi = -1;
          for (var j = 0; j < daftar.length; j++) {
            if (kunciNama(daftar[j].nama) === kunci) {
              posisi = j;
              break;
            }
          }
          if (posisi === -1) {
            daftar.push(profil);
          } else {
            daftar[posisi] = profil;
          }
          jumlah++;
        }
        if (!jumlah) {
          statusRevisi("Tidak ada profil valid di file JSON.", true);
          return;
        }
        if (!simpanProfilTersimpan(daftar)) {
          statusRevisi("Profil gagal disimpan ke penyimpanan.", true);
          return;
        }
        segarkanDropdownProfil();
        statusRevisi(jumlah + " profil diimpor.", false);
      } catch (e) {
        statusRevisi("File JSON tidak valid: " + e.message, true);
      } finally {
        if (el.inputImporProfil) {
          el.inputImporProfil.value = "";
        }
      }
    };
    pembaca.onerror = function () {
      statusRevisi("Gagal membaca file JSON.", true);
      if (el.inputImporProfil) {
        el.inputImporProfil.value = "";
      }
    };
    pembaca.readAsText(file, "utf-8");
  }

  function beritahuPerubahanRevisi() {
    for (var i = 0; i < pendengarRevisi.length; i++) {
      try {
        pendengarRevisi[i]();
      } catch (e) {
        console.warn("[Artikel Checker] Pendengar revisi gagal:", e);
      }
    }
  }

  function onRevisiBerubah(fn) {
    if (typeof fn === "function") {
      pendengarRevisi.push(fn);
    }
  }

  function pasangPendengarRevisi() {
    if (el.aturanJenis) {
      el.aturanJenis.addEventListener("change", terapkanJenisForm);
    }
    if (el.btnTambahAturan) {
      el.btnTambahAturan.addEventListener("click", tambahAturanDariForm);
    }
    if (el.btnContohRevisi) {
      el.btnContohRevisi.addEventListener("click", masukkanContohRevisi);
    }
    pasangAksiDaftarAturan();

    [el.manualGambar, el.manualCta, el.manualTag, el.manualTopik].forEach(function (input) {
      if (input) {
        input.addEventListener("change", beritahuPerubahanRevisi);
      }
    });

    if (el.btnSimpanProfil) {
      el.btnSimpanProfil.addEventListener("click", simpanProfilSaatIni);
    }
    if (el.btnMuatProfil) {
      el.btnMuatProfil.addEventListener("click", muatProfilTerpilih);
    }
    if (el.btnHapusProfil) {
      el.btnHapusProfil.addEventListener("click", hapusProfilTerpilih);
    }
    if (el.btnEksporProfil) {
      el.btnEksporProfil.addEventListener("click", eksporProfil);
    }
    if (el.inputImporProfil) {
      el.inputImporProfil.addEventListener("change", function (e) {
        var file = e.target && e.target.files ? e.target.files[0] : null;
        imporProfil(file);
      });
    }
  }

  // ---------- Tampilan hasil sementara (Tahap 2) ----------

  function esc(nilai) {
    return String(nilai).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tampilkanPesan(pesan) {
    if (!el.isiHasil) {
      return;
    }
    laporanTerakhir = null;
    perbaruiAlatLaporan(false);
    el.isiHasil.className = "kosong";
    el.isiHasil.textContent = pesan;
  }

  // ---------- Tampilan hasil pengukuran baris (Tahap 3) ----------

  function formatEfektif(nilai) {
    if (typeof nilai !== "number" || !isFinite(nilai) || nilai <= 0) {
      return "–";
    }
    return nilai.toFixed(1);
  }

  function labelStatus(status) {
    if (status === "terlalu-pendek") {
      return "terlalu pendek";
    }
    if (status === "terlalu-panjang") {
      return "terlalu panjang";
    }
    if (status === "lewati") {
      return "dilewati";
    }
    return "ok";
  }

  function kelasStatus(status) {
    if (status === "terlalu-pendek" || status === "terlalu-panjang") {
      return "lencana--gagal";
    }
    if (status === "lewati") {
      return "lencana--lewati";
    }
    return "lencana--ok";
  }

  function lencanaStatus(awalan, status) {
    return (
      '<span class="lencana ' + kelasStatus(status) + '">' +
      esc(awalan + ": " + labelStatus(status)) +
      "</span>"
    );
  }

  function kartuRingkasan(label, jumlah) {
    var kelas = jumlah > 0 ? "ringkasan-kartu--masalah" : "ringkasan-kartu--aman";
    return (
      '<div class="ringkasan-kartu ' + kelas + '">' +
      '<span class="ringkasan-kartu__label">' + esc(label) + "</span>" +
      '<span class="ringkasan-kartu__angka">' + esc(jumlah) + "</span>" +
      "</div>"
    );
  }

  function labelMasalah(item) {
    var min = hasilBarisTerakhir ? hasilBarisTerakhir.minBaris : AC.config.minBaris;
    var maks = hasilBarisTerakhir ? hasilBarisTerakhir.maksBaris : AC.config.maksBaris;
    var bagian = [];

    if (item.desktop) {
      if (item.desktop.status === "terlalu-pendek") {
        bagian.push(item.desktop.n + " baris (min " + min + ")");
      } else if (item.desktop.status === "terlalu-panjang") {
        bagian.push(formatEfektif(item.desktop.barisEfektif) + " baris (maks " + maks + ")");
      }
    }
    if (item.hp) {
      if (item.hp.status === "terlalu-pendek") {
        bagian.push("HP " + item.hp.n + " baris (min " + min + ")");
      } else if (item.hp.status === "terlalu-panjang") {
        bagian.push("HP " + formatEfektif(item.hp.barisEfektif) + " baris (maks " + maks + ")");
      }
    }
    return bagian.join("; ");
  }

  function sumberLokal(nilai) {
    return /^(data:|blob:)/i.test(String(nilai || "").trim());
  }

  function sanitasiPratinjau(root) {
    var buang = root.querySelectorAll(
      "script,style,noscript,template,link,meta,iframe,embed,object,video,audio,source,track"
    );
    for (var i = 0; i < buang.length; i++) {
      if (buang[i].parentNode) {
        buang[i].parentNode.removeChild(buang[i]);
      }
    }

    var semua = root.querySelectorAll("*");
    for (var j = 0; j < semua.length; j++) {
      var elemen = semua[j];
      var atribut = elemen.attributes;
      for (var a = atribut.length - 1; a >= 0; a--) {
        var nama = atribut[a].name.toLowerCase();
        var nilai = atribut[a].value || "";
        if (nama.indexOf("on") === 0) {
          elemen.removeAttribute(atribut[a].name);
          continue;
        }
        if ((nama === "href" || nama === "src" || nama === "xlink:href") &&
            /^\s*javascript:/i.test(nilai)) {
          elemen.removeAttribute(atribut[a].name);
          continue;
        }
        if (nama === "style" && /url\s*\(/i.test(nilai)) {
          elemen.removeAttribute(atribut[a].name);
        }
      }

      if (elemen.tagName === "IMG") {
        var src = elemen.getAttribute("src") || "";
        if (src && !sumberLokal(src)) {
          elemen.removeAttribute("src");
          elemen.classList.add("gambar-pratinjau--luar");
        }
        if (elemen.hasAttribute("srcset")) {
          elemen.removeAttribute("srcset");
        }
      }
    }
  }

  function perbaruiLabelPratinjau() {
    if (el.labelLebarPratinjau) {
      var lebar = pratinjauLebar === "hp" ? AC.config.lebarKolom.hp : AC.config.lebarKolom.desktop;
      var nama = pratinjauLebar === "hp" ? "HP" : "desktop";
      el.labelLebarPratinjau.textContent = "Lebar " + nama + " (" + lebar + " px)";
    }
    if (el.btnLebarPratinjau) {
      el.btnLebarPratinjau.textContent =
        pratinjauLebar === "hp" ? "Lihat lebar desktop" : "Lihat lebar HP";
    }
  }

  function tampilkanPratinjau(artikel, hasilBaris) {
    if (!el.isiPratinjau) {
      return;
    }
    hasilBarisTerakhir = hasilBaris;

    // Salin DOM hasil parse lalu bersihkan agar aman ditampilkan.
    var klon = artikel.dom.cloneNode(true);
    sanitasiPratinjau(klon);

    // Tandai tiap <p> dengan indeks paragraf dari parser (urutan dokumen sama).
    var daftarP = klon.querySelectorAll("p");
    for (var i = 0; i < daftarP.length && i < artikel.paragraf.length; i++) {
      daftarP[i].setAttribute("data-p", String(artikel.paragraf[i].indeks));
    }

    var peta = {};
    var daftarHasil = hasilBaris.paragraf || [];
    for (var j = 0; j < daftarHasil.length; j++) {
      peta[daftarHasil[j].indeks] = daftarHasil[j];
    }

    var wadah = document.createElement("div");
    wadah.className = "pratinjau-wadah";

    var div = document.createElement("div");
    div.className = "pratinjau-artikel" + (pratinjauLebar === "hp" ? " pratinjau-artikel--hp" : "");
    div.innerHTML = klon.innerHTML;

    // Tandai paragraf bermasalah dan sisipkan label kecil di atasnya.
    var parasPratinjau = div.querySelectorAll("p[data-p]");
    for (var k = 0; k < parasPratinjau.length; k++) {
      var pEl = parasPratinjau[k];
      var indeks = parseInt(pEl.getAttribute("data-p"), 10);
      var item = peta[indeks];
      if (!item || !item.masalah) {
        continue;
      }
      pEl.classList.add("paragraf--masalah");
      var label = document.createElement("span");
      label.className = "label-masalah";
      label.textContent = "P" + indeks + ": " + labelMasalah(item);
      if (pEl.parentNode) {
        pEl.parentNode.insertBefore(label, pEl);
      }
    }

    wadah.appendChild(div);
    el.isiPratinjau.className = "";
    el.isiPratinjau.innerHTML = "";
    el.isiPratinjau.appendChild(wadah);

    if (el.btnLebarPratinjau) {
      el.btnLebarPratinjau.disabled = false;
    }
    perbaruiLabelPratinjau();
  }

  function gulirKeParagraf(indeks) {
    if (!el.isiPratinjau) {
      return;
    }
    var target = el.isiPratinjau.querySelector('[data-p="' + indeks + '"]');
    if (!target) {
      return;
    }
    if (typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    target.classList.add("paragraf--sorot");
    window.setTimeout(function () {
      target.classList.remove("paragraf--sorot");
    }, 1600);
  }

  // ---------- Tampilan hasil aturan (Tahap 4) ----------

  function labelAturanStatus(status) {
    var peta = {
      lulus: "LULUS",
      gagal: "GAGAL",
      peringatan: "PERINGATAN",
      lewati: "DILEWATI"
    };
    return peta[status] || "DILEWATI";
  }

  function kelasAturanStatus(status) {
    if (status === "gagal") {
      return "gagal";
    }
    if (status === "peringatan") {
      return "peringatan";
    }
    if (status === "lulus") {
      return "lulus";
    }
    return "lewati";
  }

  function statusUrut(status) {
    if (status === "gagal") {
      return 0;
    }
    if (status === "peringatan") {
      return 1;
    }
    if (status === "lewati") {
      return 2;
    }
    return 3;
  }

  function kartuHitungAturan(label, jumlah, kelas) {
    return (
      '<div class="ringkasan-kartu ringkasan-kartu--' + kelas + '">' +
      '<span class="ringkasan-kartu__label">' + esc(label) + "</span>" +
      '<span class="ringkasan-kartu__angka">' + esc(jumlah) + "</span>" +
      "</div>"
    );
  }

  function buatKartuAturan(item) {
    var kelas = kelasAturanStatus(item.status);
    var html = '<details class="aturan-kartu aturan-kartu--' + kelas + '"' +
      (item.status === "gagal" ? " open" : "") + ">";
    html += '<summary class="aturan-kartu__kepala">';
    html += '<span class="status-lencana status-lencana--' + kelas + '">' +
      labelAturanStatus(item.status) + "</span>";
    html += '<span class="aturan-kartu__id">' + esc(item.id) + "</span>";
    html += '<span class="aturan-kartu__nama">' + esc(item.nama) + "</span>";
    if (item.diff === "diperbaiki") {
      html += '<span class="diff-lencana diff-lencana--diperbaiki">Sudah diperbaiki</span>';
    } else if (item.diff === "baru") {
      html += '<span class="diff-lencana diff-lencana--baru">Baru</span>';
    }
    html += '<span class="aturan-kartu__ringkas">' + esc(item.ringkasan || "") + "</span>";
    if (item.catatan) {
      html += '<span class="aturan-kartu__catatan">Catatan: ' + esc(item.catatan) + "</span>";
    }
    html += "</summary>";
    html += '<div class="aturan-kartu__isi">';

    var detail = item.detail || [];
    if (detail.length) {
      html += '<ul class="aturan-detail">';
      for (var i = 0; i < detail.length; i++) {
        var d = detail[i] || {};
        var lokasi = d.lokasi || item.id;
        html += '<li class="aturan-detail__item">';
        if (d.gulirParagraf) {
          html += '<div class="aturan-detail__lokasi"><button type="button" class="tautan-paragraf" data-gulir-p="' +
            d.gulirParagraf + '">' + esc(lokasi) + "</button></div>";
        } else {
          html += '<div class="aturan-detail__lokasi">' + esc(lokasi) + "</div>";
        }
        if (d.pesan) {
          html += '<div class="aturan-detail__pesan">' + esc(d.pesan) + "</div>";
        }
        if (d.saran) {
          html += '<div class="aturan-detail__saran">Saran: ' + esc(d.saran) + "</div>";
        }
        html += "</li>";
      }
      html += "</ul>";
    } else {
      html += '<p class="aturan-kartu__kosong">Tidak ada detail masalah.</p>';
    }

    if (item.checklist && item.checklist.length) {
      html += '<div class="aturan-checklist">';
      html += '<div class="aturan-checklist__judul">Checklist manual</div>';
      for (var j = 0; j < item.checklist.length; j++) {
        html += '<label><input type="checkbox" /> <span>' + esc(item.checklist[j]) + "</span></label>";
      }
      html += "</div>";
    }

    html += "</div></details>";
    return html;
  }

  function buatDaftarKartu(daftar, kelasTambahan) {
    if (!daftar || !daftar.length) {
      return "";
    }
    var urut = [];
    for (var i = 0; i < daftar.length; i++) {
      urut.push({ item: daftar[i], posisi: i });
    }
    urut.sort(function (a, b) {
      var beda = statusUrut(a.item.status) - statusUrut(b.item.status);
      return beda !== 0 ? beda : a.posisi - b.posisi;
    });
    var html = '<div class="aturan-daftar' + (kelasTambahan ? " " + kelasTambahan : "") + '">';
    for (var j = 0; j < urut.length; j++) {
      html += buatKartuAturan(urut[j].item);
    }
    html += "</div>";
    return html;
  }

  function labelCekManual(kunci) {
    var peta = {
      gambar: "Gambar unggulan + watermark RM",
      cta: "Isi CTA menarik",
      tag: "Tag relevan",
      topik: "Topik tidak melebar"
    };
    return peta[kunci] || kunci;
  }

  function ringkasanCekManual(meta) {
    var nilai = meta && meta.cekManual;
    var ada = !!(nilai && typeof nilai === "object");
    var terisi = 0;
    for (var i = 0; i < kunciCekManual.length; i++) {
      if (nilai && nilai[kunciCekManual[i]]) {
        terisi++;
      }
    }
    return {
      ada: ada,
      nilai: nilai || {},
      total: kunciCekManual.length,
      terisi: terisi,
      lengkap: !ada || terisi === kunciCekManual.length
    };
  }

  function buatCekManualRingkas(cek) {
    if (!cek.ada) {
      return "";
    }
    var html = '<div class="cek-manual-status ' +
      (cek.lengkap ? "cek-manual-status--lengkap" : "cek-manual-status--kurang") + '">';
    html += '<div class="cek-manual-status__judul">Cek manual: ' +
      esc(cek.terisi) + "/" + esc(cek.total) + " terisi</div>";
    html += '<div class="cek-manual-status__daftar">';
    for (var i = 0; i < kunciCekManual.length; i++) {
      var kunci = kunciCekManual[i];
      var terisi = !!cek.nilai[kunci];
      html += '<span class="cek-manual-status__item ' +
        (terisi ? "cek-manual-status__item--ok" : "cek-manual-status__item--kurang") + '">' +
        (terisi ? "Sudah: " : "Belum: ") + esc(labelCekManual(kunci)) + "</span>";
    }
    html += "</div>";
    html += '<p class="catatan-kecil">Centang "Cek manual" di panel "Revisi untuk Artikel Ini".</p>';
    html += "</div>";
    return html;
  }

  // ---------- Laporan, riwayat, dan tabel gambar (Tahap 6) ----------

  function statusLaporan(pesan, gagal) {
    if (!el.statusLaporan) {
      return;
    }
    el.statusLaporan.textContent = pesan || "";
    el.statusLaporan.className = "status-pesan" +
      (pesan ? (gagal ? " status-pesan--gagal" : " status-pesan--ok") : "");
  }

  function perbaruiAlatLaporan(aktif) {
    if (el.alatLaporan) {
      el.alatLaporan.hidden = !aktif;
    }
    if (!aktif) {
      statusLaporan("", false);
    }
  }

  function petaStatusRiwayat(entri) {
    var peta = {};
    if (!entri || !Array.isArray(entri.aturan)) {
      return peta;
    }
    for (var i = 0; i < entri.aturan.length; i++) {
      var aturan = entri.aturan[i];
      if (aturan && aturan.id) {
        peta[aturan.id] = aturan.status;
      }
    }
    return peta;
  }

  function hitungDiff(sebelum, hasilAturan) {
    var diff = {};
    var lama = petaStatusRiwayat(sebelum);
    for (var i = 0; i < hasilAturan.length; i++) {
      var item = hasilAturan[i];
      if (!item || !item.id) {
        continue;
      }
      var sekarang = item.status;
      if (lama[item.id] === "gagal" && sekarang === "lulus") {
        diff[item.id] = "diperbaiki";
      } else if (
        (sekarang === "gagal" || sekarang === "peringatan") &&
        (!Object.prototype.hasOwnProperty.call(lama, item.id) ||
          lama[item.id] === "lulus" ||
          lama[item.id] === "lewati")
      ) {
        diff[item.id] = "baru";
      }
    }
    return diff;
  }

  function labelDelta(nilai, nama) {
    if (!nilai) {
      return "";
    }
    var kelas = nilai < 0 ? "riwayat-delta--turun" : "riwayat-delta--naik";
    var teks = (nilai > 0 ? "+" : "") + nilai + " " + nama;
    return '<span class="riwayat-delta ' + kelas + '">' + esc(teks) + "</span>";
  }

  function renderRiwayat() {
    if (!el.daftarRiwayat) {
      return;
    }
    var daftar = AC.laporan.bacaRiwayat();
    var kesalahan = AC.laporan.ambilKesalahan();
    if (kesalahan) {
      statusLaporan(kesalahan, true);
    }
    if (el.btnBersihkanRiwayat) {
      el.btnBersihkanRiwayat.disabled = !daftar.length;
    }
    if (!daftar.length) {
      el.daftarRiwayat.innerHTML =
        '<p class="catatan-kecil">Belum ada riwayat. Klik "Periksa Artikel" untuk menyimpan hasil pertama.</p>';
      return;
    }
    var html = "";
    for (var i = 0; i < daftar.length; i++) {
      var entri = daftar[i] || {};
      var sebelumnya = daftar[i + 1] || null;
      var judul = entri.profil || entri.keyword || "Tanpa profil";
      html += '<div class="riwayat-item ' + (entri.siap ? "riwayat-item--siap" : "riwayat-item--belum") + '">';
      html += '<div class="riwayat-item__waktu">' + esc(AC.laporan.formatWaktu(entri.waktu)) + "</div>";
      html += '<div class="riwayat-item__judul">' + esc(judul) + "</div>";
      if (entri.keyword && entri.keyword !== judul) {
        html += '<div class="riwayat-item__keyword">' + esc(entri.keyword) + "</div>";
      }
      html += '<div class="riwayat-item__angka">';
      html += '<span class="riwayat-lencana riwayat-lencana--gagal">' + esc(entri.gagal || 0) + " gagal</span>";
      html += '<span class="riwayat-lencana riwayat-lencana--peringatan">' +
        esc(entri.peringatan || 0) + " peringatan</span>";
      html += '<span class="riwayat-lencana riwayat-lencana--status">' +
        (entri.siap ? "Siap terbit" : "Belum siap") + "</span>";
      html += "</div>";
      if (sebelumnya) {
        var deltaGagal = (entri.gagal || 0) - (sebelumnya.gagal || 0);
        var deltaPeringatan = (entri.peringatan || 0) - (sebelumnya.peringatan || 0);
        var delta = labelDelta(deltaGagal, "gagal") + labelDelta(deltaPeringatan, "peringatan");
        if (delta) {
          html += '<div class="riwayat-item__delta">' + delta + "</div>";
        }
      }
      html += "</div>";
    }
    el.daftarRiwayat.innerHTML = html;
  }

  function salinLaporanTerakhir() {
    if (!laporanTerakhir || !laporanTerakhir.teks) {
      statusLaporan("Belum ada laporan untuk disalin.", true);
      return;
    }
    AC.laporan.salinTeks(laporanTerakhir.teks).then(function () {
      statusLaporan("Laporan disalin ke clipboard.", false);
    }).catch(function (e) {
      statusLaporan("Gagal menyalin laporan: " + (e && e.message ? e.message : e), true);
    });
  }

  function unduhLaporanTerakhir(ekstensi) {
    if (!laporanTerakhir) {
      statusLaporan("Belum ada laporan untuk diunduh.", true);
      return;
    }
    var data = laporanTerakhir.data || {};
    var nama = AC.laporan.namaFileAman(data.keyword || data.profil, ekstensi);
    var isi = ekstensi === "html" ? laporanTerakhir.html : laporanTerakhir.teks;
    var mime = ekstensi === "html" ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";
    if (AC.laporan.unduh(nama, isi, mime)) {
      statusLaporan("Laporan diunduh sebagai " + nama + ".", false);
    } else {
      statusLaporan("Gagal mengunduh laporan.", true);
    }
  }

  function bersihkanRiwayat() {
    if (AC.laporan.hapusRiwayat()) {
      renderRiwayat();
      statusLaporan("Riwayat pemeriksaan dibersihkan.", false);
    } else {
      statusLaporan("Gagal membersihkan riwayat.", true);
    }
  }

  function pasangLaporan() {
    if (el.btnSalinLaporan) {
      el.btnSalinLaporan.addEventListener("click", salinLaporanTerakhir);
    }
    if (el.btnUnduhTxt) {
      el.btnUnduhTxt.addEventListener("click", function () {
        unduhLaporanTerakhir("txt");
      });
    }
    if (el.btnUnduhHtml) {
      el.btnUnduhHtml.addEventListener("click", function () {
        unduhLaporanTerakhir("html");
      });
    }
    if (el.btnBersihkanRiwayat) {
      el.btnBersihkanRiwayat.addEventListener("click", bersihkanRiwayat);
    }
  }

  function labelStatusGambar(status) {
    var peta = {
      lulus: "Aman",
      gagal: "Terlalu besar",
      peringatan: "Belum diunggah",
      belum: "Belum dicek"
    };
    return peta[status] || "Belum dicek";
  }

  function buatTabelGambar(artikel, meta) {
    if (!AC.gambarUtil) {
      return "";
    }
    var hasil = AC.gambarUtil.cocokkanGambar(artikel, meta, AC.config);
    var petaInternal = {};
    for (var i = 0; i < fileGambar.length; i++) {
      petaInternal[normalisasiNamaGambar(fileGambar[i].nama)] = fileGambar[i];
    }

    var html = '<div class="gambar-hasil">';
    html += '<div class="gambar-hasil__kepala">';
    html += '<h3 class="diagnostik__subjudul">Gambar konten</h3>';
    html += '<a class="tautan-kompresor" href="https://image.pi7.org/compress-jpeg-to-150kb" ' +
      'target="_blank" rel="noopener noreferrer">Buka kompresor gambar (maks 150KB)</a>';
    html += "</div>";
    html += '<p class="diagnostik__catatan">' +
      esc(hasil.jumlahGambar) + " gambar di artikel · " + esc(hasil.jumlahFile) +
      " file diunggah · batas " + esc(AC.laporan.formatKB(hasil.maksKB)) + " per file.</p>";

    html += '<div class="tabel-baris__wadah"><table class="tabel-baris tabel-gambar"><thead><tr>';
    html += "<th>Pratinjau</th><th>Nama file</th><th>Ukuran</th><th>Status</th>";
    html += "<th>Heading di atas</th><th>Alt</th><th>Caption</th>";
    html += "</tr></thead><tbody>";

    if (!hasil.daftar.length) {
      html += '<tr><td colspan="7" class="tabel-baris__kosong">Tidak ada gambar di dalam artikel.</td></tr>';
    } else {
      for (var j = 0; j < hasil.daftar.length; j++) {
        var item = hasil.daftar[j];
        var internal = item.fileNama ? petaInternal[normalisasiNamaGambar(item.fileNama)] : null;
        var pratinjau = internal && internal.pratinjau ? internal.pratinjau : "";
        var kelas = item.status === "belum" ? "lewati" : item.status;
        var ukuran = item.ukuranKB === null ? "–" : AC.laporan.formatKB(item.ukuranKB);
        if (item.lebar && item.tinggi) {
          ukuran += " · " + item.lebar + "×" + item.tinggi;
        }
        var heading = item.gambar && item.gambar.headingDiAtas && item.gambar.headingDiAtas.teks
          ? item.gambar.headingDiAtas.teks
          : "Opening";
        html += '<tr class="' + (item.status === "gagal" ? "baris--masalah" : "") + '">';
        html += '<td class="tabel-gambar__pratinjau">';
        if (pratinjau) {
          html += '<img src="' + esc(pratinjau) + '" alt="" />';
        } else {
          html += '<span class="tabel-gambar__tanpa">–</span>';
        }
        html += "</td>";
        html += "<td>" + esc(item.namaFile || item.fileNama || "(tanpa nama file)") +
          (item.fileNama && item.fileNama !== item.namaFile
            ? '<div class="catatan-kecil">File: ' + esc(item.fileNama) + "</div>"
            : "") + "</td>";
        html += '<td class="angka">' + esc(ukuran) + "</td>";
        html += '<td><span class="status-lencana status-lencana--' + kelas + '">' +
          esc(labelStatusGambar(item.status)) + "</span></td>";
        html += "<td>" + esc(heading) + "</td>";
        html += "<td>" + esc(item.gambar && item.gambar.alt ? item.gambar.alt : "–") + "</td>";
        html += "<td>" + esc(item.gambar && item.gambar.caption ? item.gambar.caption : "–") + "</td>";
        html += "</tr>";
      }
    }
    html += "</tbody></table></div>";
    html += "</div>";
    return html;
  }

  function buatDiagnostikBaris(hasilBaris) {
    var ring = hasilBaris.ringkasan || {
      desktop: { terlaluPendek: 0, terlaluPanjang: 0 },
      hp: { terlaluPendek: 0, terlaluPanjang: 0 }
    };
    var html = "";
    html +=
      '<p class="diagnostik__catatan">Pengukuran: desktop ' + esc(hasilBaris.lebarDesktop) +
      " px, HP " + esc(hasilBaris.lebarHP) + " px. Ambang: min " +
      esc(hasilBaris.minBaris) + " baris, maks " + esc(hasilBaris.maksBaris) +
      " baris efektif.</p>";

    html += '<div class="ringkasan-baris">';
    html += kartuRingkasan("Terlalu pendek · desktop", ring.desktop.terlaluPendek);
    html += kartuRingkasan("Terlalu panjang · desktop", ring.desktop.terlaluPanjang);
    html += kartuRingkasan("Terlalu pendek · HP", ring.hp.terlaluPendek);
    html += kartuRingkasan("Terlalu panjang · HP", ring.hp.terlaluPanjang);
    html += "</div>";

    html += '<h3 class="diagnostik__subjudul">Diagnostik baris per paragraf</h3>';
    html += '<div class="tabel-baris__wadah"><table class="tabel-baris"><thead><tr>';
    html += "<th>No</th><th>Heading induk</th><th>50 karakter pertama</th>";
    html += "<th>Baris desktop</th><th>Baris HP</th><th>Baris efektif (D / H)</th><th>Status</th>";
    html += "</tr></thead><tbody>";

    var paras = hasilBaris.paragraf || [];
    if (!paras.length) {
      html += '<tr><td colspan="7" class="tabel-baris__kosong">Tidak ada paragraf.</td></tr>';
    } else {
      for (var i = 0; i < paras.length; i++) {
        var it = paras[i];
        var nomor = it.masalah
          ? '<button type="button" class="tautan-paragraf" data-gulir-p="' + it.indeks +
            '" title="Gulir ke paragraf">P' + it.indeks + "</button>"
          : "P" + esc(it.indeks);
        var heading = it.headingInduk && it.headingInduk.teks ? it.headingInduk.teks : "Opening";
        var cuplikan = it.cuplikan || "";
        if ((it.teks || "").length > 50) {
          cuplikan += "…";
        }
        var statusSel =
          lencanaStatus("D", it.desktop && it.desktop.status) +
          lencanaStatus("H", it.hp && it.hp.status);

        html += '<tr class="' + (it.masalah ? "baris--masalah" : "") + '">';
        html += '<td class="tabel-baris__no">' + nomor + "</td>";
        html += "<td>" + esc(heading) + "</td>";
        html += '<td class="tabel-baris__cuplikan">' + esc(cuplikan || "—") + "</td>";
        html += '<td class="angka">' + esc(it.desktop ? it.desktop.n : "–") + "</td>";
        html += '<td class="angka">' + esc(it.hp ? it.hp.n : "–") + "</td>";
        html +=
          '<td class="angka">' + esc(formatEfektif(it.desktop && it.desktop.barisEfektif)) +
          " / " + esc(formatEfektif(it.hp && it.hp.barisEfektif)) + "</td>";
        html += '<td class="tabel-baris__status">' + statusSel + "</td>";
        html += "</tr>";
      }
    }

    html += "</tbody></table></div>";
    html +=
      '<details class="diagnostik__dokumen">' +
      "<summary>Lihat HTML hasil wpautop</summary>" +
      '<pre class="diagnostik__kode"></pre>' +
      "</details>";
    return html;
  }

  function tampilkanHasil(artikel, hasilBaris, hasilAturan, meta, opsi) {
    if (!el.isiHasil) {
      return;
    }
    hasilBaris = hasilBaris || {};
    hasilAturan = hasilAturan || [];
    meta = meta || {};
    opsi = opsi || {};

    var waktu = opsi.waktu || new Date().toISOString();
    var diff = opsi.bandingkan ? hitungDiff(AC.laporan.riwayatTerakhir(), hasilAturan) : {};

    var hitung = { lulus: 0, gagal: 0, peringatan: 0, lewati: 0 };
    var aturanBaku = [];
    var aturanArtikelHasil = [];
    for (var i = 0; i < hasilAturan.length; i++) {
      var status = hasilAturan[i].status;
      if (hitung[status] === undefined) {
        status = "lewati";
      }
      hitung[status]++;
      hasilAturan[i].diff = diff[hasilAturan[i].id] || "";
      if (hasilAturan[i].jenis === "artikel") {
        aturanArtikelHasil.push(hasilAturan[i]);
      } else {
        aturanBaku.push(hasilAturan[i]);
      }
    }

    var jumlahKata = AC.hitungKata(artikel);
    var labelMode = artikel.mode === "wordpress-text"
      ? "Teks WordPress (wpautop)"
      : (artikel.mode === "html-campuran" ? "Otomatis campuran (wpautop)" : "HTML siap pakai");
    var cek = ringkasanCekManual(meta);
    var siap = hitung.gagal === 0 && cek.lengkap;
    var jumlahMasalah = hitung.gagal + (cek.lengkap ? 0 : cek.total - cek.terisi);

    var html = '<div class="hasil-aturan">';
    html += '<div class="banner-status ' + (siap ? "banner-status--siap" : "banner-status--belum") + '">';
    html += '<div class="banner-status__judul">' +
      (siap ? "Siap terbit" : "Belum siap, " + jumlahMasalah + " masalah") + "</div>";
    html += '<div class="banner-status__sub">' + esc(hitung.lulus) + " lulus · " +
      esc(hitung.peringatan) + " peringatan · " + esc(hitung.lewati) + " dilewati" +
      (cek.ada ? " · cek manual " + cek.terisi + "/" + cek.total : "") + "</div>";
    html += "</div>";

    html +=
      '<p class="diagnostik__catatan">Mode: ' + esc(labelMode) +
      " · " + esc(jumlahKata) + " kata · " + esc(artikel.paragraf.length) +
      " paragraf · " + esc(artikel.gambar.length) + " gambar · " +
      esc(artikel.link.length) + " tautan</p>";

    html += '<div class="ringkasan-atas">';
    html += kartuHitungAturan("Lulus", hitung.lulus, "lulus");
    html += kartuHitungAturan("Gagal", hitung.gagal, "gagal");
    html += kartuHitungAturan("Peringatan", hitung.peringatan, "peringatan");
    html += kartuHitungAturan("Dilewati", hitung.lewati, "lewati");
    html += "</div>";

    html += buatCekManualRingkas(cek);
    html += buatTabelGambar(artikel, meta);

    html += '<h3 class="diagnostik__subjudul">Aturan baku</h3>';
    if (!aturanBaku.length) {
      html += '<p class="diagnostik__catatan">Belum ada aturan baku yang dijalankan.</p>';
    } else {
      html += buatDaftarKartu(aturanBaku);
    }

    html += '<h3 class="diagnostik__subjudul">Revisi artikel ini</h3>';
    if (!aturanArtikelHasil.length) {
      html += '<p class="status-pesan">Tidak ada aturan tambahan untuk artikel ini. ' +
        'Tambahkan lewat panel "Revisi untuk Artikel Ini".</p>';
    } else {
      html += buatDaftarKartu(aturanArtikelHasil, "aturan-daftar--artikel");
    }

    html += '<details class="diagnostik-lipat">';
    html += "<summary>Diagnostik (pengukuran baris &amp; HTML)</summary>";
    html += '<div class="diagnostik-lipat__isi">';
    html += buatDiagnostikBaris(hasilBaris);
    html += "</div></details>";
    html += "</div>";

    el.isiHasil.className = "";
    el.isiHasil.innerHTML = html;

    var kode = el.isiHasil.querySelector(".diagnostik__kode");
    if (kode) {
      kode.textContent = artikel.htmlAkhir;
    }

    laporanTerakhir = AC.laporan.buatLaporan(artikel, hasilAturan, meta, hasilBaris, waktu);
    perbaruiAlatLaporan(true);

    if (opsi.simpanRiwayat) {
      var entri = AC.laporan.buatEntriRiwayat(hasilAturan, meta, waktu);
      if (AC.laporan.simpanRiwayat(entri)) {
        renderRiwayat();
      } else {
        statusLaporan(
          AC.laporan.ambilKesalahan() ||
          "Laporan berhasil dibuat, tetapi riwayat tidak dapat disimpan.",
          true
        );
      }
    }

    tampilkanPratinjau(artikel, hasilBaris);
  }

  // ---------- Pendengar perubahan pengaturan ----------

  function beritahuPerubahanPengaturan() {
    for (var i = 0; i < pendengarPengaturan.length; i++) {
      try {
        pendengarPengaturan[i]();
      } catch (e) {
        console.warn("[Artikel Checker] Pendengar pengaturan gagal:", e);
      }
    }
  }

  function onPengaturanBerubah(fn) {
    if (typeof fn === "function") {
      pendengarPengaturan.push(fn);
    }
  }

  function pasangTogglePratinjau() {
    if (!el.btnLebarPratinjau) {
      return;
    }
    el.btnLebarPratinjau.addEventListener("click", function () {
      pratinjauLebar = pratinjauLebar === "hp" ? "desktop" : "hp";
      var div = el.isiPratinjau
        ? el.isiPratinjau.querySelector(".pratinjau-artikel")
        : null;
      if (div) {
        if (pratinjauLebar === "hp") {
          div.classList.add("pratinjau-artikel--hp");
        } else {
          div.classList.remove("pratinjau-artikel--hp");
        }
      }
      perbaruiLabelPratinjau();
    });
  }

  function pasangKlikHasil() {
    if (!el.isiHasil) {
      return;
    }
    el.isiHasil.addEventListener("click", function (e) {
      var target = e.target;
      var pemicu = target && target.closest ? target.closest("[data-gulir-p]") : null;
      if (!pemicu) {
        return;
      }
      var indeks = parseInt(pemicu.getAttribute("data-gulir-p"), 10);
      if (!isNaN(indeks)) {
        gulirKeParagraf(indeks);
      }
    });
  }

  // ---------- Inisialisasi ----------

  function init() {
    ambilSemuaElemen();
    terapkanIdentitasRilis();
    muatPengaturan();
    terapkanPengaturanKeForm();
    terapkanVariabelCss();
    pasangPendengarPengaturan();
    pasangTogglePengaturan();
    pasangTogglePratinjau();
    pasangKlikHasil();
    pasangPendengarGambar();
    pasangLaporan();

    isiDropdownJenis();
    terapkanJenisForm();
    renderDaftarAturan();
    segarkanDropdownProfil();
    pasangPendengarRevisi();
    renderDaftarFileGambar();
    renderRiwayat();
    perbaruiAlatLaporan(false);
  }

  AC.ui = {
    init: init,
    bacaInput: bacaInput,
    kosongkanArtikel: kosongkanArtikel,
    terapkanVariabelCss: terapkanVariabelCss,
    tampilkanPesan: tampilkanPesan,
    tampilkanHasil: tampilkanHasil,
    tampilkanPratinjau: tampilkanPratinjau,
    gulirKeParagraf: gulirKeParagraf,
    onPengaturanBerubah: onPengaturanBerubah,
    onRevisiBerubah: onRevisiBerubah,
    onGambarBerubah: onGambarBerubah,
    perbaruiRiwayat: renderRiwayat
  };
})();
