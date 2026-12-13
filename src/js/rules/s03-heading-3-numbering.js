/*
 * s03-heading-3-numbering.js
 * S03 - H3 lebih dari satu di bawah satu H2 wajib diberi numbering 1., 2., dst.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S03",
    nama: "Penomoran H3 berurutan",
    jenis: "baku",
    jalankan: function (artikel) {
      var u = AC.aturanUtil;
      var petaInduk = u.petaInduk(artikel);
      var daftar = artikel.heading || [];
      var grup = {};

      for (var i = 0; i < daftar.length; i++) {
        var h = daftar[i];
        if (h.level !== 3) {
          continue;
        }
        var induk = petaInduk[h.indeks];
        while (induk && induk.level !== 2) {
          induk = petaInduk[induk.indeks];
        }
        if (!induk) {
          continue;
        }
        if (!grup[induk.indeks]) {
          grup[induk.indeks] = { h2: induk, daftar: [] };
        }
        grup[induk.indeks].daftar.push(h);
      }

      var detail = [];
      var grupDiperiksa = 0;

      for (var kunci in grup) {
        if (!Object.prototype.hasOwnProperty.call(grup, kunci)) {
          continue;
        }
        var g = grup[kunci];
        if (g.daftar.length <= 1) {
          continue;
        }
        grupDiperiksa++;

        for (var j = 0; j < g.daftar.length; j++) {
          var h3 = g.daftar[j];
          var harap = j + 1;
          if (h3.noUrut === null || h3.noUrut === undefined) {
            detail.push({
              lokasi: "H3 " + h3.teks,
              pesan: "H3 ke-" + harap + " di bawah \"" + g.h2.teks + "\" belum diberi nomor.",
              saran: "Awali heading dengan \"" + harap + ". \"."
            });
          } else if (h3.noUrut !== harap) {
            detail.push({
              lokasi: "H3 " + h3.teks,
              pesan: "Nomor H3 seharusnya " + harap + "., bukan " + h3.noUrut + ".",
              saran: "Ubah penomoran menjadi \"" + harap + ". \" dan urutkan kembali."
            });
          }
        }
      }

      if (!grupDiperiksa) {
        return { status: "lewati", ringkasan: "Tidak ada kelompok H3 berisi lebih dari satu heading.", detail: [] };
      }
      if (detail.length) {
        return {
          status: "gagal",
          ringkasan: detail.length + " H3 salah nomor atau belum bernomor.",
          detail: detail
        };
      }
      return { status: "lulus", ringkasan: "Semua kelompok H3 sudah bernomor berurutan.", detail: [] };
    }
  });
})();
