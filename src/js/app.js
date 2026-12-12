/*
 * app.js
 * Penghubung utama. Tahap 1: memasang tombol dan mencetak input ke console.
 * Belum ada logika pengecekan.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  function saatPeriksa() {
    var input = AC.ui.bacaInput();
    // Tahap 1: hanya mencetak objek input + metadata ke console.
    console.log("[Artikel Checker] Input artikel:", input);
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

    console.log("[Artikel Checker] Siap. Tahap 1: kerangka antarmuka.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
