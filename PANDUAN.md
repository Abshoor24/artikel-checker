# Panduan Pengguna: Artikel Checker Rumah Mesin

Panduan ini ditujukan untuk penulis dan editor agar dapat memeriksa artikel sebelum diterbitkan di WordPress tanpa perlu pengetahuan pemrograman. Semua proses berjalan langsung di browser Anda — tidak ada artikel yang dikirim ke server mana pun.

---

## 1. Cara Membuka Tool

Ada tiga cara untuk menggunakan Artikel Checker:

### Cara A: Langsung dari Laptop (Paling Mudah)
1. Buka folder proyek `artikel-checker` di laptop Anda.
2. Masuk ke folder `src`.
3. Klik dua kali (double-click) file `index.html`.
4. Tool akan langsung terbuka di browser (Chrome, Edge, atau Firefox).

### Cara B: Upload ke Netlify Drop (Untuk Dipakai Bersama Tim via Link)
1. Buka [https://app.netlify.com/drop](https://app.netlify.com/drop) di browser.
2. Seret (drag & drop) folder `src` ke area unggah di halaman tersebut.
3. Tunggu beberapa detik hingga proses selesai. Netlify akan memberikan alamat web (URL) yang bisa langsung dibuka oleh siapa saja.

### Cara C: GitHub Pages (Gratis & Permanen)
1. Pastikan proyek sudah di-push ke repository GitHub Anda.
2. Buka repository di GitHub, lalu masuk ke menu **Settings** > **Pages**.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**.
4. Pilih branch `main` dan folder `/src` (atau root jika `index.html` dipindah ke root), lalu klik **Save**.
5. Tunggu 1–2 menit, lalu buka alamat GitHub Pages yang muncul di bagian atas halaman tersebut.

---

## 2. Cara Mengambil Teks dari Tab "Text" WordPress

Agar pemeriksaan struktur heading, paragraf, gambar, dan tautan akurat, ambil teks artikel dari mode **Text** (bukan Visual):

1. Buka editor artikel di WordPress (Classic Editor).
2. Di pojok kanan atas kotak editor, klik tab **Text** (sebelah tab *Visual*).
3. Tekan `Ctrl + A` untuk memilih semua isi artikel, lalu tekan `Ctrl + C` untuk menyalin.
4. Kembali ke Artikel Checker, klik kotak **Isi Artikel**, lalu tekan `Ctrl + V` untuk menempelkan teks.
5. Biarkan pilihan **Mode input** pada **Otomatis** (tool akan otomatis mengenali apakah teks memakai tag HTML atau teks WordPress biasa).

---

## 3. Cara Mengisi Data Artikel, Gambar, dan Aturan Revisi

1. **Data Artikel (Metadata):**
   - **Keyword Utama:** isi kata kunci utama artikel (opsional, untuk membantu pengecekan).
   - **Tag:** isi daftar tag yang dipisahkan koma (standar minimal **15 tag**).
   - **Kategori:** isi kategori artikel, pisahkan dengan koma (pastikan mencakup **Proses** dan **Wawasan Produk**).
2. **Gambar Artikel (Opsional tapi Disarankan):**
   - Seret file gambar yang akan diunggah ke WordPress ke kotak **Gambar Artikel** (bisa banyak file sekaligus).
   - Tool akan otomatis memeriksa apakah ukuran tiap file sudah **≤ 150 KB** dan mencocokkannya dengan gambar di dalam teks artikel.
3. **Revisi untuk Artikel Ini (Jika Ada Permintaan Khusus):**
   - Jika ada aturan tambahan khusus untuk artikel tertentu (misalnya heading tertentu tidak boleh ada, atau kata tertentu wajib muncul di heading), tambahkan di panel **Revisi untuk Artikel Ini**.
   - Anda juga bisa menyimpan atau memuat profil aturan lewat tombol **Simpan Profil** / **Ekspor JSON**.

---

## 4. Cara Membaca Hasil dan Memperbaiki Artikel

Klik tombol **Periksa Artikel** (atau tekan `Ctrl + Enter`):

1. **Banner Status Utama:**
   - **Siap terbit (Hijau):** Semua aturan baku lolos dan 4 cek manual sudah dicentang.
   - **Belum siap, N masalah (Merah):** Masih ada aturan yang berstatus **GAGAL**. Perbaiki satu per satu.
2. **Kartu Aturan:**
   - Aturan yang **GAGAL** otomatis diletakkan paling atas dan terbuka detailnya.
   - Baca bagian **Lokasi** dan **Saran** pada tiap kartu.
   - Jika ada tombol nomor paragraf (misalnya `P4`), klik tombol tersebut untuk langsung menggulir ke paragraf bermasalah di panel **Pratinjau**.
3. **Cek Manual (4 Item):**
   - Centang 4 kotak pemeriksaan manual (gambar konten, gambar unggulan, CTA mengarah ke produk, dan relevansi topik) jika sudah Anda pastikan sendiri.
4. **Tabel Gambar & Laporan:**
   - Di bagian bawah hasil, Anda bisa melihat tabel status tiap gambar, menyalin laporan (**Salin Laporan**), atau mengunduhnya dalam format `.txt` / `.html`.
   - Setelah memperbaiki teks di kotak input, klik **Periksa Ulang** untuk membandingkan hasilnya dengan pemeriksaan sebelumnya (lencana **Sudah diperbaiki** akan muncul pada masalah yang sudah beres).

---

## 5. Cara Menyamakan Pengukuran Baris dengan Website

Agar hitungan jumlah baris per paragraf (aturan 2–3,5 baris) sama persis dengan tampilan di website Rumah Mesin:

1. Buka salah satu artikel yang sudah terbit di website Rumah Mesin menggunakan Chrome atau Edge.
2. Arahkan kursor ke salah satu paragraf artikel, **klik kanan**, lalu pilih **Inspect** (Periksa).
3. Di panel pengembang yang muncul, lihat tab **Computed** (atau **Styles**) untuk elemen `<p>` tersebut:
   - Catat **lebar kolom konten** (`width` dalam `px`, misalnya `700`).
   - Catat **ukuran font** (`font-size` dalam `px`, misalnya `16`).
   - Catat **jarak baris** (`line-height`, misalnya `1.7` atau `27.2px` dibagi `16px` = `1.7`).
   - Catat **jenis font** (`font-family`, misalnya `Arial, sans-serif`).
4. Kembali ke Artikel Checker, buka panel **Pengaturan**, lalu masukkan angka-angka tersebut.
5. **Uji kalibrasi:** Tempelkan teks artikel yang sama ke Artikel Checker, lalu bandingkan jumlah baris pada **3 paragraf contoh** di panel **Pratinjau** dengan tampilan asli di website. Jika sudah sama, pengaturan Anda siap dipakai seterusnya (otomatis tersimpan di browser).

---

## 6. Pertanyaan Umum (FAQ)

- **Kenapa jumlah baris di tool sedikit berbeda dengan di website?**
  Biasanya karena lebar kolom (`px`), ukuran font, `line-height`, atau jenis font di panel **Pengaturan** belum disamakan dengan CSS website asli. Ikuti langkah kalibrasi di bagian 5 di atas.
- **Bagaimana cara menambah aturan khusus untuk satu artikel saja?**
  Gunakan panel **Revisi untuk Artikel Ini**, pilih jenis aturan, isi parameter yang diminta, lalu klik **Tambah Aturan**. Aturan ini hanya berlaku untuk pemeriksaan saat ini (atau profil yang Anda simpan).
- **Bagaimana cara membackup profil dan aturan revisi saya?**
  Di panel **Revisi untuk Artikel Ini**, klik **Ekspor JSON** untuk mengunduh file cadangan profil Anda. Jika pindah laptop atau browser dibersihkan, klik **Impor JSON** untuk memulihkannya.
- **Apakah data saya aman?**
  Ya. Tool ini tidak memerlukan internet dan tidak mengirim teks artikel ke server mana pun. Semua data hanya tersimpan sementara di browser Anda (`localStorage`).
