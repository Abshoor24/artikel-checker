# PROGRESS: Artikel Checker Rumah Mesin

> File ini dibaca AI di awal setiap tahap dan diperbarui di akhir setiap tahap.
> Status: ⬜ belum | 🔄 sedang dikerjakan | ✅ selesai | ⚠️ selesai dengan catatan

| Tahap | Isi | Status | Tanggal | Commit |
|-------|-----|--------|---------|--------|
| 0 | Setup repository dan struktur awal | ✅ | 2026-12-12 | `68253c4` |
| 1 | Kerangka aplikasi dan antarmuka | ✅ | 2026-12-12 | `feat(tahap-1)` |
| 2 | wpautop dan parser struktur artikel | ⬜ | | |
| 3 | Pengukuran baris visual | ⬜ | | |
| 4 | Aturan baku (S01-S13 + R01-R07) | ⬜ | | |
| 5 | Aturan tambahan per artikel | ⬜ | | |
| 6 | Cek ukuran gambar, laporan, riwayat | ⬜ | | |
| 7 | Pengujian, panduan, rilis | ⬜ | | |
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

## Catatan Perbaikan (bug)
<!-- Format: tanggal | tahap | gejala | akar masalah | perbaikan | commit -->

## Keputusan yang Mengubah Asumsi
<!-- Jika pengguna mengubah nilai di docs/asumsi.md atau AC.config, catat di sini -->
