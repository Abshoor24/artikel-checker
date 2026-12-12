# PROMPT TAHAP 6: Cek Ukuran Gambar, Laporan, dan Ekspor

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `asumsi.md`, dan seluruh kode hasil Tahap 1-5.

---

Ini adalah **TAHAP 6 dari 7**. Tampilkan hanya file yang baru atau berubah.

## Tugas

### A. Cek ukuran gambar (S11, maks 150KB)
Browser tidak bisa membaca ukuran gambar dari URL situs lain, jadi pengecekan memakai file yang diseret pengguna:
1. Area drag and drop (dari Tahap 1) menerima banyak file gambar sekaligus (juga tombol "Pilih file").
2. Simpan daftar `{nama, ukuranKB, lebar, tinggi, tipe}` (baca dimensi lewat `Image` dan `URL.createObjectURL`, lepaskan URL setelah selesai).
3. Cocokkan dengan gambar di artikel lewat `namaFile` (abaikan akhiran ukuran WordPress seperti `-300x200`, ekstensi huruf besar/kecil, dan `-scaled`).
4. Aturan S11 diperbarui: setiap gambar konten yang cocok dan berukuran lebih dari 150KB → GAGAL (tampilkan nama file dan ukurannya). Gambar tanpa file pasangan → `peringatan` "file belum diunggah". Jika tidak ada file sama sekali → `lewati`.
5. Tampilkan tabel gambar: pratinjau kecil, nama file, ukuran, status, heading di atasnya, alt, caption.
6. Sediakan tautan ke kompresor https://image.pi7.org/compress-jpeg-to-150kb di samping tabel (target `_blank`, `rel="noopener noreferrer"`).

### B. Laporan
- Tombol **"Salin Laporan"**: salin ringkasan teks (judul, tanggal, status akhir, daftar GAGAL dan PERINGATAN beserta lokasi dan saran) ke clipboard, siap ditempel ke chat atau catatan revisi. Beri fallback bila `navigator.clipboard` tidak tersedia (di `file://` mungkin dibatasi), misalnya dengan `document.execCommand("copy")` dari textarea tersembunyi.
- Tombol **"Unduh Laporan (.txt)"** dan **"Unduh Laporan (.html)"** (HTML sudah ber-CSS inline, enak dibaca/dicetak).
- Laporan memuat: nama profil/keyword, waktu pemeriksaan, versi pengaturan (lebar desktop/HP, font), ringkasan jumlah status, lalu daftar per aturan.

### C. Riwayat pemeriksaan
Simpan 10 hasil pemeriksaan terakhir di `localStorage` (waktu, keyword, jumlah GAGAL/PERINGATAN). Tampilkan daftar kecil agar pengguna bisa melihat apakah revisi menurun dari pemeriksaan sebelumnya. Tombol "Bersihkan riwayat".

### D. Pemeriksaan ulang cepat
Tambahkan tombol "Periksa Ulang" dan pintasan Ctrl+Enter di textarea. Tampilkan perbedaan dengan hasil sebelumnya: aturan yang berubah dari GAGAL menjadi LULUS ditandai "Sudah diperbaiki", dan yang baru muncul ditandai "Baru".

## Aturan
- Tanpa ES modules, tanpa library. Semua pemrosesan di browser, tidak ada data yang dikirim ke server.
- Semua teks Bahasa Indonesia.

## Output yang diminta
1. Isi lengkap file yang baru/berubah.
2. Skenario uji: seret satu gambar berukuran di atas 150KB dan satu di bawahnya, jelaskan hasil yang seharusnya muncul.
3. Cara menjalankan dan ringkasan tahap 7.

## Kriteria selesai
- Gambar di atas 150KB ditandai GAGAL dengan nama file dan ukuran yang benar.
- Laporan bisa disalin dan diunduh, dan isinya sama dengan yang tampil di layar.
- Tombol Periksa Ulang menandai perbaikan dengan benar.
