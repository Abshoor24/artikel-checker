# Standar Konten Artikel Pendukung (Produk)

> Sumber: tabel standar dari pengguna. Typo "13bih" pada sumber dibaca sebagai "lebih".
> Setiap standar punya ID (S01-S13) yang dipakai sebagai nama aturan di kode.

| ID | Bagian | Ketentuan | Cara dicek oleh tool | Data di luar teks artikel? |
|----|--------|-----------|----------------------|----------------------------|
| S01 | Jumlah kata | 1200 - 1500 | Hitung kata dari teks tampil (tanpa tag, tanpa shortcode). Default: heading ikut dihitung, daftar isi tidak. Bisa diubah di config | Tidak |
| S02 | Paragraf dalam Heading 2 dan 3 | Minimal 2 dan maksimal 3 paragraf | Hitung `<p>` yang langsung berada di bawah tiap H2/H3 sampai heading berikutnya. Pengecualian lihat `asumsi.md` | Tidak |
| S03 | Heading 3 | Jika ada lebih dari 1 H3 di bawah satu H2, wajib diberi numbering | Tiap H3 pada kelompok itu harus diawali `1.`, `2.`, dst. berurutan | Tidak |
| S04 | Isi paragraf | Minimal 2 baris, maksimal 3,5 baris | Ukur baris visual lewat `lineMeasure.js`. Baris efektif = (jumlah baris - 1) + isi baris terakhir (0 sampai 1) | Tidak (butuh pengaturan lebar/font) |
| S05 | Struktur konten | Opening, Topik Pembahasan, Topik Pelengkap, Kesimpulan, CTA Rekomendasi Produk, Embed Video Produk YouTube Rumah Mesin (jika ada) | Cek urutan: ada teks pembuka sebelum H2 pertama; heading Kesimpulan ada; CTA ada setelah Kesimpulan; video (jika ada) paling akhir | Tidak |
| S06 | Call To Action | CTA rekomendasi produk dari internal link 1: Heading 3 (Rekomendasi + Nama Mesin) + Foto Mesin + 1 paragraf penjelasan singkat yang menarik (fungsi/kegunaan dan spesifikasi sebagai solusi masalah usaha) | Cari H3 berawalan "Rekomendasi"; di bawahnya harus ada gambar dan tepat 1 paragraf. Kualitas isi paragraf = peringatan manual | Tidak |
| S07 | Anchor Text 1 (Link Produk) | Ditanam pada heading CTA | Heading CTA memuat `<a href>` yang sama dengan Internal Link 1 | Ya: URL internal link 1 |
| S08 | Anchor Text 2 (Link Homepage) | Link ke rumahmesin.com di awal / tengah / akhir konten. Anchor berupa rekomendasi rujukan kebutuhan mesin (nama mesin sesuai internal link 1), atau nama perusahaan "Rumah Mesin", atau diselipkan di kata "usaha"/"bisnis", atau "Pusat Mesin Usaha Anda" | Cari `<a>` ke homepage (`rumahmesin.com` tanpa path). Anchor harus cocok salah satu pola. Hitung juga posisinya | Ya: nama mesin |
| S09 | Tag | Minimal 15 tag, turunan keyword backlink / sinonim / poin dalam konten | Hitung jumlah tag yang ditempel di form. Cek apakah tiap tag terkait keyword atau isi (peringatan) | Ya: daftar tag |
| S10 | Kategori artikel | Kategori "Proses" + "Wawasan Produk" | Cek kategori yang dipilih di form memuat keduanya | Ya: kategori |
| S11 | Gambar dalam konten | Minimal 3, maksimal 5, kompres maksimal 150KB | Hitung `<img>` di konten. Ukuran file dicek dari file yang di-drag ke tool, dicocokkan lewat nama file | Sebagian: file gambar |
| S12 | Gambar unggulan | Foto mesin dari internal link 1, diedit dengan background relevan, watermark RM | Tidak bisa dicek otomatis. Tool hanya memastikan gambar unggulan terisi, dan caption/alt = keyword (lihat revisi). Selebihnya checklist manual | Ya: nama/URL gambar unggulan |
| S13 | Gambar dalam artikel | Diletakkan di bawah Heading 2 | Gambar harus menjadi elemen pertama setelah H2 (sebelum paragraf). Gambar yang berada di bawah H3 ditandai | Tidak |

## Catatan Penting
- Untuk S02 dan S04 jangan membaca baris dari kode mentah. Pakai hasil `wpautop` + `DOMParser` + pengukuran render.
- Hasil S04 dihitung di dua lebar: desktop dan HP (nilai di `config.js`). Default: desktop = penentu LULUS/GAGAL, HP = PERINGATAN. Lihat `asumsi.md`.
- Item yang tidak bisa dicek otomatis (S06 kualitas isi, S09 relevansi tag, S12 editing gambar) ditampilkan sebagai **checklist manual** dengan kotak centang.
