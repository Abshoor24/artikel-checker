# PROMPT TAHAP 4: Aturan Baku (13 Standar + Revisi Baku)

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `revisi-abshoor.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1-3.

---

Ini adalah **TAHAP 4 dari 7**. Implementasikan semua aturan baku sebagai file terpisah. Tampilkan hanya file yang baru atau berubah.

## Tugas

### A. Registri aturan: `src/js/rules/index.js`
- `AC.rules = []` berisi semua aturan; setiap file aturan mendaftarkan dirinya dengan `AC.rules.push({...})`.
- `AC.runAllRules(artikel, meta, config)` menjalankan semua aturan aktif secara berurutan, menangkap error per aturan (satu aturan error tidak boleh menghentikan yang lain), dan mengembalikan array hasil sesuai kontrak di `konteks-proyek.md` bagian 5.
- Setiap aturan punya `id`, `nama`, `jenis`, `jalankan(artikel, meta, config)`.

### B. Satu file per standar (S01-S13)
Buat file `s01-jumlah-kata.js` sampai `s13-gambar-bawah-h2.js`, mengikuti tabel di `standar-artikel.md`:
- **S01** jumlah kata 1200-1500. Tampilkan jumlah aktual dan selisihnya.
- **S02** 2-3 paragraf di bawah tiap H2/H3, dengan pengecualian dari `asumsi.md` no. 11. Daftar heading yang melanggar beserta jumlah paragrafnya.
- **S03** numbering H3 bila ada lebih dari 1 H3 di bawah satu H2: harus `1.`, `2.`, `3.` berurutan. Laporkan H3 yang tidak diberi nomor atau urutannya salah.
- **S04** panjang paragraf memakai hasil `lineMeasure` (desktop sebagai penentu, HP sebagai peringatan, sesuai `config.penentuBaris`). Tampilkan paragraf yang terlalu pendek/panjang dengan nomor, heading induk, 50 karakter pertama, jumlah baris, dan saran ("tambah satu kalimat", "pecah paragraf").
- **S05** urutan struktur: ada opening sebelum H2 pertama, ada heading Kesimpulan, CTA berada setelah Kesimpulan, dan video (bila ada) berada paling akhir. Pola nama heading dari `config.polaHeading`.
- **S06** CTA: ada H3 berawalan "Rekomendasi", di bawahnya ada gambar, dan tepat 1 paragraf. Tambahkan `peringatan` bahwa kualitas isi perlu dinilai manual.
- **S07** link produk: heading CTA memuat `<a>` yang href-nya sama dengan `meta.internalLink1` (abaikan trailing slash, `http/https`, dan `www`). Jika `meta.internalLink1` kosong → `lewati`.
- **S08** link homepage: ada `<a>` ke homepage rumahmesin.com (tanpa path). Anchor harus cocok salah satu: memuat `meta.namaMesin`, memuat "Rumah Mesin", memuat kata "usaha" atau "bisnis", atau sama dengan "Pusat Mesin Usaha Anda". Laporkan posisinya (awal/tengah/akhir) sebagai informasi.
- **S09** tag minimal 15 (dari `meta.tag`). Hapus duplikat, rapikan spasi. Berikan `peringatan` untuk tag yang tidak mengandung kata dari keyword dan tidak muncul di artikel.
- **S10** kategori memuat "Proses" dan "Wawasan Produk".
- **S11** jumlah gambar konten 3-5. Ukuran maks 150KB dicek di Tahap 6; sementara tampilkan `peringatan` "ukuran gambar belum dicek".
- **S12** gambar unggulan terisi; caption/alt sama dengan keyword (R04). Sisanya jadikan checklist manual (background relevan, watermark RM, foto dari internal link 1).
- **S13** setiap gambar konten berada tepat di bawah H2. Laporkan gambar yang tidak langsung di bawah H2.

### C. `src/js/rules/revisi-baku.js`
Implementasikan R01-R07 dari `revisi-abshoor.md`:
- R01 link keluar (izinkan YouTube di bawah heading "Video", sesuai `config`). Daftar URL pelanggar lengkap dengan anchor dan heading induknya.
- R02 paragraf 1 baris (sudah dihitung di S04, tampilkan sebagai aturan terpisah agar jelas bagi pengguna).
- R03 alt dan caption gambar = teks heading di atasnya (abaikan numbering dan huruf besar/kecil).
- R04, R05, R06, R07 sesuai tabel.

### D. Tampilan hasil
Di Panel Hasil, ganti tabel diagnostik sementara dengan:
- **Ringkasan** di atas: jumlah LULUS, GAGAL, PERINGATAN, DILEWATI, dan banner besar "Siap terbit" (jika tidak ada GAGAL) atau "Belum siap, N masalah".
- **Daftar aturan**: kartu per aturan dengan ikon status, nama, ringkasan, dan detail yang bisa dibuka. Urutkan GAGAL dulu.
- Tabel diagnostik lama tetap tersedia di bagian "Diagnostik" yang dilipat.

## Aturan
- Satu aturan = satu file. Angka batas diambil dari `AC.config`, bukan ditulis ulang di aturan.
- Tanpa ES modules, tanpa library.
- Semua pesan dan saran Bahasa Indonesia, jelas, dan menyebut lokasi masalahnya.

## Output yang diminta
1. Isi lengkap file yang baru/berubah.
2. Daftar 5 skenario uji yang bisa saya coba (misalnya: hapus satu paragraf, hapus numbering H3, tambah link luar) dan hasil yang seharusnya muncul.
3. Cara menjalankan dan ringkasan tahap 5.

## Kriteria selesai
- Semua aturan S01-S13 dan R01-R07 muncul di hasil dengan status benar.
- Satu aturan yang error tidak mematikan aturan lain.
- Setiap GAGAL menunjukkan lokasi dan saran perbaikan.
