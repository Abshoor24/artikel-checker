/*
 * s04-isi-paragraf.js
 * S04 - Panjang paragraf 2 sampai 3,5 baris visual (memakai lineMeasure).
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S04",
    nama: "Isi paragraf 2 sampai 3,5 baris",
    jenis: "baku",
    jalankan: function (artikel, meta, config, konteks) {
      var hasil = konteks && konteks.hasilBaris;
      if (!hasil || !hasil.paragraf) {
        return { status: "lewati", ringkasan: "Pengukuran baris belum tersedia.", detail: [] };
      }

      var keduanya = config && config.penentuBaris === "keduanya";
      var detail = [];
      var gagalDesktop = 0;
      var masalahHp = 0;

      for (var i = 0; i < hasil.paragraf.length; i++) {
        var it = hasil.paragraf[i];
        if (!it || it.status === "lewati" || it.dalamBlokKhusus) {
          continue;
        }
        var d = it.desktop || {};
        var hp = it.hp || {};
        var heading = it.headingInduk && it.headingInduk.teks ? " · " + it.headingInduk.teks : "";
        var cuplikan = String(it.teks || "").slice(0, 50);
        if ((it.teks || "").length > 50) {
          cuplikan += "…";
        }
        var lokasi = "P" + it.indeks + heading;

        if (d.status === "terlalu-pendek") {
          gagalDesktop++;
          detail.push({
            lokasi: lokasi,
            pesan: "Hanya " + d.n + " baris (minimal " + hasil.minBaris + "). Cuplikan: \"" + cuplikan + "\"",
            saran: "Tambahkan satu kalimat agar menjadi minimal " + hasil.minBaris + " baris.",
            gulirParagraf: it.indeks
          });
        } else if (d.status === "terlalu-panjang") {
          gagalDesktop++;
          detail.push({
            lokasi: lokasi,
            pesan: "Baris efektif " + d.barisEfektif.toFixed(1) + " (maksimal " + hasil.maksBaris + "). Cuplikan: \"" + cuplikan + "\"",
            saran: "Pecah paragraf menjadi dua bagian.",
            gulirParagraf: it.indeks
          });
        } else if (hp.status === "terlalu-pendek" || hp.status === "terlalu-panjang") {
          if (keduanya) {
            gagalDesktop++;
          } else {
            masalahHp++;
          }
          detail.push({
            lokasi: lokasi,
            pesan: "Di layar HP: " + (hp.status === "terlalu-pendek"
              ? hp.n + " baris (minimal " + hasil.minBaris + ")"
              : hp.barisEfektif.toFixed(1) + " baris efektif (maksimal " + hasil.maksBaris + ")") + ". Cuplikan: \"" + cuplikan + "\"",
            saran: "Cek tampilan HP; bila perlu sesuaikan panjang paragraf.",
            gulirParagraf: it.indeks
          });
        }
      }

      if (gagalDesktop) {
        return {
          status: "gagal",
          ringkasan: gagalDesktop + " paragraf bermasalah di desktop" +
            (masalahHp ? " (+" + masalahHp + " peringatan HP)" : "") + ".",
          detail: detail
        };
      }
      if (masalahHp) {
        return {
          status: "peringatan",
          ringkasan: masalahHp + " paragraf terlalu pendek/panjang di layar HP.",
          detail: detail
        };
      }
      return {
        status: "lulus",
        ringkasan: "Semua paragraf berada dalam " + hasil.minBaris + "-" + hasil.maksBaris + " baris efektif.",
        detail: []
      };
    }
  });
})();
