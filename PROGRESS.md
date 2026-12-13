# PROGRESS: Artikel Checker Rumah Mesin

> File ini dibaca AI di awal setiap tahap dan diperbarui di akhir setiap tahap.
> Status: ⬜ belum | 🔄 sedang dikerjakan | ✅ selesai | ⚠️ selesai dengan catatan

| Tahap | Isi | Status | Tanggal | Commit |
|-------|-----|--------|---------|--------|
| 0 | Setup repository dan struktur awal | ✅ | 2026-12-12 | `68253c4` |
| 1 | Kerangka aplikasi dan antarmuka | ✅ | 2026-12-12 | `feat(tahap-1)` |
| 2 | wpautop dan parser struktur artikel | ✅ | 2026-12-12 | `feat(tahap-2)` |
| 3 | Pengukuran baris visual | ✅ | 2026-12-13 | `feat(tahap-3)` |
| 4 | Aturan baku (S01-S13 + R01-R07) | ✅ | 2026-12-13 | `feat(tahap-4)` |
| 5 | Aturan tambahan per artikel | ✅ | 2026-12-13 | `feat(tahap-5)` |
| 6 | Cek ukuran gambar, laporan, riwayat | Selesai | 2026-12-13 | `feat(tahap-6)` |
| 7 | Pengujian, panduan, rilis | ✅ | 2026-12-13 | `feat(tahap-7)` |
| F2 | (Opsional) REST API + penilaian AI | ⬜ | | |

## Ringkasan Hasil per Tahap
<!-- Isi maksimal 5 butir per tahap: apa yang dibuat, keputusan penting, hal yang belum teruji -->

### Tahap 0 - Setup repository (2026-12-12)
- Repository git dibuat pada branch `main`, terhubung ke `origin` GitHub.
- Struktur awal: `README.md`, `PROGRESS.md`, `.gitignore`, `docs/`, `prompts/`, `src/css/`, `src/js/rules/`, `tests/`.
- Commit awal `68253c4` berisi 20 file, berhasil di-push ke GitHub.

### Tahap 1 - Kerangka aplikasi dan antarmuka (2026-12-12)
- Struktur `src/` lengkap: `index.html`, `css/style.css`, `css/article-preview.css`, 6 file JS inti, dan 16 file JS aturan (s01-s13, revisi-baku, revisi-artikel, index).
- `index.html` memuat semua panel (Input, Data Artikel, Gambar, Pengaturan lipat, Hasil, Pratinjau) dan script klasik dengan urutan benar (tanpa ES module).
- `config.js` berisi semua nilai default dari `docs/asumsi.md` dalam `AC.config`, plus `AC.configBawaan` untuk tombol "Kembalikan Default".
- `ui.js` menyimpan pengaturan lebar/font di `localStorage` (try/catch), menerapkan CSS variable, membaca input + metadata; `app.js` mencetak objek ke console saat "Periksa Artikel".
- Belum teruji: tampilan visual/responsif di browser sungguhan, lalu lintas drag & drop gambar (baru tampilan), serta seluruh logika wpautop/parser/lineMeasure/aturan (masih placeholder Tahap 2-5).

### Tahap 2 - wpautop dan parser struktur artikel (2026-12-12)
- `wpautop.js`: port perilaku wpautop (normalisasi baris, hapus komentar Gutenberg, lindungi `<pre>/<script>/<style>`, blok tidak dibungkus `<p>`, enter tunggal menjadi `<br />`, hapus `<p>` kosong) + `AC.deteksiMode` + konversi `[caption]` menjadi `<figure>/<figcaption>`.
- `parser.js`: `AC.parseArtikel(teks, mode)` menghasilkan `htmlAkhir`, `dom`, `blok`, `heading` (hierarki + `anak`), `bagian` (dengan `sub`), `paragraf` (`headingInduk`, `dalamBlokKhusus`), `gambar` (`namaFile`, `caption`, `headingDiAtas`, `posisiDiBawahH2`), `link` (`domain`), dan `opening`; plus `AC.hitungKata` yang mengabaikan daftar isi/shortcode/komentar dan menghormati `config.hitungHeadingDalamKata`.
- UI sementara: tombol "Periksa Artikel" menampilkan tabel diagnostik (mode, kata, paragraf, gambar, link, heading per level), daftar heading berindentasi, dan kotak lipat "Lihat HTML hasil wpautop".
- Keputusan: mode "HTML siap pakai" melewati wpautop (hanya konversi caption) agar `<p>` yang sudah ada tidak dibungkus ganda; mode "Teks WordPress"/otomatis tetap memakai wpautop.
- Uji terverifikasi: Node untuk wpautop/deteksiMode; Edge headless untuk parseArtikel, hitungKata, dan integrasi tombol. Belum teruji: tampilan visual CSS, artikel WordPress nyata yang sangat kompleks, dan performa pada artikel sangat panjang.

### Tahap 3 - Pengukuran baris visual (2026-12-13)
- `lineMeasure.js`: `AC.ukurBaris` menyalin `innerHTML` paragraf ke kontainer tersembunyi (content-box, tanpa padding), mengukur dengan `Range.getClientRects()`, mengelompokkan kotak per `top` (toleransi 2px), lalu menghitung `fill` dan `barisEfektif`; `AC.ukurSemua` mengukur dua lebar (desktop & HP) sekaligus dan membersihkan kontainer; `AC.ukurSemuaAsync` menunggu `document.fonts.ready`.
- `AC.nilaiBaris`: `n < minBaris` → terlalu pendek, `barisEfektif > maksBaris` → terlalu panjang, selain itu ok; paragraf `dalamBlokKhusus` dan paragraf tanpa teks dilewati.
- UI: ringkasan 4 kartu (pendek/panjang × desktop/HP), tabel diagnostik per paragraf (no, heading induk, 50 karakter, baris desktop/HP, baris efektif, status), dan nomor paragraf bermasalah bisa diklik untuk menggulir pratinjau.
- Pratinjau: lebar tetap sesuai `AC.config` (desktop/HP bisa ditukar tombol), DOM disanitasi (buang script/style dan atribut `on*`/`javascript:`), tiap paragraf diberi `data-p`, paragraf bermasalah diberi label "P12: 1 baris (min 2)" + sorotan; perubahan pengaturan mengukur ulang otomatis (debounce 300ms).
- Keputusan: paragraf kosong dilewati; lebar pratinjau dibuat tetap (bukan `max-width`) agar sama dengan kontainer pengukur; `lineMeasure` menerima kunci `lebarKolom` maupun `lebarDesktop`/`lebarHP`. Terverifikasi: Node syntax 22 file, Edge headless pengukuran (pendek 1 baris; panjang 6,52 baris efektif di 700px dan 14 baris di 340px) dan 27 pemeriksaan UI semuanya lulus.

### Tahap 4 - Aturan baku S01-S13 dan R01-R07 (2026-12-13)
- `rules/index.js`: utilitas bersama (`AC.aturanUtil`: normalisasi heading, pola config, URL/host, daftar tag/kategori, peta bagian/induk, pencocokan heading, posisi relatif, link di bawah Video) dan `AC.runAllRules` yang menangkap error per aturan (aturan error menjadi `peringatan`, aturan lain tetap jalan).
- 13 file aturan `s01`-`s13` + `revisi-baku.js` (R01-R07) dengan pesan lokasi dan saran Bahasa Indonesia; batas angka diambil dari `AC.config` (termasuk `minParagrafHeading`, `maksParagrafHeading`, `polaHeading.faq` yang baru ditambahkan).
- UI hasil: banner "Siap terbit"/"Belum siap, N masalah", 4 kartu hitung, kartu aturan (GAGAL di atas, kartu GAGAL terbuka otomatis, detail + tombol gulir paragraf), checklist manual S06/S12, dan tabel diagnostik baris lama dilipat di bagian "Diagnostik".
- `app.js` menyimpan metadata terakhir, menjalankan `AC.runAllRules` setelah `AC.ukurSemuaAsync`, dan menjalankan ulang aturan saat pengaturan berubah; `style.css` menambah gaya banner, kartu aturan, checklist, dan lipatan diagnostik.
- Keputusan: gambar CTA yang berada di bawah H3 ditandai S13 sebagai `peringatan` (bukan gagal) agar CTA tetap bisa lolos; S04 tetap `peringatan` saat masalah hanya muncul di lebar HP (desktop penentu LULUS/GAGAL). Terverifikasi: syntax semua JS, 29 uji aturan Edge (20 ID, status, skenario rusak, isolasi error), 27 uji UI Edge, serta regresi wpautop 17/17, parser 32/32, dan pengukuran baris.

### Tahap 5 - Aturan tambahan per artikel (2026-12-13)
- `rules/revisi-artikel.js`: enam jenis aturan (`heading-tidak-boleh-ada`, `heading-minimal-subheading`, `heading-tanpa-list`, `heading-wajib-ada`, `heading-harus-level`, `kata-harus-ada-di-heading`) dengan `AC.buatAturanDariDefinisi(def)`; pencocokan heading mengabaikan huruf besar, nomor, spasi, dan mendukung teks sebagian.
- `rules/index.js`: `meta.aturanTambahan` diubah menjadi aturan `jenis: "artikel"`, aturan nonaktif dilewati, ID otomatis `A01` dst. unik, dan error satu aturan tidak menghentikan aturan lain.
- UI panel "Revisi untuk Artikel Ini": form dinamis per jenis, tambah/hapus/nonaktifkan aturan, contoh Mesin Perontok Padi (A01-A07), daftar aturan, catatan, serta hasil kelompok terpisah "Revisi artikel ini".
- Profil artikel disimpan di `localStorage` (`artikel-checker:profil`), bisa dimuat/dihapus, diekspor/diimpor JSON; profil menyimpan metadata, aturan, dan cek manual.
- Empat cek manual (gambar/CTA/tag/topik) wajib tercentang agar banner "Siap terbit"; ringkasan cek manual tampil di hasil. Terverifikasi: syntax 22 file JS, 29 uji aturan Edge Tahap 5, 43 uji UI Edge, regresi 29 uji aturan Tahap 4 dan 27 uji UI Tahap 4, parser 32/32, pengukuran baris, serta ekspor/impor JSON.

### Tahap 6 - Cek ukuran gambar, laporan, dan riwayat (2026-12-13)
- `laporan.js`: laporan teks/HTML ber-CSS inline, salin ke clipboard dengan fallback `execCommand`, unduh `.txt`/`.html`, dan riwayat 10 pemeriksaan terakhir di `localStorage`.
- Panel Gambar Artikel menerima banyak file lewat drag & drop/tombol; file divalidasi, dibaca dimensinya dengan `Image` + `URL.createObjectURL` (URL dilepas), lalu metadata `{nama, ukuranKB, lebar, tinggi, tipe}` dikirim ke aturan.
- `AC.gambarUtil` mencocokkan nama file WordPress (abaikan `-300x200`, `-scaled`, dan besar/kecil huruf); S11 kini menandai file >150KB GAGAL dengan nama/ukuran, file belum diunggah PERINGATAN, dan tanpa file DILEWATI. Jumlah gambar di luar 3-5 tetap GAGAL.
- UI hasil menampilkan tabel gambar (pratinjau, nama, ukuran, status, heading, alt, caption), tautan kompresor, toolbar laporan, riwayat dengan selisih jumlah masalah, tombol "Periksa Ulang", Ctrl+Enter, serta lencana "Sudah diperbaiki"/"Baru".
- Keputusan: perbandingan memakai hasil pemeriksaan eksplisit terakhir; perubahan pengaturan/revisi/unggah gambar memicu pemeriksaan ulang tanpa menyimpan riwayat. Terverifikasi: syntax 23 file JS, 35 uji Tahap 6 Edge (termasuk unggah 3 file, tabel, laporan, riwayat, diff, Ctrl+Enter), 29 uji aturan, 43 uji UI Tahap 5, 27 uji UI Tahap 4, 29 uji aturan Tahap 5, parser 32/32, dan pengukuran baris. Belum teruji: izin clipboard dan unduhan di semua browser nyata.

### Tahap 7 - Pengujian, panduan, dan rilis (2026-12-13)
- `tests/README-uji.md`: dokumentasi pemetaan kesalahan `tests/sample-gagal.txt` ke aturan yang harus GAGAL serta metadata uji `tests/sample-lulus.txt`.
- Audit akurasi & ketahanan: verifikasi penanganan `srcset`/`alt` di `parser.js`, `deteksiMode` di `wpautop.js`, pesan error Bahasa Indonesia di `app.js`, serta versi & tanggal build di footer `index.html`.
- `PANDUAN.md`: panduan lengkap untuk non-programmer (cara buka lokal/Netlify Drop/GitHub Pages, ambil teks WordPress, isi metadata/gambar/revisi, baca hasil, kalibrasi pengukuran baris dengan Inspect, dan FAQ).
- Terverifikasi: `node --check` pada seluruh 23 file `.js` di `src/js/` lulus tanpa error.
- Belum teruji di sesi ini: uji visual browser langsung pada `sample-lulus.txt` dan `sample-gagal.txt`, serta uji responsif HP/lintas browser (Chrome, Edge, Firefox).

## Catatan Perbaikan (bug)
<!-- Format: tanggal | tahap | gejala | akar masalah | perbaikan | commit -->

## Keputusan yang Mengubah Asumsi
<!-- Jika pengguna mengubah nilai di docs/asumsi.md atau AC.config, catat di sini -->
