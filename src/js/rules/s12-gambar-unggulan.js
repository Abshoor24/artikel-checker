/*
 * s12-gambar-unggulan.js
 * S12 - Gambar unggulan terisi; caption/alt = keyword (selebihnya checklist manual).
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S12",
    nama: "Gambar unggulan dan caption/alt",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var detail = [];
      var checklist = [
        "Background gambar unggulan relevan dengan mesin/topik.",
        "Ada watermark RM pada gambar unggulan.",
        "Foto diambil dari halaman internal link 1."
      ];
      var gambar = String((meta && meta.gambarUnggulan) || "").trim();
      var caption = String((meta && meta.captionUnggulan) || "").trim();
      var keyword = String((meta && meta.keyword) || "").trim();
      var gagal = false;

      if (!gambar) {
        gagal = true;
        detail.push({
          lokasi: "Gambar unggulan",
          pesan: "Gambar unggulan belum diisi.",
          saran: "Isi nama file atau URL gambar unggulan di form Data Artikel."
        });
      }

      if (!keyword) {
        detail.push({
          lokasi: "Keyword",
          pesan: "Keyword belum diisi sehingga caption/alt tidak dapat dicocokkan.",
          saran: "Isi keyword artikel terlebih dahulu."
        });
      } else if (!caption) {
        gagal = true;
        detail.push({
          lokasi: "Caption/alt gambar unggulan",
          pesan: "Caption/alt gambar unggulan belum diisi.",
          saran: "Isi caption/alt dengan keyword: \"" + keyword + "\"."
        });
      } else if (u.normalisasi(caption) !== u.normalisasi(keyword)) {
        gagal = true;
        detail.push({
          lokasi: "Caption/alt gambar unggulan",
          pesan: "Caption/alt \"" + caption + "\" tidak sama dengan keyword \"" + keyword + "\".",
          saran: "Samakan caption/alt dengan keyword."
        });
      }

      if (gagal) {
        return { status: "gagal", ringkasan: "Gambar unggulan atau caption/alt belum sesuai.", detail: detail, checklist: checklist };
      }
      return {
        status: "peringatan",
        ringkasan: "Gambar unggulan terisi dan caption/alt sesuai; kualitas foto perlu dicek manual.",
        detail: detail,
        checklist: checklist
      };
    }
  });
})();
