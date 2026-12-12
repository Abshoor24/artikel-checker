# PROMPT TAHAP 3: Pengukuran Baris Visual

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1-2.

---

Ini adalah **TAHAP 3 dari 7**. Ini tahap paling kritis karena inilah yang menyelesaikan masalah "di kode 2 baris, di website 1 baris". Tampilkan hanya file yang baru atau berubah.

## Tugas

### A. `src/js/lineMeasure.js`
Buat `AC.ukurBaris(paragraf, lebarPx, gaya)` dan `AC.ukurSemua(artikel, config)`.

Cara kerja:
1. Buat satu kontainer tersembunyi (`position:absolute; left:-99999px; visibility:hidden`) dengan `width = lebarPx`, `font-family`, `font-size`, `line-height`, `word-break`, `overflow-wrap` sesuai gaya (default dari `AC.config`). Pastikan `box-sizing: content-box` dan tanpa padding.
2. Untuk tiap paragraf, salin `innerHTML` ke elemen `<p>` di kontainer (pertahankan tag inline seperti `<a>`, `<strong>`, `<em>`, `<br>`), margin 0.
3. Ukur dengan `Range.selectNodeContents(p)` dan `getClientRects()`. Kelompokkan kotak berdasarkan posisi `top` (bulatkan, toleransi 2px) menjadi baris-baris. Jumlah kelompok = jumlah baris (`n`).
4. Isi baris terakhir: `fill = (right_maks_baris_terakhir - left_kontainer) / lebarPx`, dibatasi 0 sampai 1.
5. `barisEfektif = (n - 1) + fill`.
6. Kembalikan `{ n, fill, barisEfektif }`.
7. Tunggu font siap: gunakan `document.fonts.ready` sebelum mengukur, dan sediakan versi async `AC.ukurSemuaAsync`.
8. Bersihkan kontainer setelah selesai (atau gunakan ulang satu kontainer).

Pengukuran dilakukan untuk dua lebar: `config.lebarDesktop` dan `config.lebarHP`.

### B. Klasifikasi per paragraf
Fungsi `AC.nilaiBaris(hasil, config)`:
- `n < config.minBaris` (default 2) → `"terlalu-pendek"`
- `barisEfektif > config.maksBaris` (default 3,5) → `"terlalu-panjang"`
- selain itu → `"ok"`
Paragraf dengan `dalamBlokKhusus = true` dilewati (status `"lewati"`).

### C. Pratinjau yang meniru website
- `src/css/article-preview.css`: gaya pratinjau artikel (lebar, font, line-height, margin paragraf, gaya heading, gambar responsif) mengikuti `AC.config`, dan dapat diubah lewat panel Pengaturan.
- Panel Pratinjau menampilkan artikel hasil render dengan lebar kolom desktop; tersedia tombol "Lihat lebar HP" untuk menyempitkan.
- Tiap paragraf diberi atribut `data-p="<indeks>"`. Paragraf yang bermasalah diberi garis tepi berwarna dan label kecil, misalnya "P12: 1 baris (min 2)".
- Klik pada nama masalah di hasil menggulir pratinjau ke paragraf tersebut.

### D. Integrasi UI sementara
Di Panel Hasil, tambahkan tabel diagnostik baris: untuk tiap paragraf tampilkan nomor, heading induk, 50 karakter pertama, jumlah baris desktop, jumlah baris HP, baris efektif, dan status. Beri ringkasan total paragraf "terlalu pendek" dan "terlalu panjang" untuk desktop dan HP.

## Aturan
- Gunakan `getClientRects` pada `Range`, bukan perkiraan dari jumlah karakter.
- Tanpa ES modules, tanpa library.
- Semua teks Bahasa Indonesia.

## Output yang diminta
1. Isi lengkap file yang baru/berubah.
2. Dua teks uji untuk saya tempel: satu paragraf yang pasti 1 baris di lebar 700px, dan satu paragraf yang pasti lebih dari 3,5 baris. Sebutkan hasil yang seharusnya muncul.
3. Penjelasan singkat cara memeriksa akurasi: bandingkan hitungan tool dengan tampilan website asli, dan cara menyesuaikan lebar/font di panel Pengaturan bila selisih.
4. Cara menjalankan dan ringkasan tahap 4.

## Kriteria selesai
- Mengubah lebar kolom di Pengaturan mengubah jumlah baris secara nyata.
- Paragraf 1 baris di desktop ditandai "terlalu pendek".
- Pratinjau menyorot paragraf bermasalah dan klik pada hasil menggulir ke paragraf yang benar.
