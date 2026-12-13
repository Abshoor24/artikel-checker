/*
 * s11-gambar-konten.js
 * S11 - Gambar dalam konten minimal 3, maksimal 5, kompres maksimal 150KB.
 * Pemeriksaan ukuran file dilakukan pada Tahap 6.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S11",
    nama: "Jumlah gambar dalam konten (3-5)",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var g = config.gambar || {};
      var min = typeof g.minDalamKonten === "number" ? g.minDalamKonten : 3;
      var maks = typeof g.maksDalamKonten === "number" ? g.maksDalamKonten : 5;
      var jumlah = (artikel.gambar || []).length;
      var detail = [];
      var ukuran = typeof g.maksKB === "number" ? g.maksKB : 150;

      detail.push({
        lokasi: "Gambar konten",
        pesan: "Ukuran file gambar belum dicek (maksimal " + ukuran + "KB).",
        saran: "Pemeriksaan ukuran otomatis aktif pada Tahap 6."
      });

      if (jumlah < min || jumlah > maks) {
        detail.unshift({
          lokasi: "Gambar konten",
          pesan: "Jumlah gambar " + jumlah + ", harus " + min + "-" + maks + ".",
          saran: jumlah < min
            ? "Tambahkan " + (min - jumlah) + " gambar pendukung di dalam konten."
            : "Kurangi " + (jumlah - maks) + " gambar agar maksimal " + maks + "."
        });
        return { status: "gagal", ringkasan: jumlah + " gambar (target " + min + "-" + maks + ").", detail: detail };
      }
      return {
        status: "peringatan",
        ringkasan: jumlah + " gambar sesuai jumlah; ukuran belum dicek.",
        detail: detail
      };
    }
  });
})();
