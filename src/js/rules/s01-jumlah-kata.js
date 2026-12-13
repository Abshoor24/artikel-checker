/*
 * s01-jumlah-kata.js
 * S01 - Jumlah kata 1200-1500 (heading ikut dihitung secara default).
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S01",
    nama: "Jumlah kata 1200-1500",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var min = (config.jumlahKata && config.jumlahKata.min) || 1200;
      var maks = (config.jumlahKata && config.jumlahKata.maks) || 1500;
      var jumlah = AC.hitungKata(artikel);

      if (jumlah >= min && jumlah <= maks) {
        return {
          status: "lulus",
          ringkasan: jumlah + " kata (rentang " + min + "-" + maks + ").",
          detail: []
        };
      }

      var selisih = jumlah < min ? min - jumlah : jumlah - maks;
      var pesan = jumlah < min
        ? "Jumlah kata " + jumlah + ", kurang " + selisih + " kata dari batas minimal " + min + "."
        : "Jumlah kata " + jumlah + ", kelebihan " + selisih + " kata dari batas maksimal " + maks + ".";
      var saran = jumlah < min
        ? "Tambahkan penjelasan, contoh, atau sub-bagian agar mencapai minimal " + min + " kata."
        : "Padatkan atau pangkas bagian yang kurang penting agar maksimal " + maks + " kata.";

      return {
        status: "gagal",
        ringkasan: jumlah + " kata (target " + min + "-" + maks + ").",
        detail: [{ lokasi: "Seluruh artikel", pesan: pesan, saran: saran }]
      };
    }
  });
})();
