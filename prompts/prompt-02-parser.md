# PROMPT TAHAP 2: Meniru wpautop dan Membaca Struktur Artikel

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1.

---

Ini adalah **TAHAP 2 dari 7**. Tahap 1 sudah selesai (kode terlampir). Jangan menulis ulang file yang tidak perlu diubah; tampilkan hanya file yang baru atau berubah.

## Latar belakang
Teks dari tab "Text" WordPress tidak berisi tag `<p>`. WordPress mengubahnya lewat `wpautop`. Agar hitungan paragraf sama dengan website, kita harus meniru perilaku itu.

## Tugas

### A. `src/js/wpautop.js`
Port fungsi `wpautop` WordPress ke JavaScript (parameter `br = true`), tersedia sebagai `AC.wpautop(teks)`. Perilaku minimal:
- Normalisasi `\r\n` menjadi `\n`.
- Dua enter atau lebih (baris kosong) = paragraf baru `<p>...</p>`.
- Satu enter di dalam paragraf = `<br />`.
- Tidak membungkus elemen blok dengan `<p>`: `h1-h6, ul, ol, li, table, figure, figcaption, blockquote, div, pre, hr`, dan shortcode `[caption]...[/caption]`.
- Tidak mengubah isi di dalam `<pre>` dan `<script>`.
- Hapus `<p>` kosong.
- Komentar blok Gutenberg (`<!-- wp:... -->`) diabaikan (dihapus) sebelum diproses.

### B. Deteksi mode input
Fungsi `AC.deteksiMode(teks)`: kembalikan `"wordpress-text"` bila teks tidak mengandung `<p` dan tidak mengandung komentar `<!-- wp:`, selain itu `"html"`. Pengguna bisa menimpa lewat pilihan mode di UI.

### C. Shortcode caption
Dukung `[caption id=".." align=".." width=".."]<img ... /> Teks caption[/caption]`: ubah menjadi `<figure><img ...><figcaption>Teks caption</figcaption></figure>` sebelum dibaca parser.

### D. `src/js/parser.js`
Fungsi `AC.parseArtikel(teks, mode)` yang mengembalikan objek `artikel`:
```js
{
  htmlAkhir,          // string HTML setelah wpautop
  dom,                // elemen root hasil DOMParser
  blok: [ ... ],      // daftar elemen berurutan (urutan dokumen) dengan jenis & teks
  heading: [ {indeks, level, teks, teksBersih, noUrut, elemen, anak: []} ],
  bagian: [ {heading|null, paragraf: [..], gambar: [..], list: [..], link: [..], sub: [..]} ],
  paragraf: [ {indeks, teks, html, elemen, headingInduk, dalamBlokKhusus} ],
  gambar: [ {indeks, src, namaFile, alt, caption, headingDiAtas, posisiDiBawahH2} ],
  link: [ {href, anchor, domain, headingInduk, elemen} ],
  opening: { paragraf: [..] }  // semua blok sebelum heading pertama
}
```
Ketentuan:
- Pakai `DOMParser`, bukan regex untuk struktur.
- `teksBersih` heading = teks tanpa numbering di depan (`1.`, `2)`), tanpa spasi ganda, huruf kecil.
- `noUrut` = angka numbering di depan heading jika ada, jika tidak ada = null.
- `headingInduk` untuk paragraf/gambar/link = heading terdekat di atasnya.
- `dalamBlokKhusus` = true jika paragraf berada di dalam `li`, `table`, `blockquote`, atau `figcaption` (supaya bisa dilewati di S04).
- `namaFile` diambil dari `src` (bagian terakhir path, tanpa query string).
- Gambar `posisiDiBawahH2` = true jika gambar adalah blok pertama setelah H2 (abaikan elemen kosong).
- Hitung kata: `AC.hitungKata(artikel, opsi)` sesuai `asumsi.md` no. 10 (abaikan tag, shortcode, komentar HTML, dan blok daftar isi bila ada penanda seperti `id="ez-toc-container"` atau class `toc`).

### E. Integrasi UI sementara
Saat "Periksa Artikel" ditekan: jalankan deteksi mode, parser, lalu tampilkan di Panel Hasil sebuah **tabel diagnostik sementara**: jumlah kata, jumlah heading per level, jumlah paragraf, jumlah gambar, jumlah link, dan daftar heading berindentasi. Tampilkan juga `htmlAkhir` pada kotak yang bisa dilipat ("Lihat HTML hasil wpautop").

## Aturan
- Tetap tanpa ES modules, tanpa library, tanpa backend.
- Semua teks UI Bahasa Indonesia.
- Jangan mengimplementasikan aturan S01-S13 dulu.

## Output yang diminta
1. Isi lengkap file yang baru/berubah, dengan nama file jelas.
2. Contoh uji: sediakan 1 contoh artikel pendek (teks tab Text) yang bisa saya tempel, beserta hasil yang seharusnya muncul di tabel diagnostik.
3. Cara menjalankan, apa yang harus saya coba, dan ringkasan tahap 3.

## Kriteria selesai
- Teks dengan 2 baris kosong menghasilkan 2 paragraf; enter tunggal menghasilkan `<br />`.
- Heading, gambar, dan link terbaca benar, termasuk gambar dari shortcode `[caption]`.
- Hitung heading per level dan paragraf sesuai contoh uji.
