# Artikel Checker Rumah Mesin: Paket Prompt Bertahap

Paket ini berisi dokumen konteks dan prompt bertahap untuk meminta AI membuat tool pengecek artikel WordPress otomatis.

## Struktur Folder
```
artikel-checker/
├── README.md                    <- panduan ini
├── PROGRESS.md                  <- catatan kemajuan (dibaca dan diperbarui AI)
├── .gitignore
├── docs/                        <- dokumen yang DILAMPIRKAN ke AI di setiap tahap
│   ├── konteks-proyek.md
│   ├── standar-artikel.md
│   ├── revisi-abshoor.md
│   └── asumsi.md
├── prompts/                     <- prompt yang DITEMPEL ke AI, berurutan
│   ├── prompt-00-setup-awal.md      <- PERTAMA: setup repo + commit + Tahap 1
│   ├── prompt-lanjut-template.md    <- tahap 2-7: suruh AI baca file tahap berikutnya
│   ├── prompt-01-kerangka.md
│   ├── prompt-02-parser.md
│   ├── prompt-03-ukur-baris.md
│   ├── prompt-04-aturan-baku.md
│   ├── prompt-05-aturan-per-artikel.md
│   ├── prompt-06-gambar-laporan.md
│   ├── prompt-07-pengujian-rilis.md
│   └── prompt-fase2-opsional.md
├── src/                         <- tempat menyimpan kode hasil AI (awalnya kosong)
│   ├── css/
│   └── js/
│       └── rules/
└── tests/                       <- tempat artikel uji (dibuat di tahap 7)
```

## Mulai di Sini (dengan GitHub)
1. **Pertama kali:** buka `prompts/prompt-00-setup-awal.md`, isi URL repository GitHub-mu, lalu tempel ke AI yang punya akses terminal/git. Prompt ini menyiapkan repository, commit struktur awal, lalu langsung mengerjakan Tahap 1.
2. **Tahap 2 dan seterusnya:** buka `prompts/prompt-lanjut-template.md`, ganti nomor tahap dan nama file prompt di bagian atasnya, lalu tempel ke AI. AI akan membaca `PROGRESS.md`, dokumen acuan, dan file prompt tahap itu sendiri, lalu mengerjakan, menguji, mencatat, dan commit.
3. **Ada bug:** pakai bagian "VARIAN: Perbaikan bug" di bawah template yang sama.
4. `PROGRESS.md` adalah catatan kemajuan yang dibaca dan diperbarui AI di setiap tahap. Jangan dihapus.

## Cara Pakai Manual (tanpa git, per tahap)
1. Buat percakapan **baru** di AI pilihanmu untuk satu proyek ini, dan lanjutkan di percakapan yang sama sampai selesai. Kalau AI-nya tidak bisa menerima lampiran, tempel isi file docs di awal pesan.
2. Untuk **Tahap 1**: lampirkan 4 file di folder `docs/`, lalu tempel isi `prompts/prompt-01-kerangka.md`.
3. Simpan semua kode hasil AI ke folder `src/` sesuai nama file yang ditulis AI.
4. Buka `src/index.html` (double-click) dan lakukan uji yang diminta AI di akhir jawabannya.
5. Kalau hasilnya benar, lanjut ke prompt berikutnya. Dari **Tahap 2** dan seterusnya, selain file docs, sertakan juga kode hasil tahap sebelumnya (kalau percakapan masih sama, cukup tulis "gunakan kode yang sudah dibuat di tahap sebelumnya").
6. Kalau ada yang salah, jangan lanjut. Sampaikan ke AI apa yang salah (sertakan pesan error dari console atau tangkapan layar) dan minta diperbaiki dulu.

## Rencana Waktu (target Senin)
| Tahap | Isi | Perkiraan |
|-------|-----|-----------|
| 1 | Kerangka dan UI | 20-30 menit |
| 2 | wpautop dan parser | 30-45 menit |
| 3 | Ukur baris visual (paling penting) | 30-45 menit |
| 4 | 13 standar + revisi baku | 45-60 menit |
| 5 | Aturan per artikel | 30-45 menit |
| 6 | Ukuran gambar dan laporan | 30 menit |
| 7 | Uji dan panduan | 30-45 menit |

Jika waktu mepet, **minimal selesaikan Tahap 1-4**. Itu sudah cukup untuk memeriksa 13 standar dan revisi baku. Tahap 5-7 bisa menyusul.

## Penting
- **Satu tahap, satu uji.** Jangan menumpuk beberapa tahap sekaligus supaya kesalahan mudah dilacak.
- **Samakan pengukuran baris dengan websitemu.** Di Tahap 3, isi lebar kolom dan font di Pengaturan sesuai website asli (klik kanan pada paragraf artikel > Inspect). Bandingkan hasil tool dengan tampilan nyata pada 3 paragraf.
- Isi `asumsi.md` dengan jawaban sebenarnya bila berbeda dari asumsi default, lalu lampirkan versi terbaru.
- Tool ini tidak mengirim artikel ke mana pun; semua proses terjadi di browser.
