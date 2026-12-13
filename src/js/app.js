/*
 * app.js
 * Penghubung utama. Tahap 3: parse artikel, ukur baris visual (desktop & HP),
 * lalu tampilkan hasil dan pratinjau. Mengukur ulang saat pengaturan berubah.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  var artikelTerakhir = null;
  var timerUkur = null;

  function ukurDanTampilkan() {
    if (!artikelTerakhir) {
      return;
    }
    AC.ukurSemuaAsync(artikelTerakhir, AC.config)
      .then(function (hasil) {
        AC.ui.tampilkanHasil(artikelTerakhir, hasil);
        console.log("[Artikel Checker] Diagnostik Tahap 3:", {
          lebarDesktop: hasil.lebarDesktop,
          lebarHP: hasil.lebarHP,
          ringkasan: hasil.ringkasan
        });
      })
      .catch(function (e) {
        console.error("[Artikel Checker] Gagal mengukur baris:", e);
        AC.ui.tampilkanPesan("Terjadi kesalahan saat mengukur baris: " + e.message);
      });
  }

  function saatPeriksa() {
    var input = AC.ui.bacaInput();
    console.log("[Artikel Checker] Input artikel:", input);

    if (!input.teks || !input.teks.trim()) {
      artikelTerakhir = null;
      AC.ui.tampilkanPesan("Artikel masih kosong. Tempel teks dari tab Text WordPress terlebih dahulu.");
      return;
    }

    try {
      if (timerUkur) {
        window.clearTimeout(timerUkur);
        timerUkur = null;
      }
      artikelTerakhir = AC.parseArtikel(input.teks, input.modeInput);
      ukurDanTampilkan();
    } catch (e) {
      console.error("[Artikel Checker] Gagal membaca artikel:", e);
      artikelTerakhir = null;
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

    console.log("[Artikel Checker] Siap. Tahap 3: pengukuran baris visual.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
