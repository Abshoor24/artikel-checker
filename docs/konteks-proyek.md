# Konteks Proyek: Artikel Checker Rumah Mesin

> Lampirkan file ini di SETIAP prompt tahap. Ini adalah "ingatan bersama" semua tahap.

## 1. Tujuan
Membuat website sederhana (satu halaman, statis) untuk mengecek artikel WordPress secara otomatis terhadap:
1. 13 standar konten artikel pendukung produk (lihat `standar-artikel.md`)
2. Revisi berulang dari editor/reviewer (lihat `revisi-abshoor.md`)

Pengguna tidak perlu lagi bolak-balik bertanya ke AI untuk memeriksa artikel. Tool menampilkan checklist LULUS / GAGAL / PERINGATAN beserta lokasi masalah dan saran perbaikan.

Deadline pemakaian: **Senin**. Prioritaskan versi yang jalan dan akurat, bukan fitur banyak.

## 2. Masalah Utama yang Harus Diselesaikan
Pemeriksaan oleh AI sering salah karena AI membaca KODE, sedangkan pengguna melihat HASIL RENDER di website. Contoh: di kode terlihat 2 baris, tetapi di website hanya 1 baris.

Penyebab:
- Pengguna mengambil teks dari **tab "Text" WordPress**. Tab ini TIDAK berisi tag `<p>`. WordPress mengubahnya lewat fungsi `wpautop` (baris kosong menjadi paragraf, enter tunggal menjadi `<br />`).
- "Baris" yang dimaksud standar adalah **baris visual** di layar. Jumlahnya bergantung pada lebar kolom, font, dan ukuran huruf.

Maka tool WAJIB:
1. Meniru `wpautop` agar paragraf yang dihitung sama dengan di website.
2. Membaca HTML lewat `DOMParser` (struktur sebenarnya), bukan regex pada teks mentah.
3. Mengukur jumlah baris dengan merender paragraf di elemen tersembunyi berlebar dan berfont sama dengan kolom artikel, lalu memakai `Range.getClientRects()`.
4. Menampilkan pratinjau hasil render di samping hasil cek, agar pengguna bisa memverifikasi sendiri.

## 3. Batasan Teknis (WAJIB DIPATUHI)
- Satu halaman web statis. HTML + CSS + JavaScript biasa (vanilla). **Tanpa framework, tanpa build tool, tanpa npm, tanpa backend, tanpa database, tanpa API key.**
- Harus bisa jalan dengan **double-click file `index.html`** (protokol `file://`). Karena itu: **JANGAN pakai ES Modules** (`import`/`export`, `type="module"`). Pakai script klasik dengan satu namespace global `AC` (contoh: `window.AC = window.AC || {}`).
- Tanpa library eksternal. Kalau terpaksa memakai CDN, jelaskan alasannya, dan pastikan tool tetap berfungsi tanpa CDN tersebut.
- Pengaturan disimpan di `localStorage` (bungkus semua akses dengan try/catch).
- Semua teks antarmuka dalam **Bahasa Indonesia**.
- Tampilan bersih, mudah dipakai, responsif di laptop dan HP.
- Kode bersih, diberi komentar singkat berbahasa Indonesia, tiap aturan terpisah dalam file sendiri sehingga mudah diubah.

## 4. Struktur Folder Aplikasi (target akhir)
```
src/
  index.html
  css/
    style.css            # UI tool
    article-preview.css  # gaya pratinjau artikel (meniru tema website)
  js/
    config.js            # semua angka/batas yang bisa diubah (lebar kolom, font, dsb.)
    wpautop.js           # port fungsi wpautop WordPress
    parser.js            # ubah input menjadi struktur artikel (DOM + peta heading)
    lineMeasure.js       # ukur jumlah baris visual per paragraf
    rules/
      index.js           # registri aturan + fungsi runAllRules()
      s01-jumlah-kata.js ... s13-gambar-bawah-h2.js
      revisi-baku.js     # aturan revisi yang selalu aktif
      revisi-artikel.js  # aturan tambahan per artikel (diisi manual di UI)
    ui.js                # render form, hasil, pratinjau
    app.js               # penghubung
tests/
  sample-lulus.txt       # contoh artikel yang harus LULUS semua
  sample-gagal.txt       # contoh artikel dengan kesalahan disengaja
```

## 5. Bentuk Hasil Aturan (kontrak antar file)
Setiap aturan adalah objek:
```js
{
  id: "S04",
  nama: "Isi paragraf 2 sampai 3,5 baris",
  jenis: "baku",          // "baku" atau "revisi" atau "artikel"
  jalankan(artikel, meta, config) {
    // return { status: "lulus" | "gagal" | "peringatan" | "lewati", ringkasan: "...", detail: [ {lokasi, pesan, saran} ] }
  }
}
```
- `lulus`: memenuhi. `gagal`: pasti melanggar. `peringatan`: perlu keputusan manusia. `lewati`: data pendukung belum diisi.
- `detail[].lokasi` memuat nomor/indeks paragraf atau teks heading agar mudah dicari di artikel.

## 6. Pengguna dan Gaya Kerja
- Pengguna menulis artikel di WordPress, mengambil teks dari tab "Text".
- Pengguna bukan programmer. Setiap tahap harus ditutup dengan: cara menjalankan, apa yang harus dicoba, dan hasil yang seharusnya terlihat.
- Jika ada hal yang ambigu, lihat `asumsi.md`. Pakai nilai default di sana dan jadikan bisa diubah lewat `config.js` atau UI. Jangan berhenti untuk bertanya kecuali benar-benar buntu.

## 7. Glosarium
- **Keyword**: kata kunci utama artikel, contoh "kelebihan mesin perontok padi".
- **Internal link 1**: URL halaman produk di rumahmesin.com yang direkomendasikan.
- **Outbound link 2 / Anchor Text 2**: link ke homepage rumahmesin.com.
- **CTA**: bagian Call To Action, yaitu rekomendasi produk.
- **Baris**: baris visual hasil render di layar, bukan baris di kode.
