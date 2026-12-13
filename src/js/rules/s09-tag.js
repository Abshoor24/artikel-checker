/*
 * s09-tag.js
 * S09 - Minimal 15 tag yang terkait keyword/isi artikel.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S09",
    nama: "Tag minimal dan relevansi",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var min = (config.tag && config.tag.minimal) || 15;
      var tags = u.daftarTag(meta);
      var detail = [];
      var kataKunci = u.normalisasi(meta && meta.keyword).split(/\s+/).filter(function (k) {
        return k.length >= 3;
      });
      var isi = u.teksArtikel(artikel);

      if (tags.length < min) {
        detail.push({
          lokasi: "Daftar tag",
          pesan: "Jumlah tag " + tags.length + ", kurang " + (min - tags.length) + " dari minimal " + min + ".",
          saran: "Tambahkan " + (min - tags.length) + " tag lain yang relevan."
        });
      }

      for (var i = 0; i < tags.length; i++) {
        var t = u.normalisasi(tags[i]);
        var terkaitKeyword = false;
        for (var j = 0; j < kataKunci.length; j++) {
          if (t.indexOf(kataKunci[j]) !== -1) {
            terkaitKeyword = true;
            break;
          }
        }
        var adaDiArtikel = isi.indexOf(t) !== -1;
        if (!terkaitKeyword && !adaDiArtikel) {
          detail.push({
            lokasi: "Tag \"" + tags[i] + "\"",
            pesan: "Tag tidak memuat kata keyword dan tidak muncul di artikel.",
            saran: "Ganti dengan tag yang relevan atau hapus."
          });
        }
      }

      if (tags.length < min) {
        return { status: "gagal", ringkasan: tags.length + " tag, minimal " + min + ".", detail: detail };
      }
      if (detail.length) {
        return {
          status: "peringatan",
          ringkasan: tags.length + " tag, tetapi " + detail.length + " perlu ditinjau.",
          detail: detail
        };
      }
      return { status: "lulus", ringkasan: tags.length + " tag dan semuanya relevan.", detail: [] };
    }
  });
})();
