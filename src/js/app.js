/*
 * app.js
 * Penghubung utama. Tahap 5: parse artikel, ukur baris visual, jalankan
 * aturan baku dan aturan tambahan per artikel, lalu tampilkan hasil.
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

  function ukurDanTampilkan(opsi) {
    if (!artikelTerakhir) {
      return;
    }
    AC.ukurSemuaAsync(artikelTerakhir, AC.config)
      .then(function (hasil) {
        var hasilAturan = AC.runAllRules(artikelTerakhir, metaTerakhir || {}, AC.config, hasil);
        AC.ui.tampilkanHasil(artikelTerakhir, hasil, hasilAturan, metaTerakhir || {}, opsi);
        console.log("[Artikel Checker] Hasil pemeriksaan:", {
          lebarDesktop: hasil.lebarDesktop,
          lebarHP: hasil.lebarHP,
          aturan: hitungStatus(hasilAturan)
        });
      })
      .catch(function (e) {
        console.error("[Artikel Checker] Gagal memeriksa artikel:", e);
        AC.ui.tampilkanPesan(
          "Terjadi kesalahan saat mengukur atau memeriksa artikel. " +
          "Pastikan teks tidak rusak, lalu coba lagi. Detail: " +
          (e && e.message ? e.message : e)
        );
      });
  }

  function saatPeriksa() {
    var input = AC.ui.bacaInput();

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
      ukurDanTampilkan({
        simpanRiwayat: true,
        bandingkan: true,
        waktu: new Date().toISOString()
      });
    } catch (e) {
      console.error("[Artikel Checker] Gagal membaca artikel:", e);
      artikelTerakhir = null;
      metaTerakhir = null;
      AC.ui.tampilkanPesan(
        "Artikel tidak dapat dibaca. Periksa format teks WordPress atau HTML, " +
        "lalu coba lagi. Detail: " + (e && e.message ? e.message : e)
      );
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

  function saatRevisiBerubah() {
    if (!artikelTerakhir) {
      return;
    }
    var input = AC.ui.bacaInput();
    metaTerakhir = input.metadata;
    if (timerUkur) {
      window.clearTimeout(timerUkur);
    }
    timerUkur = window.setTimeout(function () {
      timerUkur = null;
      ukurDanTampilkan();
    }, 150);
  }

  function saatGambarBerubah() {
    if (!artikelTerakhir) {
      return;
    }
    var input = AC.ui.bacaInput();
    metaTerakhir = input.metadata;
    if (timerUkur) {
      window.clearTimeout(timerUkur);
    }
    timerUkur = window.setTimeout(function () {
      timerUkur = null;
      ukurDanTampilkan();
    }, 150);
  }

  function saatTombolEnter(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      saatPeriksa();
    }
  }

  function mulai() {
    AC.ui.init();

    var btnPeriksa = document.getElementById("btn-periksa");
    var btnPeriksaUlang = document.getElementById("btn-periksa-ulang");
    var btnKosongkan = document.getElementById("btn-kosongkan");
    var teksArtikel = document.getElementById("teks-artikel");

    if (btnPeriksa) {
      btnPeriksa.addEventListener("click", saatPeriksa);
    }
    if (btnPeriksaUlang) {
      btnPeriksaUlang.addEventListener("click", saatPeriksa);
    }
    if (btnKosongkan) {
      btnKosongkan.addEventListener("click", saatKosongkan);
    }
    if (teksArtikel) {
      teksArtikel.addEventListener("keydown", saatTombolEnter);
    }
    if (AC.ui.onPengaturanBerubah) {
      AC.ui.onPengaturanBerubah(saatPengaturanBerubah);
    }
    if (AC.ui.onRevisiBerubah) {
      AC.ui.onRevisiBerubah(saatRevisiBerubah);
    }
    if (AC.ui.onGambarBerubah) {
      AC.ui.onGambarBerubah(saatGambarBerubah);
    }

    console.log("[Artikel Checker] Siap digunakan.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
