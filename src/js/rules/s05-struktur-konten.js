/*
 * s05-struktur-konten.js
 * S05 - Struktur: opening, topik pembahasan, topik pelengkap, kesimpulan, CTA, video.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S05",
    nama: "Struktur konten dan urutan penutup",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var detail = [];
      var kesimpulan = u.headingCocok(artikel, u.pola(config, "kesimpulan", "Kesimpulan"));
      var cta = u.headingCocok(artikel, u.pola(config, "rekomendasi", "Rekomendasi"));
      var video = u.headingCocok(artikel, u.pola(config, "video", "Video"));

      var adaOpening = false;
      if (artikel.opening && artikel.opening.paragraf) {
        for (var o = 0; o < artikel.opening.paragraf.length; o++) {
          if (String(artikel.opening.paragraf[o].teks || "").trim()) {
            adaOpening = true;
            break;
          }
        }
      }

      if (!adaOpening) {
        detail.push({
          lokasi: "Sebelum H2 pertama",
          pesan: "Tidak ada paragraf pembuka (opening).",
          saran: "Tambahkan 1-2 paragraf pengantar sebelum H2 pertama."
        });
      }
      if (!kesimpulan.length) {
        detail.push({
          lokasi: "Struktur heading",
          pesan: "Heading Kesimpulan tidak ditemukan.",
          saran: "Tambahkan heading H2 \"Kesimpulan\" beserta isinya."
        });
      }
      if (!cta.length) {
        detail.push({
          lokasi: "Struktur heading",
          pesan: "Heading CTA (Rekomendasi) tidak ditemukan.",
          saran: "Tambahkan heading CTA setelah Kesimpulan."
        });
      }

      if (kesimpulan.length && cta.length && cta[0].indeks < kesimpulan[0].indeks) {
        detail.push({
          lokasi: "H" + cta[0].level + " " + cta[0].teks,
          pesan: "CTA berada sebelum Kesimpulan.",
          saran: "Pindahkan CTA ke bagian setelah Kesimpulan."
        });
      }

      for (var i = 0; i < video.length; i++) {
        var v = video[i];
        for (var j = 0; j < (artikel.heading || []).length; j++) {
          if (artikel.heading[j].indeks > v.indeks) {
            detail.push({
              lokasi: "H" + v.level + " " + v.teks,
              pesan: "Heading Video bukan heading terakhir.",
              saran: "Pindahkan bagian video ke paling akhir artikel."
            });
            break;
          }
        }
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: detail.length + " masalah urutan struktur.", detail: detail };
      }
      return {
        status: "lulus",
        ringkasan: "Struktur berurutan: opening, isi, Kesimpulan, CTA, video (jika ada).",
        detail: []
      };
    }
  });
})();
