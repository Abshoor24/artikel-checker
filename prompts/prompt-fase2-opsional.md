# PROMPT FASE 2 (OPSIONAL, setelah tool dipakai dan stabil): Ambil Artikel Otomatis dan Penilaian AI

**Lampirkan bersama prompt ini:** `konteks-proyek.md`, `standar-artikel.md`, `revisi-abshoor.md`, dan seluruh kode final dari Tahap 1-7.

> Jangan jalankan sebelum Senin kecuali versi dasar sudah dipakai dan stabil. Fase ini menambah risiko dan butuh backend.

---

## Bagian 1: Ambil artikel lewat WordPress REST API
Tambahkan opsi "Ambil dari website": pengguna memasukkan URL artikel yang sudah terbit.
- Gunakan `GET /wp-json/wp/v2/posts?slug=...&_embed` untuk mengambil `content.rendered` (hasil akhir setelah semua filter), `title`, `tags`, `categories`, dan `featured_media`.
- Tangani kendala CORS: jelaskan bahwa browser bisa memblokir akses lintas domain. Sediakan dua solusi: (a) plugin/pengaturan CORS di WordPress, atau (b) proxy kecil (Cloudflare Worker) dan beri kodenya.
- Untuk draft/preview, jelaskan opsi autentikasi memakai Application Passwords WordPress, dan peringatkan risiko menyimpan kredensial di browser.
- Isi otomatis metadata (tag, kategori, gambar unggulan) dari respons API.

## Bagian 2: Penilaian AI untuk aspek subjektif
Aspek: topik terlalu luas/melebar dari keyword, kualitas paragraf CTA, relevansi tag, kejelasan bahasa.
- **API key tidak boleh ditaruh di halaman web.** Buat backend tipis (Cloudflare Worker atau serverless function) yang menyimpan key sebagai secret dan menerima teks artikel + keyword dari tool.
- Berikan kode backend, prompt sistem untuk penilaian (keluaran JSON terstruktur: skor per aspek, daftar temuan, saran), batas panjang input, dan penanganan error.
- Hasil AI ditampilkan sebagai **PERINGATAN/saran**, bukan GAGAL, dan diberi label jelas "penilaian AI, perlu dicek manual".
- Sertakan perkiraan biaya per artikel dan cara membatasi pemakaian.

## Bagian 3: Keamanan
Daftar risiko (key bocor, penyalahgunaan endpoint, data artikel yang belum terbit) dan langkah mitigasinya (rate limit, pembatasan asal domain, autentikasi sederhana).

## Output yang diminta
Kode lengkap, langkah penerapan untuk non-programmer, dan skenario uji.
