# Panduan Pengujian Sampel Artikel

Direktori ini berisi dua artikel uji dalam format tab **Text** WordPress untuk memverifikasi akurasi pemeriksaan aturan baku (`S01`–`S13` dan `R01`–`R07`).

## 1. `tests/sample-lulus.txt`

Artikel ini dirancang untuk **LULUS** semua aturan baku (banner **"Siap terbit"**) dengan pengaturan bawaan (`lebarKolom.desktop = 700px`, `fontArtikel.ukuran = 16px`, `lineHeight = 1.7`).

**Metadata contoh yang harus diisi saat menguji `sample-lulus.txt`:**
- **Keyword utama:** `mesin perontok padi`
- **Tag (15+ tag):** `mesin perontok padi, harga mesin perontok padi, jual mesin perontok padi, perontok padi, alat perontok padi, mesin pertanian, mesin panen padi, cara kerja mesin perontok padi, kelebihan mesin perontok padi, perawatan mesin perontok padi, rumah mesin, mesin perontok gabah, alat panen padi, usaha jasa perontokan padi, mesin perontok padi modern`
- **Kategori:** `Proses, Wawasan Produk`
- **Cek manual (4 item):** centang keempatnya (gambar konten sudah dicek/diunggah <=150KB, gambar unggulan sesuai, CTA mengarah ke produk, topik relevan).

## 2. `tests/sample-gagal.txt`

Artikel ini mengandung minimal 10 kesalahan yang disengaja. Berikut pemetaan kesalahan ke aturan yang seharusnya berstatus **GAGAL**:

| No | Kesalahan yang Disengaja di `sample-gagal.txt` | Aturan yang Harus GAGAL |
|----|------------------------------------------------|-------------------------|
| 1 | Tidak ada paragraf pembuka sebelum H2 pertama | `S05` (Struktur Konten) |
| 2 | Jumlah kata artikel jauh di bawah batas minimal (1200–1500 kata) | `S01` (Jumlah Kata) |
| 3 | Beberapa heading H2/H3 memiliki kurang dari 2 paragraf atau lebih dari 3 paragraf | `S02` (Paragraf per Heading) |
| 4 | Heading H3 tidak menggunakan penomoran (`1.`, `2.`, dst.) | `S03` (Heading 3 Numbering) |
| 5 | Paragraf 1 baris (`Paragraf ini sengaja dibuat sangat singkat.`) dan paragraf > 3,5 baris | `S04` (Isi Paragraf), `R02` |
| 6 | Tidak ada heading `Kesimpulan`, tidak ada heading `Video` (H3) beserta tautan YouTube | `S05` (Struktur Konten) |
| 7 | Tautan keluar ke domain non-`rumahmesin.com` (`https://contoh.com/panduan-mesin`) | `S07` / `S08` (Anchor Text & Tautan), `R05` |
| 8 | Tidak ada tautan ke homepage `rumahmesin.com` di paragraf pembuka | `S07` / `S08` (Anchor Text & Tautan) |
| 9 | Jumlah gambar di bawah 3 (hanya 2 gambar) dan tidak ada file gambar yang diunggah/lolos <=150KB | `S11` (Gambar Konten) |
| 10 | Gambar diletakkan di bawah H3 (bukan tepat di bawah H2) dan `alt` tidak sama dengan `caption` / heading | `S13` (Gambar di Bawah H2), `R07` |
| 11 | Jika metadata tag < 15 dan kategori tidak mencakup `Proses` & `Wawasan Produk` | `S09` (Tag), `S10` (Kategori) |
