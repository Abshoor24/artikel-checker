# PROMPT TAHAP 1: Kerangka Aplikasi dan Antarmuka

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `revisi-abshoor.md`, `asumsi.md`

---

Kamu adalah developer front-end berpengalaman. Baca semua file terlampir dengan teliti. Kita akan membangun "Artikel Checker Rumah Mesin" secara bertahap. Ini adalah **TAHAP 1 dari 7**.

## Tugas
Buat kerangka aplikasi dan antarmukanya saja. Belum ada logika pengecekan.

1. Buat struktur folder `src/` persis seperti di `konteks-proyek.md` bagian 4. File yang belum dikerjakan cukup berisi komentar penanda dan namespace kosong.
2. `src/index.html`: halaman tunggal, memuat semua script klasik (bukan ES module) dengan urutan benar: `config.js`, `wpautop.js`, `parser.js`, `lineMeasure.js`, file aturan, `rules/index.js`, `ui.js`, `app.js`.
3. `src/js/config.js`: isi dengan semua nilai default dari `asumsi.md` dalam satu objek `AC.config`, lengkap dengan komentar penjelasan tiap nilai.
4. Antarmuka (Bahasa Indonesia), terdiri dari:
   - **Header**: judul tool dan satu kalimat petunjuk.
   - **Panel Input Artikel**: textarea besar untuk menempel isi artikel dari tab "Text" WordPress (atau HTML). Tombol "Periksa Artikel" dan "Kosongkan". Pilihan mode input: "Otomatis", "Teks WordPress (tab Text)", "HTML siap pakai".
   - **Panel Data Artikel (metadata)**: kolom isian untuk Keyword, Internal Link 1 (URL produk), Nama Mesin, Tag (textarea, dipisah koma atau baris baru), Kategori (dua kotak centang "Proses" dan "Wawasan Produk" ditambah kolom isian bebas), Gambar Unggulan (nama file atau URL), Caption/Alt Gambar Unggulan.
   - **Area unggah gambar**: area drag and drop untuk file gambar (dipakai tahap 6). Cukup tampil dulu.
   - **Panel Pengaturan** (bisa dilipat): lebar kolom desktop dan HP, ukuran font, line-height, jenis font. Tersimpan di `localStorage` (dengan try/catch). Tombol "Kembalikan Default".
   - **Panel Hasil** (kosong dulu, dengan teks "Belum ada hasil"): akan berisi ringkasan dan daftar aturan.
   - **Panel Pratinjau** (kosong dulu).
5. Desain: bersih, modern, kontras baik, responsif. Tata letak dua kolom di layar lebar (input di kiri, hasil di kanan), satu kolom di HP. Gunakan CSS variables. Tanpa library.
6. `app.js`: pasang tombol agar saat "Periksa Artikel" ditekan, teks input dan metadata dibaca ke satu objek dan dicetak ke `console.log` (belum ada pengecekan).

## Aturan
- Jangan pakai framework, npm, build tool, ES modules, atau library eksternal.
- Harus berjalan dengan double-click `index.html`.
- Jangan membuat logika aturan dulu. Jangan mengubah isi dokumen standar.

## Output yang diminta
1. Tampilkan seluruh isi tiap file dengan nama file jelas di atas tiap blok kode.
2. Di akhir, tulis:
   - Cara menjalankan (langkah singkat untuk non-programmer).
   - Daftar hal yang harus saya coba untuk memastikan tahap ini benar.
   - Apa yang akan dikerjakan di tahap 2.

## Kriteria selesai
- Membuka `index.html` menampilkan seluruh panel tanpa error di console.
- Menekan "Periksa Artikel" mencetak objek input + metadata di console.
- Pengaturan tersimpan setelah halaman di-refresh.
