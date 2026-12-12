# Asumsi Default (pertanyaan yang belum dijawab pengguna)

> Semua asumsi di bawah dipakai sebagai nilai awal dan HARUS bisa diubah lewat `config.js` atau UI.
> Jika pengguna sudah memberi jawaban, perbarui file ini dan nilai di `config.js`.

| No | Topik | Asumsi default | Di mana diubah |
|----|-------|----------------|----------------|
| 1 | Data di luar artikel (tag, kategori, gambar unggulan, keyword, internal link 1, nama mesin) | Diisi pengguna lewat form di tool | UI (form metadata) |
| 2 | Lebar kolom artikel | Desktop = 700px, HP = 340px | `config.js` dan panel Pengaturan |
| 3 | Font artikel | `system-ui, Arial, sans-serif`, 16px, line-height 1.7 | `config.js` dan panel Pengaturan |
| 4 | Penentu lulus S04 | Desktop menentukan LULUS/GAGAL. HP hanya PERINGATAN | `config.js` (`penentuBaris: "desktop"` atau `"keduanya"`) |
| 5 | Aturan baku vs per artikel | 13 standar + R01-R07 selalu aktif. Aturan per artikel diisi manual | UI |
| 6 | Link YouTube | Diizinkan hanya jika berada di bawah heading "Video ..." | `config.js` (`domainDiizinkan`, `youtubeHanyaDiBawahVideo`) |
| 7 | Domain internal | `rumahmesin.com` dan semua subdomain valid | `config.js` |
| 8 | Ukuran gambar maks 150KB | Dicek dari file yang di-drag ke tool, dicocokkan dengan nama file di `<img src>`. Tanpa file = status "lewati" dan masuk checklist manual | UI (area drag and drop) |
| 9 | Nama heading penutup | Dikenali dari awalan: "Kesimpulan", "Rekomendasi", "Video" (tidak peka huruf besar/kecil) | `config.js` (`polaHeading`) |
| 10 | Jumlah kata | Heading ikut dihitung. Daftar isi, shortcode, dan HTML comment tidak dihitung | `config.js` (`hitungHeadingDalamKata`) |
| 11 | Pengecualian S02 (2-3 paragraf per heading) | Dikecualikan: heading CTA ("Rekomendasi ..."), heading video, H3 di dalam bagian FAQ, dan H2 yang hanya berisi H3 tanpa paragraf langsung | `config.js` (`pengecualianS02`) |
| 12 | Pengecualian S04 (panjang baris) | Paragraf CTA (1 paragraf singkat) tetap dicek. Isi `<li>` dan sel tabel tidak dicek | `config.js` |
| 13 | "Baris" 3,5 | Maksimal 3 baris penuh + baris terakhir terisi maksimal 50% lebar kolom. Rumus: (jumlah baris - 1) + isi baris terakhir | `config.js` (`maksBaris: 3.5`, `minBaris: 2`) |
| 14 | Paragraf yang diukur | Hanya `<p>` yang bukan caption gambar dan bukan di dalam `<li>`, `<table>`, `<blockquote>` | `config.js` |
