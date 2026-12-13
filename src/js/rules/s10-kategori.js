/*
 * s10-kategori.js
 * S10 - Kategori artikel memuat "Proses" dan "Wawasan Produk".
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S10",
    nama: "Kategori Proses dan Wawasan Produk",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var wajib = (config.kategoriWajib || []).slice();
      var punya = u.daftarKategori(meta).map(function (k) {
        return u.normalisasi(k);
      });
      var hilang = [];

      for (var i = 0; i < wajib.length; i++) {
        if (punya.indexOf(u.normalisasi(wajib[i])) === -1) {
          hilang.push(wajib[i]);
        }
      }

      if (hilang.length) {
        return {
          status: "gagal",
          ringkasan: "Kategori belum lengkap: " + hilang.join(", ") + ".",
          detail: [{
            lokasi: "Kategori artikel",
            pesan: "Kategori wajib belum dipilih: " + hilang.join(", ") + ".",
            saran: "Centang kategori " + hilang.join(" dan ") + " di form Data Artikel."
          }]
        };
      }
      return { status: "lulus", ringkasan: "Kategori wajib sudah dipilih.", detail: [] };
    }
  });
})();
