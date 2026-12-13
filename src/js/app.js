/*
 * app.js
 * Penghubung utama. Tahap 4: parse artikel, ukur baris visual, jalankan
 * semua aturan baku, lalu tampilkan hasil dan pratinjau.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  var artikelTerakhir = null;
  var metaTerakhir = null;
  var timerUkur = null;

  function hitungStatus(hasilAturan) {
    var hitung = { lulus: 0, gagal: 0, peringatan: 0, lewati: 0 };
    for (var i = 0; i < hasilAturan.length; i++) {
      var s = hasilAturan[i].status;
      hitung[hitung[s] === undefined ? "lewati" : s]++;
    }
    return hitung;
  }

  function ukurDanTampilkan() {
    if (!artikelTerakhir) {
      return;
    }
    AC.ukurSemuaAsync(artikelTerakhir, AC.config)
      .then(function (hasil) {
        var hasilAturan = AC.runAllRules(artikelTerakhir, metaTerakhir || {}, AC.config, hasil);
        AC.ui.tampilkanHasil(artikelTerakhir, hasil, hasilAturan);
        console.log("[Artikel Checker] Hasil Tahap 4:", {
          lebarDesktop: hasil.lebarDesktop,
          lebarHP: hasil.lebarHP,
          aturan: hitungStatus(hasilAturan)
        });
      })
      .catch(function (e) {
        console.error("[Artikel Checker] Gagal memeriksa artikel:", e);
        AC.ui.tampilkanPesan("Terjadi kesalahan saat memeriksa artikel: " + e.message);
      });
  }

  function saatPeriksa() {
    var input = AC.ui.bacaInput();
    console.log("[Artikel Checker] Input artikel:", input);

    if (!input.teks || !input.teks.trim()) {
      artikelTerakhir = null;
      metaTerakhir = null;
      AC.ui.tampilkanPesan("Artikel masih kosong. Tempel teks dari tab Text WordPress terlebih dahulu.");
      return;
    }

    try {
      if (timerUkur) {
        window.clearTimeout(timerUkur);
        timerUkur = null;
      }
      artikelTerakhir = AC.parseArtikel(input.teks, input.modeInput);
      metaTerakhir = input.metadata;
      ukurDanTampilkan();
    } catch (e) {
      console.error("[Artikel Checker] Gagal membaca artikel:", e);
      artikelTerakhir = null;
      metaTerakhir = null;
      AC.ui.tampilkanPesan("Terjadi kesalahan saat membaca artikel: " + e.message);
    }
  }

  function saatPengaturanBerubah() {
    if (!artikelTerakhir) {
      return;
    }
    if (timerUkur) {
      window.clearTimeout(timerUkur);
    }
    timerUkur = window.setTimeout(function () {
      timerUkur = null;
      ukurDanTampilkan();
    }, 300);
  }

  function saatKosongkan() {
    AC.ui.kosongkanArtikel();
  }

  function mulai() {
    AC.ui.init();

    var btnPeriksa = document.getElementById("btn-periksa");
    var btnKosongkan = document.getElementById("btn-kosongkan");

    if (btnPeriksa) {
      btnPeriksa.addEventListener("click", saatPeriksa);
    }
    if (btnKosongkan) {
      btnKosongkan.addEventListener("click", saatKosongkan);
    }
    if (AC.ui.onPengaturanBerubah) {
      AC.ui.onPengaturanBerubah(saatPengaturanBerubah);
    }

    console.log("[Artikel Checker] Siap. Tahap 4: aturan baku S01-S13 dan R01-R07.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
