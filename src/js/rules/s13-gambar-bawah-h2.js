/*
 * s13-gambar-bawah-h2.js
 * S13 - Gambar dalam artikel diletakkan di bawah Heading 2.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S13",
    nama: "Gambar konten di bawah H2",
    jenis: "baku",
    jalankan: function (artikel) {
      var daftar = artikel.gambar || [];
      if (!daftar.length) {
        return { status: "lewati", ringkasan: "Tidak ada gambar di dalam konten.", detail: [] };
      }

      var detail = [];
      for (var i = 0; i < daftar.length; i++) {
        var g = daftar[i];
        if (g.posisiDiBawahH2) {
          continue;
        }
        var heading = g.headingDiAtas && g.headingDiAtas.teks ? g.headingDiAtas.teks : "tanpa heading";
        detail.push({
          lokasi: "Gambar " + (i + 1) + (g.namaFile ? " (" + g.namaFile + ")" : ""),
          pesan: "Gambar tidak berada tepat di bawah H2; posisi saat ini di bawah \"" + heading + "\".",
          saran: "Pindahkan gambar menjadi elemen pertama setelah heading H2."
        });
      }

      if (detail.length) {
        return {
          status: "peringatan",
          ringkasan: detail.length + " gambar tidak tepat di bawah H2 (mis. foto CTA di bawah H3).",
          detail: detail
        };
      }
      return { status: "lulus", ringkasan: "Semua gambar berada tepat di bawah H2.", detail: [] };
    }
  });
})();
