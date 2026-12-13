/*
 * s07-anchor-text-1.js
 * S07 - Anchor Text 1: heading CTA memuat <a href> ke Internal Link 1.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S07",
    nama: "Anchor Text 1 (link produk di CTA)",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var target = u.internalLink(meta);
      if (!target) {
        return { status: "lewati", ringkasan: "Internal link 1 belum diisi.", detail: [] };
      }

      var cta = u.headingCocok(artikel, u.pola(config, "rekomendasi", "Rekomendasi"));
      if (!cta.length) {
        return {
          status: "gagal",
          ringkasan: "Heading CTA tidak ditemukan.",
          detail: [{
            lokasi: "Struktur heading",
            pesan: "Tidak ada heading berawalan \"Rekomendasi\".",
            saran: "Tambahkan heading CTA yang memuat link produk."
          }]
        };
      }

      var h = cta[0];
      var kunciTarget = u.kunciUrl(target);
      var anchors = h.elemen ? h.elemen.querySelectorAll("a[href]") : [];
      var daftar = [];
      var cocok = false;

      for (var i = 0; i < anchors.length; i++) {
        var href = anchors[i].getAttribute("href") || "";
        daftar.push(href);
        if (u.kunciUrl(href) === kunciTarget) {
          cocok = true;
        }
      }

      if (!cocok) {
        return {
          status: "gagal",
          ringkasan: "Link produk tidak ditemukan di heading CTA.",
          detail: [{
            lokasi: "H" + h.level + " " + h.teks,
            pesan: "Heading CTA tidak memuat link ke " + target + ". Link yang ada: " +
              (daftar.length ? daftar.join("; ") : "tidak ada") + ".",
            saran: "Beri anchor text pada heading CTA yang mengarah ke internal link 1."
          }]
        };
      }
      return { status: "lulus", ringkasan: "Heading CTA memuat link ke internal link 1.", detail: [] };
    }
  });
})();
