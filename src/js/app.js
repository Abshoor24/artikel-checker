/*
 * app.js
 * Penghubung utama. Tahap 2: deteksi mode, parse struktur artikel,
 * lalu tampilkan tabel diagnostik sementara di Panel Hasil.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  function saatPeriksa() {
    var input = AC.ui.bacaInput();
    console.log("[Artikel Checker] Input artikel:", input);

    if (!input.teks || !input.teks.trim()) {
      AC.ui.tampilkanPesan("Artikel masih kosong. Tempel teks dari tab Text WordPress terlebih dahulu.");
      return;
    }

    try {
      var artikel = AC.parseArtikel(input.teks, input.modeInput);
      AC.ui.tampilkanDiagnostik(artikel);
      console.log("[Artikel Checker] Diagnostik Tahap 2:", {
        mode: artikel.mode,
        jumlahKata: AC.hitungKata(artikel),
        heading: artikel.heading.length,
        paragraf: artikel.paragraf.length,
        gambar: artikel.gambar.length,
        link: artikel.link.length
      });
    } catch (e) {
      console.error("[Artikel Checker] Gagal membaca artikel:", e);
      AC.ui.tampilkanPesan("Terjadi kesalahan saat membaca artikel: " + e.message);
    }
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

    console.log("[Artikel Checker] Siap. Tahap 2: wpautop dan parser struktur artikel.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
