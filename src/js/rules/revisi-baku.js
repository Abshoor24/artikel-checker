/*
 * revisi-baku.js
 * Aturan revisi baku R01-R07 yang selalu aktif.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  AC.rules = AC.rules || [];

  // ---------- Pembantu khusus revisi ----------

  function adaYouTube(elemen) {
    if (!elemen) {
      return false;
    }
    var u = AC.aturanUtil;

    function cekUrl(nilai) {
      var info = u.infoUrl(nilai);
      return !!(info && !info.relatif && u.domainYouTube(info.host));
    }

    var tag = elemen.tagName ? elemen.tagName.toLowerCase() : "";
    if (tag === "a" && cekUrl(elemen.getAttribute("href"))) {
      return true;
    }
    if ((tag === "iframe" || tag === "embed") && cekUrl(elemen.getAttribute("src"))) {
      return true;
    }
    var daftar = elemen.querySelectorAll
      ? elemen.querySelectorAll("a[href],iframe[src],embed[src]")
      : [];
    for (var i = 0; i < daftar.length; i++) {
      var node = daftar[i];
      var nama = node.tagName ? node.tagName.toLowerCase() : "";
      if (nama === "a" && cekUrl(node.getAttribute("href"))) {
        return true;
      }
      if ((nama === "iframe" || nama === "embed") && cekUrl(node.getAttribute("src"))) {
        return true;
      }
    }
    return false;
  }

  // R01 - Tidak boleh ada link keluar selain rumahmesin.com.
  AC.rules.push({
    id: "R01",
    nama: "Tidak ada link keluar (selain YouTube di Video)",
    jenis: "revisi",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var daftar = artikel.link || [];
      var detail = [];

      for (var i = 0; i < daftar.length; i++) {
        var link = daftar[i];
        if (link.elemen && link.elemen.closest &&
            link.elemen.closest("#ez-toc-container,#toc_container,.toc,.ez-toc-container")) {
          continue;
        }

        var info = u.infoUrl(link.href);
        if (info && info.relatif) {
          continue;
        }
        if (info && u.hostDiizinkan(info.host, config)) {
          continue;
        }
        var youtube = !!(info && u.domainYouTube(info.host));
        if (youtube && (!config.youtubeHanyaDiBawahVideo || u.linkDiBawahVideo(link, config))) {
          continue;
        }

        var heading = link.headingInduk && link.headingInduk.teks ? link.headingInduk.teks : "tanpa heading";
        detail.push({
          lokasi: "Link di bawah \"" + heading + "\"",
          pesan: "Link keluar: " + link.href + " (anchor: \"" + (link.anchor || "") + "\").",
          saran: youtube
            ? "Pindahkan link YouTube ke bawah heading Video atau hapus."
            : "Hapus link keluar atau ganti dengan tautan rumahmesin.com."
        });
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: detail.length + " link keluar ditemukan.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Semua link mengarah ke rumahmesin.com atau YouTube di bagian Video.", detail: [] };
    }
  });

  // R02 - Tidak ada paragraf yang hanya 1 baris.
  AC.rules.push({
    id: "R02",
    nama: "Tidak ada paragraf 1 baris",
    jenis: "revisi",
    jalankan: function (artikel, meta, config, konteks) {
      var hasil = konteks && konteks.hasilBaris;
      if (!hasil || !hasil.paragraf) {
        return { status: "lewati", ringkasan: "Pengukuran baris belum tersedia.", detail: [] };
      }

      var detail = [];
      for (var i = 0; i < hasil.paragraf.length; i++) {
        var it = hasil.paragraf[i];
        if (!it || it.status === "lewati" || it.dalamBlokKhusus || !it.desktop) {
          continue;
        }
        if (it.desktop.n > 1) {
          continue;
        }
        var heading = it.headingInduk && it.headingInduk.teks ? " · " + it.headingInduk.teks : "";
        var cuplikan = String(it.teks || "").slice(0, 50);
        if ((it.teks || "").length > 50) {
          cuplikan += "…";
        }
        detail.push({
          lokasi: "P" + it.indeks + heading,
          pesan: "Paragraf hanya " + it.desktop.n + " baris. Cuplikan: \"" + cuplikan + "\"",
          saran: "Tambahkan satu kalimat agar paragraf minimal 2 baris.",
          gulirParagraf: it.indeks
        });
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: detail.length + " paragraf hanya 1 baris.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Tidak ada paragraf yang hanya 1 baris.", detail: [] };
    }
  });

  // R03 - Alt text dan caption gambar = teks heading di atasnya.
  AC.rules.push({
    id: "R03",
    nama: "Alt dan caption gambar = heading di atasnya",
    jenis: "revisi",
    jalankan: function (artikel) {
      var u = AC.aturanUtil;
      var daftar = artikel.gambar || [];
      if (!daftar.length) {
        return { status: "lewati", ringkasan: "Tidak ada gambar di dalam konten.", detail: [] };
      }

      var detail = [];
      for (var i = 0; i < daftar.length; i++) {
        var g = daftar[i];
        var lokasi = "Gambar " + (i + 1) + (g.namaFile ? " (" + g.namaFile + ")" : "");
        if (!g.headingDiAtas) {
          detail.push({
            lokasi: lokasi,
            pesan: "Gambar tidak memiliki heading di atasnya.",
            saran: "Letakkan gambar di bawah heading dan samakan alt/caption dengan teks heading."
          });
          continue;
        }
        var harap = u.normalisasiHeading(g.headingDiAtas.teks);
        var alt = u.normalisasiHeading(g.alt);
        var caption = u.normalisasiHeading(g.caption);
        var salah = [];
        if (alt !== harap) {
          salah.push("alt \"" + (g.alt || "") + "\"");
        }
        if (caption !== harap) {
          salah.push("caption \"" + (g.caption || "") + "\"");
        }
        if (salah.length) {
          detail.push({
            lokasi: lokasi,
            pesan: salah.join(" dan ") + " tidak sama dengan heading \"" + g.headingDiAtas.teks + "\".",
            saran: "Samakan alt dan caption dengan teks heading di atas gambar."
          });
        }
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: detail.length + " gambar alt/caption-nya tidak sesuai heading.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Semua alt dan caption gambar sesuai heading di atasnya.", detail: [] };
    }
  });

  // R04 - Caption gambar unggulan diambil dari keyword.
  AC.rules.push({
    id: "R04",
    nama: "Caption gambar unggulan = keyword",
    jenis: "revisi",
    jalankan: function (artikel, meta) {
      var u = AC.aturanUtil;
      var keyword = String((meta && meta.keyword) || "").trim();
      var caption = String((meta && meta.captionUnggulan) || "").trim();

      if (!keyword) {
        return { status: "lewati", ringkasan: "Keyword belum diisi.", detail: [] };
      }
      if (!caption) {
        return {
          status: "gagal",
          ringkasan: "Caption/alt gambar unggulan belum diisi.",
          detail: [{
            lokasi: "Caption/alt gambar unggulan",
            pesan: "Caption/alt gambar unggulan kosong.",
            saran: "Isi dengan keyword: \"" + keyword + "\"."
          }]
        };
      }
      if (u.normalisasi(caption) !== u.normalisasi(keyword)) {
        return {
          status: "gagal",
          ringkasan: "Caption/alt gambar unggulan tidak sama dengan keyword.",
          detail: [{
            lokasi: "Caption/alt gambar unggulan",
            pesan: "Isi saat ini \"" + caption + "\", seharusnya \"" + keyword + "\".",
            saran: "Samakan caption/alt dengan keyword."
          }]
        };
      }
      return { status: "lulus", ringkasan: "Caption/alt gambar unggulan sama dengan keyword.", detail: [] };
    }
  });

  // R05 - Heading CTA berupa H3 dan ditanami internal link 1.
  AC.rules.push({
    id: "R05",
    nama: "Heading CTA H3 dan berisi link produk",
    jenis: "revisi",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var cta = u.headingCocok(artikel, u.pola(config, "rekomendasi", "Rekomendasi"));

      if (!cta.length) {
        return {
          status: "gagal",
          ringkasan: "Heading CTA Rekomendasi tidak ditemukan.",
          detail: [{
            lokasi: "Struktur heading",
            pesan: "Tidak ada heading berawalan \"Rekomendasi\".",
            saran: "Buat heading CTA bertipe H3 dan beri link produk."
          }]
        };
      }

      var h = cta[0];
      var detail = [];
      if (h.level !== 3) {
        detail.push({
          lokasi: "H" + h.level + " " + h.teks,
          pesan: "Heading CTA bertipe H" + h.level + ", harus H3.",
          saran: "Ubah heading CTA menjadi H3."
        });
      }

      var target = u.internalLink(meta);
      if (!target) {
        detail.push({
          lokasi: "Internal link 1",
          pesan: "Internal link 1 belum diisi sehingga link CTA tidak dapat dicocokkan.",
          saran: "Isi Internal Link 1 di form Data Artikel."
        });
        return {
          status: detail.length > 1 || h.level !== 3 ? "gagal" : "peringatan",
          ringkasan: "Data internal link 1 belum lengkap.",
          detail: detail
        };
      }

      var kunciTarget = u.kunciUrl(target);
      var anchors = h.elemen ? h.elemen.querySelectorAll("a[href]") : [];
      var cocok = false;
      var daftar = [];
      for (var i = 0; i < anchors.length; i++) {
        var href = anchors[i].getAttribute("href") || "";
        daftar.push(href);
        if (u.kunciUrl(href) === kunciTarget) {
          cocok = true;
        }
      }
      if (!cocok) {
        detail.push({
          lokasi: "H3 " + h.teks,
          pesan: "Heading CTA tidak memuat link ke " + target + ". Link yang ada: " +
            (daftar.length ? daftar.join("; ") : "tidak ada") + ".",
          saran: "Tanam link internal 1 pada heading CTA."
        });
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: "Heading CTA belum sesuai ketentuan.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Heading CTA bertipe H3 dan memuat internal link 1.", detail: [] };
    }
  });

  // R06 - Heading "Video ..." berupa H3 dengan link YouTube di bawahnya.
  AC.rules.push({
    id: "R06",
    nama: "Heading Video H3 dengan link YouTube",
    jenis: "revisi",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var video = u.headingCocok(artikel, u.pola(config, "video", "Video"));
      if (!video.length) {
        return { status: "lewati", ringkasan: "Tidak ada heading Video.", detail: [] };
      }

      var h = video[0];
      var detail = [];
      if (h.level !== 3) {
        detail.push({
          lokasi: "H" + h.level + " " + h.teks,
          pesan: "Heading Video bertipe H" + h.level + ", harus H3.",
          saran: "Ubah heading Video menjadi H3."
        });
      }

      var ditemukan = false;
      var next = h.elemen ? h.elemen.nextElementSibling : null;
      var aman = 0;
      while (next && aman < 4) {
        if (/^h[1-6]$/i.test(next.tagName || "")) {
          break;
        }
        if (adaYouTube(next)) {
          ditemukan = true;
          break;
        }
        next = next.nextElementSibling;
        aman++;
      }

      if (!ditemukan) {
        detail.push({
          lokasi: "H3 " + h.teks,
          pesan: "Tidak ditemukan link/embed YouTube tepat di bawah heading Video.",
          saran: "Letakkan link atau embed YouTube di bawah heading Video."
        });
      }

      if (detail.length) {
        return { status: "gagal", ringkasan: "Bagian Video belum sesuai ketentuan.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Heading Video H3 memiliki link YouTube di bawahnya.", detail: [] };
    }
  });

  // R07 - Heading penutup tidak boleh memiliki heading turunan.
  AC.rules.push({
    id: "R07",
    nama: "Heading penutup tanpa sub-heading",
    jenis: "revisi",
    jalankan: function (artikel, meta, config) {
      var u = AC.aturanUtil;
      var pola = [
        u.pola(config, "kesimpulan", "Kesimpulan"),
        u.pola(config, "rekomendasi", "Rekomendasi"),
        u.pola(config, "video", "Video")
      ];
      var daftar = artikel.heading || [];
      var detail = [];
      var diperiksa = 0;

      for (var i = 0; i < daftar.length; i++) {
        var h = daftar[i];
        var penutup = false;
        for (var j = 0; j < pola.length; j++) {
          if (u.cocokAwalan(h.teks, pola[j])) {
            penutup = true;
            break;
          }
        }
        if (!penutup) {
          continue;
        }
        diperiksa++;
        if (h.anak && h.anak.length) {
          var namaAnak = [];
          for (var k = 0; k < h.anak.length; k++) {
            namaAnak.push("H" + h.anak[k].level + " " + h.anak[k].teks);
          }
          detail.push({
            lokasi: "H" + h.level + " " + h.teks,
            pesan: "Memiliki heading turunan: " + namaAnak.join("; ") + ".",
            saran: "Hapus sub-heading di bawah heading penutup."
          });
        }
      }

      if (!diperiksa) {
        return { status: "lewati", ringkasan: "Tidak ada heading penutup.", detail: [] };
      }
      if (detail.length) {
        return { status: "gagal", ringkasan: detail.length + " heading penutup memiliki sub-heading.", detail: detail };
      }
      return { status: "lulus", ringkasan: "Heading penutup tidak memiliki sub-heading.", detail: [] };
    }
  });
})();
