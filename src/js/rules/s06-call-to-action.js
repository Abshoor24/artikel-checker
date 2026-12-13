/*
 * s06-call-to-action.js
 * S06 - CTA: H3 "Rekomendasi ..." + foto mesin + 1 paragraf penjelasan.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S06",
    nama: "Call To Action (CTA) Rekomendasi",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var checklist = [
        "Kualitas paragraf CTA menarik dan menjelaskan fungsi/solusi masalah usaha.",
        "Spesifikasi mesin yang disebut relevan dengan kebutuhan pembaca."
      ];
      var cta = u.headingCocok(artikel, u.pola(config, "rekomendasi", "Rekomendasi"));

      if (!cta.length) {
        return {
          status: "gagal",
          ringkasan: "Heading CTA Rekomendasi tidak ditemukan.",
          detail: [{
            lokasi: "Struktur heading",
            pesan: "Tidak ada heading berawalan \"Rekomendasi\".",
            saran: "Tambahkan H3 CTA Rekomendasi + Nama Mesin."
          }],
          checklist: checklist
        };
      }

      var h = cta[0];
      var section = u.sectionHeading(artikel, h);
      var detail = [];

      if (h.level !== 3) {
        detail.push({
          lokasi: "H" + h.level + " " + h.teks,
          pesan: "Heading CTA harus H3, ditemukan H" + h.level + ".",
          saran: "Ubah heading CTA menjadi H3."
        });
      }

      var jumlahP = 0;
      if (section && section.paragraf) {
        for (var i = 0; i < section.paragraf.length; i++) {
          if (String(section.paragraf[i].teks || "").trim()) {
            jumlahP++;
          }
        }
      }
      var jumlahGambar = section ? section.gambar.length : 0;

      if (jumlahGambar < 1) {
        detail.push({
          lokasi: "H3 " + h.teks,
          pesan: "Tidak ada gambar di bawah heading CTA.",
          saran: "Sisipkan foto mesin tepat setelah heading CTA."
        });
      }
      if (jumlahP !== 1) {
        detail.push({
          lokasi: "H3 " + h.teks,
          pesan: "Paragraf di bawah CTA berjumlah " + jumlahP + ", seharusnya tepat 1.",
          saran: jumlahP === 0
            ? "Tambahkan 1 paragraf penjelasan singkat."
            : "Ringkas atau gabungkan menjadi 1 paragraf."
        });
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: "Struktur CTA belum lengkap.", detail: detail, checklist: checklist };
      }
      return {
        status: "peringatan",
        ringkasan: "Struktur CTA benar; kualitas isi perlu dinilai manual.",
        detail: [],
        checklist: checklist
      };
    }
  });
})();
