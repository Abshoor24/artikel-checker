/*
 * s02-paragraf-heading.js
 * S02 - Minimal 2 dan maksimal 3 paragraf langsung di bawah tiap H2/H3.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S02",
    nama: "Paragraf di bawah H2/H3 (2-3 paragraf)",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var min = typeof config.minParagrafHeading === "number" ? config.minParagrafHeading : 2;
      var maks = typeof config.maksParagrafHeading === "number" ? config.maksParagrafHeading : 3;
      var pengecualian = config.pengecualianS02 || {};
      var petaSec = u.petaBagian(artikel);
      var petaInduk = u.petaInduk(artikel);
      var cta = u.pola(config, "rekomendasi", "Rekomendasi");
      var video = u.pola(config, "video", "Video");
      var faq = u.pola(config, "faq", "FAQ");
      var daftar = artikel.heading || [];
      var detail = [];
      var diperiksa = 0;

      function dalamFaq(heading) {
        var induk = petaInduk[heading.indeks];
        var aman = 0;
        while (induk && aman < 20) {
          var teks = u.normalisasi(induk.teks);
          if (u.cocokAwalan(teks, faq) || teks.indexOf("pertanyaan") !== -1) {
            return true;
          }
          induk = petaInduk[induk.indeks];
          aman++;
        }
        return false;
      }

      function paragrafBerisi(section) {
        var daftarP = (section && section.paragraf) || [];
        var n = 0;
        for (var p = 0; p < daftarP.length; p++) {
          if (String(daftarP[p].teks || "").trim()) {
            n++;
          }
        }
        return n;
      }

      for (var i = 0; i < daftar.length; i++) {
        var h = daftar[i];
        if (h.level !== 2 && h.level !== 3) {
          continue;
        }

        if (h.level === 2 && pengecualian.h2HanyaBerisiH3) {
          var secH2 = petaSec[h.indeks];
          if (h.anak && h.anak.length > 0 && secH2 && paragrafBerisi(secH2) === 0) {
            continue;
          }
        }
        if (pengecualian.headingCta && u.cocokAwalan(h.teks, cta)) {
          continue;
        }
        if (pengecualian.headingVideo && u.cocokAwalan(h.teks, video)) {
          continue;
        }
        if (h.level === 3 && pengecualian.h3DalamFaq && dalamFaq(h)) {
          continue;
        }

        var section = petaSec[h.indeks];
        var jumlahP = paragrafBerisi(section);
        diperiksa++;

        if (jumlahP < min || jumlahP > maks) {
          detail.push({
            lokasi: "H" + h.level + " " + h.teks,
            pesan: jumlahP < min
              ? "Hanya memiliki " + jumlahP + " paragraf (minimal " + min + ")."
              : "Memiliki " + jumlahP + " paragraf (maksimal " + maks + ").",
            saran: jumlahP < min
              ? "Tambahkan " + (min - jumlahP) + " paragraf penjelasan di bawah heading ini."
              : "Gabungkan atau pindahkan " + (jumlahP - maks) + " paragraf agar maksimal " + maks + "."
          });
        }
      }

      if (!diperiksa) {
        return { status: "lewati", ringkasan: "Tidak ada heading H2/H3 yang perlu diperiksa.", detail: [] };
      }
      if (detail.length) {
        return {
          status: "gagal",
          ringkasan: detail.length + " heading tidak memiliki " + min + "-" + maks + " paragraf.",
          detail: detail
        };
      }
      return {
        status: "lulus",
        ringkasan: "Semua heading H2/H3 memiliki " + min + "-" + maks + " paragraf.",
        detail: []
      };
    }
  });
})();
