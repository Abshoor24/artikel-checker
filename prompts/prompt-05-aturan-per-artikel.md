# PROMPT TAHAP 5: Aturan Tambahan Per Artikel

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `revisi-abshoor.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1-4.

---

Ini adalah **TAHAP 5 dari 7**. Tampilkan hanya file yang baru atau berubah.

## Latar belakang
Sebagian revisi hanya berlaku untuk satu artikel, misalnya "hapus heading X", "bagian Kelebihan minimal 7 poin", atau "bagian Tips Memilih berisi poin per heading, bukan list". Pengguna harus bisa memasukkan revisi seperti ini sendiri tanpa mengubah kode.

## Tugas

### A. Mesin aturan dinamis: `src/js/rules/revisi-artikel.js`
Implementasikan 6 jenis aturan dari `revisi-abshoor.md` bagian B:
1. `heading-tidak-boleh-ada` (parameter: teks heading)
2. `heading-minimal-subheading` (parameter: teks heading, jumlah minimal)
3. `heading-tanpa-list` (parameter: teks heading)
4. `heading-wajib-ada` (parameter: teks heading, level opsional)
5. `heading-harus-level` (parameter: teks heading, level H2/H3/H4)
6. `kata-harus-ada-di-heading` (parameter: daftar kata; status `peringatan` untuk heading yang tidak memuat salah satu kata, kecuali heading pembuka/penutup)

Pencocokan heading: abaikan huruf besar/kecil, numbering di depan, dan spasi ganda; cocok jika teks heading memuat parameter (cocok sebagian).

Fungsi `AC.buatAturanDariDefinisi(def)` mengubah objek `{jenis, parameter, catatan}` menjadi objek aturan sesuai kontrak.

### B. UI aturan tambahan
Panel baru "Revisi untuk Artikel Ini":
- Form: pilih jenis aturan (dropdown dengan penjelasan satu kalimat), isi parameter, isi catatan opsional (contoh: "Revisi Abshoor"), tombol Tambah.
- Daftar aturan yang sudah ditambahkan: bisa dihapus, diaktifkan/dinonaktifkan.
- **Simpan profil artikel**: beri nama (misalnya "Mesin Perontok Padi"), simpan di `localStorage` berisi metadata + aturan tambahan; bisa dipilih lagi dari dropdown "Muat profil", dihapus, diekspor ke file JSON, dan diimpor dari file JSON.
- Tombol **"Masukkan contoh revisi Mesin Perontok Padi"** yang otomatis mengisi aturan berikut:
  - keyword: kelebihan mesin perontok padi
  - `heading-minimal-subheading`: "Kelebihan Mesin Perontok Padi", min 7
  - `heading-tanpa-list`: "Siapa yang Cocok Menggunakan Mesin Perontok Padi"
  - `heading-tanpa-list`: "Tips Memilih Mesin Perontok Padi"
  - `heading-tidak-boleh-ada`: "Power Thresher Rumah Mesin, Solusi Perontokan Cepat dan Hemat"
  - `heading-harus-level` H3: "Rekomendasi Mesin Perontok Padi untuk Usaha Tani"
  - `heading-harus-level` H3: "Video Mesin Perontok Padi Rumah Mesin"
  - `kata-harus-ada-di-heading`: kata dari keyword

### C. Integrasi hasil
Aturan tambahan muncul di Panel Hasil dalam kelompok tersendiri "Revisi artikel ini", dan ikut dihitung di ringkasan dan banner status.

### D. Checklist manual
Tambahkan blok "Cek manual" dengan kotak centang untuk hal yang tidak bisa dicek otomatis (gambar unggulan sudah diedit dan diberi watermark RM, isi paragraf CTA menarik, relevansi tag, topik tidak melebar). Status centang ikut disimpan di profil dan ikut menentukan banner "Siap terbit" (semua centang harus terisi).

## Aturan
- Tanpa ES modules, tanpa library.
- Aturan lama dari Tahap 4 tidak boleh rusak.
- Semua teks Bahasa Indonesia.

## Output yang diminta
1. Isi lengkap file yang baru/berubah.
2. Skenario uji: tempel contoh artikel, klik "Masukkan contoh revisi", dan jelaskan hasil yang seharusnya muncul untuk artikel yang belum diperbaiki.
3. Cara menjalankan dan ringkasan tahap 6.

## Kriteria selesai
- Pengguna bisa menambah, menghapus, dan menyimpan aturan tanpa menyentuh kode.
- Profil bisa diekspor dan diimpor.
- Contoh revisi Mesin Perontok Padi menghasilkan status yang benar pada artikel uji.
