# PROMPT 00: Setup Awal + Commit ke GitHub (+ Kerjakan Tahap 1)

> Prompt ini dipakai SEKALI, di awal. Cocok untuk AI yang punya akses terminal dan git (Claude Code, Cursor, Codex, dan sejenisnya).
> Sebelum ditempel, ganti dua nilai di bagian "Data Repository" di bawah.

---

## Data Repository (isi dulu)
```
URL repository : [GANTI: contoh https://github.com/username/artikel-checker.git]
Branch utama   : main
```

---

Kamu adalah developer yang akan membangun "Artikel Checker Rumah Mesin" secara bertahap bersama saya. Proyek ini punya paket dokumen dan prompt bertahap yang sudah disiapkan (folder ini). Tugas pertamamu: menyiapkan repository, meng-commit struktur awal ke GitHub saya, lalu mengerjakan Tahap 1.

## Langkah 1: Pahami proyek (baca dulu, jangan menulis apa pun)
Baca berurutan:
1. `README.md`
2. `docs/konteks-proyek.md`, `docs/standar-artikel.md`, `docs/revisi-abshoor.md`, `docs/asumsi.md`
3. `PROGRESS.md`
4. `prompts/prompt-01-kerangka.md` (hanya dibaca dulu; dikerjakan di Langkah 5)

Setelah membaca, tulis ringkasan 5 baris: tujuan proyek, batasan teknis utama, dan urutan 7 tahap. Jika ada yang tidak jelas, tanyakan sekarang (maksimal 3 pertanyaan). Kalau tidak ada, lanjut.

## Langkah 2: Cek lingkungan
Jalankan dan laporkan hasil singkatnya: `git --version`, `git status`, `git remote -v`, dan `node --version` (Node hanya dipakai untuk memeriksa sintaks JS, bukan untuk menjalankan aplikasi; jika tidak ada, tidak masalah).

## Langkah 3: Hubungkan ke repository GitHub saya
- Jika folder ini belum berupa repository git: `git init -b main`, lalu `git remote add origin <URL repository>`.
- Jika repository di GitHub **sudah berisi file**: `git fetch` dulu dan periksa isinya. **Jangan menimpa.** Jika isinya bukan proyek ini, berhenti dan tanyakan saya.
- Jika repository kosong: lanjut.
- Atur identitas commit hanya untuk repository ini (`git config user.name` dan `user.email` tanpa `--global`), tetapi **hanya jika belum ada**. Jika belum ada, tanyakan nama dan email saya.

## Langkah 4: Commit pertama (struktur awal)
1. Pastikan struktur ini ada (buat folder yang kurang; folder kosong diberi `.gitkeep`):
   ```
   README.md  PROGRESS.md  .gitignore
   docs/      (4 dokumen)
   prompts/   (semua file prompt)
   src/css/   src/js/rules/   tests/
   ```
2. Periksa `git status`. Tambahkan file dengan `git add` per nama/folder (jangan `git add -A` tanpa melihat daftarnya).
3. Commit dengan pesan:
   `chore: setup struktur awal proyek dan dokumen prompt`
4. Push: `git push -u origin main`.
5. Verifikasi: `git log --oneline -n 3`, `git status` (harus bersih), dan pastikan push berhasil. Laporkan hasilnya.

## Langkah 5: Kerjakan Tahap 1
1. Kerjakan `prompts/prompt-01-kerangka.md` sepenuhnya, dengan dokumen di `docs/` sebagai acuan. File kode ditulis di folder `src/` sesuai struktur di `docs/konteks-proyek.md` bagian 4.
2. Verifikasi yang bisa dilakukan tanpa browser: `node --check` pada tiap file `.js`, pastikan tidak ada `import`/`export`, dan urutan tag `<script>` di `index.html` benar.
3. Untuk pengujian yang butuh browser, tuliskan langkah uji manual yang singkat untuk saya.
4. Perbarui `PROGRESS.md`: tandai Tahap 1 sebagai selesai, isi tanggal, ringkas apa yang dibuat, dan catat hal yang belum teruji.
5. Commit kedua:
   `feat(tahap-1): kerangka aplikasi dan antarmuka`
6. `git push`, lalu verifikasi seperti Langkah 4 nomor 5.

## Aturan Git (wajib)
- Dilarang: `git push --force`, `git reset --hard`, `git rebase` pada commit yang sudah di-push, menghapus branch, atau mengubah riwayat.
- Dilarang meng-commit token, kata sandi, atau file `.env`. Jangan menulis kredensial ke file apa pun.
- Jika push gagal karena autentikasi, **berhenti** dan beri tahu saya cara memperbaikinya (misalnya `gh auth login` atau pengaturan Git Credential Manager). Jangan meminta saya menempelkan token ke chat.
- Jika ada perubahan di remote yang tidak kamu kenali atau terjadi konflik, berhenti dan tanyakan.
- Satu tahap = satu commit utama. Pesan commit memakai format `jenis(ruang-lingkup): deskripsi singkat` dalam Bahasa Indonesia (jenis: `feat`, `fix`, `chore`, `docs`, `test`).
- Jangan mengubah isi `docs/` dan `prompts/` kecuali saya memintanya.

## Aturan Proyek (ringkasan, detail ada di docs)
- HTML + CSS + JavaScript biasa. Tanpa framework, npm, build tool, ES modules, library, atau backend.
- Aplikasi harus bisa dibuka dengan double-click `src/index.html`.
- Semua teks antarmuka Bahasa Indonesia.

## Jika kamu TIDAK punya akses terminal/git
Jangan berpura-pura sudah commit. Sebagai gantinya:
1. Kerjakan Tahap 1 dan tampilkan seluruh isi file dengan nama file yang jelas.
2. Di akhir, berikan daftar perintah git lengkap (berurutan, siap salin) agar saya menjalankannya sendiri, termasuk pesan commit di atas.

## Laporan akhir (format)
1. Status git: commit apa saja yang berhasil di-push (hash singkat + pesan).
2. Apa yang dibuat di Tahap 1 (maksimal 5 butir).
3. Langkah uji manual untuk saya.
4. Hal yang belum teruji atau perlu keputusan saya.
5. Tahap berikutnya: **Tahap 2** (`prompts/prompt-02-parser.md`).
