/*
 * config.js
 * Semua nilai default dan pengaturan yang bisa diubah.
 * Nilai awal mengikuti docs/asumsi.md. Pengguna bisa mengubah lewat panel Pengaturan.
 */
window.AC = window.AC || {};

(function () {
  "use strict";

  // Nilai bawaan (tidak pernah diubah). Dipakai tombol "Kembalikan Default".
  var bawaan = {
    // --- Identitas rilis ---
    versi: "1.0.0",
    tanggalBuild: "13 Desember 2026",

    // --- Pengukuran baris visual (S04, R02) ---
    lebarKolom: {
      desktop: 700, // lebar kolom artikel di layar lebar (piksel)
      hp: 340       // lebar kolom artikel di layar HP (piksel)
    },
    fontArtikel: {
      keluarga: "system-ui, Arial, sans-serif", // jenis font artikel
      ukuran: 16,   // ukuran font artikel (piksel)
      lineHeight: 1.7 // jarak antar baris
    },
    // Desktop menentukan LULUS/GAGAL. Pilihan: "desktop" atau "keduanya".
    penentuBaris: "desktop",
    minBaris: 2,    // minimal baris efektif per paragraf
    maksBaris: 3.5, // maksimal baris efektif per paragraf

    // --- S02: jumlah paragraf di bawah tiap H2/H3 ---
    minParagrafHeading: 2,
    maksParagrafHeading: 3,

    // --- Jumlah kata (S01) ---
    jumlahKata: {
      min: 1200,
      maks: 1500
    },
    hitungHeadingDalamKata: true, // heading ikut dihitung ke jumlah kata

    // --- Nama heading penutup (tidak peka huruf besar/kecil) ---
    polaHeading: {
      kesimpulan: "Kesimpulan",
      rekomendasi: "Rekomendasi",
      video: "Video",
      faq: "FAQ"
    },

    // --- Domain dan tautan ---
    domainDiizinkan: ["rumahmesin.com"], // termasuk semua subdomain
    youtubeHanyaDiBawahVideo: true,      // tautan YouTube hanya boleh di bawah heading Video

    // --- Pengecualian S02 (2-3 paragraf per heading) ---
    pengecualianS02: {
      headingCta: true,       // heading CTA "Rekomendasi ..."
      headingVideo: true,     // heading "Video ..."
      h3DalamFaq: true,       // H3 di dalam bagian FAQ
      h2HanyaBerisiH3: true   // H2 yang hanya berisi H3 tanpa paragraf langsung
    },

    // --- Pengecualian S04 (panjang baris) ---
    pengecualianS04: {
      paragrafCtaTetapDicek: true, // paragraf CTA singkat tetap dicek
      liTidakDicek: true,          // isi <li> tidak dicek
      tabelTidakDicek: true,       // isi <table> tidak dicek
      blockquoteTidakDicek: true,  // isi <blockquote> tidak dicek
      captionTidakDicek: true      // caption gambar tidak dicek
    },

    // --- Gambar ---
    gambar: {
      maksKB: 150,        // ukuran maksimal file gambar dalam KB
      minDalamKonten: 3,  // minimal gambar di dalam konten
      maksDalamKonten: 5  // maksimal gambar di dalam konten
    },

    // --- Tag dan kategori ---
    tag: {
      minimal: 15 // minimal jumlah tag
    },
    kategoriWajib: ["Proses", "Wawasan Produk"],

    // --- Penyimpanan ---
    kunciPenyimpanan: "artikel-checker:pengaturan",
    kunciProfil: "artikel-checker:profil",
    kunciRiwayat: "artikel-checker:riwayat",
    riwayatMaks: 10
  };

  // Salin dalam supaya perubahan AC.config tidak mengubah nilai bawaan.
  function salin(objek) {
    return JSON.parse(JSON.stringify(objek));
  }

  AC.configBawaan = bawaan;
  AC.config = salin(bawaan);
})();
