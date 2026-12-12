# PROMPT TAHAP 7: Pengujian, Perapian, dan Rilis

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `revisi-abshoor.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1-6.

---

Ini adalah **TAHAP 7 dari 7** (terakhir). Fokus: memastikan akurat, stabil, dan siap dipakai hari Senin.

## Tugas

### A. Artikel uji di `tests/`
Buat dua file teks (format tab "Text" WordPress):
1. `tests/sample-lulus.txt`: artikel yang harus LULUS semua aturan baku (1200-1500 kata, H2/H3 dengan 2-3 paragraf, paragraf 2-3,5 baris di lebar 700px, H3 bernomor, 3-5 gambar tepat di bawah H2 dengan alt = caption = heading, CTA H3 dengan link produk, link homepage, heading Kesimpulan, heading Video H3 + link YouTube). Gunakan topik mesin perontok padi dan metadata contoh (keyword, tag 15+, kategori).
2. `tests/sample-gagal.txt`: artikel dengan kesalahan disengaja, minimal 10 jenis (paragraf 1 baris, paragraf terlalu panjang, H3 tanpa numbering, link luar, gambar di bawah H3, jumlah kata kurang, dsb.).
3. `tests/README-uji.md`: tabel "kesalahan yang disengaja → aturan yang harus GAGAL" supaya mudah diverifikasi.

### B. Audit akurasi
Telusuri kode dan perbaiki bug pada:
- Paragraf yang mengandung `<br />`, link panjang, atau kata sangat panjang.
- Heading dengan entitas HTML (`&amp;`, `&nbsp;`) dan karakter khusus.
- Gambar tanpa alt, gambar di dalam link, gambar dengan `srcset`.
- Artikel kosong, artikel tanpa heading, input sangat besar (5000+ kata) agar tidak membuat halaman macet.
- Mode otomatis salah deteksi pada teks yang tercampur (sebagian ber-tag, sebagian tidak).
Buat daftar bug yang ditemukan dan perbaikannya.

### C. Ketahanan
- Tangani semua error dengan pesan Bahasa Indonesia yang jelas (jangan hanya di console).
- Pastikan tool berjalan di Chrome, Edge, dan Firefox terbaru, dan di HP (layout tidak patah).
- Pastikan tidak ada permintaan jaringan saat tool dipakai (selain membuka tautan kompresor oleh pengguna).
- Aksesibilitas dasar: label form, fokus keyboard, kontras warna.

### D. Panduan Pengguna
Buat `PANDUAN.md` untuk non-programmer:
1. Cara membuka tool.
2. Cara mengambil teks dari tab "Text" WordPress.
3. Cara mengisi data artikel dan aturan revisi.
4. Cara membaca hasil dan memperbaiki artikel.
5. **Cara menyamakan pengukuran baris dengan website**: langkah klik kanan > Inspect pada paragraf artikel, catat lebar dan ukuran font, isi di Pengaturan; bandingkan hitungan tool dengan tampilan asli pada 3 paragraf contoh.
6. Pertanyaan umum (kenapa hasil beda dengan website, cara menambah aturan, cara membackup profil).

### E. Rilis
Jelaskan tiga cara memakai tool: (1) buka `index.html` langsung dari laptop, (2) upload ke Netlify Drop, (3) GitHub Pages. Beri langkah singkat untuk dua cara terakhir.

### F. Sentuhan akhir
- Tampilkan versi tool dan tanggal build di footer.
- Bersihkan komentar dan kode mati; pastikan struktur folder sesuai `konteks-proyek.md`.

## Aturan
- Jangan menambah fitur baru di luar daftar ini.
- Jangan mengubah perilaku aturan tanpa menjelaskan alasannya.

## Output yang diminta
1. Isi lengkap file yang baru/berubah.
2. Laporan uji: tabel hasil tiap skenario (lulus/gagal) dan daftar bug yang diperbaiki.
3. Daftar keterbatasan yang masih ada (jujur), dan rekomendasi fase 2.

## Kriteria selesai
- `sample-lulus.txt` menghasilkan banner "Siap terbit".
- `sample-gagal.txt` menghasilkan GAGAL tepat pada aturan yang diharapkan.
- Pengguna non-programmer bisa memakai tool hanya dengan `PANDUAN.md`.
