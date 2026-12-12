# PROMPT LANJUTAN (TEMPLATE): Baca File Tahap Berikutnya dan Kerjakan

> Pakai prompt ini untuk Tahap 2 sampai 7 (dan fase 2). Cukup ganti dua baris di "Tahap yang dikerjakan", lalu tempel.
> Untuk perbaikan bug di tahap yang sudah selesai, pakai varian di bagian paling bawah.

---

## Tahap yang dikerjakan (isi dulu)
```
Nomor tahap : [GANTI: 2]
File prompt : [GANTI: prompts/prompt-02-parser.md]
```

Daftar file prompt: tahap 2 = `prompt-02-parser.md`, tahap 3 = `prompt-03-ukur-baris.md`, tahap 4 = `prompt-04-aturan-baku.md`, tahap 5 = `prompt-05-aturan-per-artikel.md`, tahap 6 = `prompt-06-gambar-laporan.md`, tahap 7 = `prompt-07-pengujian-rilis.md`, fase 2 = `prompt-fase2-opsional.md`.

---

Kita melanjutkan proyek "Artikel Checker Rumah Mesin". Kerjakan tahap yang tertulis di atas dengan urutan berikut. **Jangan melompat ke langkah berikutnya sebelum langkah sebelumnya selesai.**

## Langkah 1: Cek kondisi repository
1. Jalankan `git status`. Jika ada perubahan yang belum di-commit dan bukan dari kamu, berhenti dan tanyakan saya.
2. Jalankan `git pull --ff-only`. Jika gagal, berhenti dan laporkan.
3. Jalankan `git log --oneline -n 5` untuk melihat posisi terakhir.

## Langkah 2: Baca (jangan menulis apa pun dulu)
Baca berurutan:
1. `PROGRESS.md`. **Pastikan tahap sebelumnya berstatus selesai.** Jika belum, berhenti dan beri tahu saya tahap mana yang belum selesai.
2. Dokumen acuan: `docs/konteks-proyek.md`, `docs/standar-artikel.md`, `docs/revisi-abshoor.md`, `docs/asumsi.md`.
3. File prompt tahap ini (sesuai nama file di atas). Itulah spesifikasi pekerjaanmu.
4. Kode yang sudah ada di `src/` **yang disebut atau terkait** prompt tahap ini. Tidak perlu membaca semuanya; mulailah dari `src/js/config.js` dan file yang akan diubah.

Setelah membaca, tulis rencana singkat (maksimal 8 butir): file yang akan dibuat, file yang akan diubah, dan hal yang berisiko. Jika ada yang ambigu, tanyakan (maksimal 3 pertanyaan). Jika tidak, lanjut tanpa menunggu.

## Langkah 3: Kerjakan
- Ikuti seluruh isi file prompt tahap ini, termasuk bagian "Aturan", "Output yang diminta", dan "Kriteria selesai".
- Ubah **hanya** file yang diperlukan. Jangan menulis ulang file yang sudah benar. Jangan mengubah perilaku tahap sebelumnya tanpa alasan yang kamu jelaskan.
- Pertahankan batasan proyek: HTML/CSS/JS biasa, tanpa ES modules, tanpa library, tanpa backend, bisa dibuka lewat double-click `src/index.html`, teks antarmuka Bahasa Indonesia.
- Angka batas dan pengaturan diambil dari `AC.config`, jangan ditulis ulang (hardcode) di file aturan.

## Langkah 4: Verifikasi
1. `node --check` pada semua file `.js` yang dibuat atau diubah (jika Node tersedia). Pastikan tidak ada `import`/`export`.
2. Jalankan uji yang memungkinkan tanpa browser (misalnya fungsi murni). Untuk yang butuh browser, tuliskan langkah uji manual yang singkat untuk saya, sesuai bagian "Kriteria selesai" di prompt tahap ini.
3. Periksa ulang bahwa kode tahap sebelumnya tidak rusak (urutan tag `<script>` di `index.html`, nama fungsi yang dipanggil, dan sebagainya).
4. Jangan menyatakan "sudah teruji" untuk hal yang tidak benar-benar kamu jalankan. Tulis jujur mana yang teruji dan mana yang belum.

## Langkah 5: Catat dan commit
1. Perbarui `PROGRESS.md`: ubah status tahap ini, isi tanggal, ringkas hasil (maksimal 5 butir), dan catat hal yang belum teruji atau keputusan yang diambil.
2. Tambahkan file dengan `git add` per nama (periksa `git status` dulu). Satu commit utama untuk tahap ini:
   `feat(tahap-N): deskripsi singkat`  (ganti N dengan nomor tahap, deskripsi Bahasa Indonesia)
3. `git push`, lalu verifikasi dengan `git log --oneline -n 3` dan `git status` (harus bersih).

## Aturan Git (wajib)
- Dilarang: `git push --force`, `git reset --hard`, rebase pada commit yang sudah di-push, menghapus branch, atau mengubah riwayat.
- Dilarang meng-commit token, kata sandi, atau `.env`.
- Jika push gagal karena autentikasi, berhenti dan beri tahu saya cara memperbaikinya. Jangan minta token di chat.
- Jangan mengubah isi `docs/` dan `prompts/` kecuali saya memintanya.

## Jika kamu TIDAK punya akses terminal/git
Kerjakan tahap ini, tampilkan seluruh isi file yang baru atau berubah dengan nama file jelas, lalu berikan isi baru untuk `PROGRESS.md` dan daftar perintah git (berurutan, siap salin) beserta pesan commitnya. Jangan berpura-pura sudah commit.

## Laporan akhir (format)
1. **Status git**: hash singkat + pesan commit yang berhasil di-push.
2. **Yang dikerjakan**: maksimal 5 butir.
3. **Langkah uji manual untuk saya** (singkat, berurutan, lengkap dengan hasil yang seharusnya terlihat).
4. **Belum teruji / butuh keputusan saya**.
5. **Tahap berikutnya**: nomor dan nama file prompt-nya.

---

## VARIAN: Perbaikan bug di tahap yang sudah selesai
Jika saya menemukan bug, tempel prompt ini (ganti isi dalam kurung):

```
Ada bug di tahap [N]. Gejala: [apa yang terjadi]. Seharusnya: [apa yang diharapkan].
Contoh input/langkah: [teks atau langkah singkat]. Pesan error di console (jika ada): [salin].
```
Lalu lakukan: Langkah 1 (cek repository), baca `PROGRESS.md` dan file kode yang terkait gejala, temukan **akar masalah** (jelaskan dulu dalam 2-3 kalimat sebelum mengubah), perbaiki seminimal mungkin, verifikasi, tambahkan catatan di `PROGRESS.md` bagian "Catatan perbaikan", lalu commit dengan pesan `fix(tahap-N): deskripsi singkat` dan push. Jangan menambah fitur baru.
