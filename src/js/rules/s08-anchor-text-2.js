/*
 * s08-anchor-text-2.js
 * S08 - Anchor Text 2: link ke homepage rumahmesin.com dengan pola anchor tertentu.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  AC.rules.push({
    id: "S08",
    nama: "Anchor Text 2 (link homepage)",
    jenis: "baku",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var namaMesin = u.normalisasi(meta && meta.namaMesin);
      var daftar = artikel.link || [];
      var homepage = [];

      for (var i = 0; i < daftar.length; i++) {
        var info = u.infoUrl(daftar[i].href);
        if (!info || info.relatif) {
          continue;
        }
        if (!u.hostDiizinkan(info.host, config)) {
          continue;
        }
        if (info.path !== "" && info.path !== "/") {
          continue;
        }
        homepage.push({
          link: daftar[i],
          posisi: u.posisiRelatif(artikel, daftar[i].elemen)
        });
      }

      if (!homepage.length) {
        return {
          status: "gagal",
          ringkasan: "Link ke homepage rumahmesin.com tidak ditemukan.",
          detail: [{
            lokasi: "Seluruh artikel",
            pesan: "Tidak ada link ke homepage rumahmesin.com.",
            saran: "Tambahkan link homepage dengan anchor yang sesuai di awal, tengah, atau akhir artikel."
          }]
        };
      }

      var cocok = [];
      var ditolak = [];

      for (var j = 0; j < homepage.length; j++) {
        var anchor = u.normalisasi(homepage[j].link.anchor);
        var valid = false;
        if (namaMesin && anchor.indexOf(namaMesin) !== -1) {
          valid = true;
        }
        if (anchor.indexOf("rumah mesin") !== -1) {
          valid = true;
        }
        if (anchor.indexOf("usaha") !== -1 || anchor.indexOf("bisnis") !== -1) {
          valid = true;
        }
        if (anchor === "pusat mesin usaha anda") {
          valid = true;
        }
        if (valid) {
          cocok.push(homepage[j]);
        } else {
          ditolak.push(homepage[j]);
        }
      }

      if (!cocok.length) {
        var detail = [];
        for (var k = 0; k < ditolak.length; k++) {
          detail.push({
            lokasi: "Link homepage (" + ditolak[k].posisi + ")",
            pesan: "Anchor \"" + ditolak[k].link.anchor + "\" belum sesuai pola.",
            saran: "Gunakan nama mesin, \"Rumah Mesin\", kata \"usaha/bisnis\", atau \"Pusat Mesin Usaha Anda\"."
          });
        }
        return { status: "gagal", ringkasan: "Link homepage ditemukan, tetapi anchor belum sesuai.", detail: detail };
      }

      var posisi = [];
      for (var m = 0; m < cocok.length; m++) {
        posisi.push(cocok[m].posisi);
      }
      return {
        status: "lulus",
        ringkasan: "Link homepage valid (" + posisi.join(", ") + ").",
        detail: []
      };
    }
  });
})();
