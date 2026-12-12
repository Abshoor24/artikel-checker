# Daftar Revisi dari Abshoor

> Dua jenis aturan:
> - **BAKU** = berlaku di semua artikel, selalu aktif.
> - **ARTIKEL** = hanya berlaku pada artikel tertentu. Harus bisa diisi manual di UI (lihat prompt tahap 5).

## A. Revisi Baku (selalu aktif)

| ID | Revisi | Cara dicek |
|----|--------|------------|
| R01 | Tidak boleh ada link keluar selain ke rumahmesin.com. Link rujukan sumber dihapus. | Semua `<a href>` harus berdomain rumahmesin.com (termasuk subdomain). Pengecualian: link YouTube yang berada di bawah heading video. Selain itu GAGAL, tampilkan daftar URL yang melanggar |
| R02 | Tidak ada paragraf yang cuma 1 baris. Perbaiki jadi minimal 2 baris | Hasil `lineMeasure` per paragraf. Tampilkan nomor paragraf, heading induk, dan 50 karakter pertama |
| R03 | Alt text dan caption gambar diganti dengan teks heading yang ada di atas gambar | Untuk tiap `<img>` di konten: alt dan caption (figcaption atau shortcode `[caption]`) harus sama dengan teks heading terdekat di atasnya (abaikan huruf besar/kecil dan spasi ganda; abaikan numbering di depan heading) |
| R04 | Caption gambar unggulan diambil dari keyword | Caption/alt gambar unggulan (diisi di form) harus sama dengan keyword |
| R05 | Heading "Rekomendasi ..." (CTA) berupa Heading 3 dan ditanami internal link 1 | Heading CTA bertipe H3 dan memuat `<a>` ke internal link 1 |
| R06 | Heading "Video ..." berupa Heading 3 dengan link YouTube di bawahnya | Heading berawalan "Video" bertipe H3; elemen berikutnya memuat URL `youtube.com` atau `youtu.be` (termasuk `/shorts/`) |
| R07 | Heading penutup (Kesimpulan, Rekomendasi, Video) tidak boleh memiliki heading turunan tambahan yang tidak perlu (contoh: sub-heading "Power Thresher Rumah Mesin, Solusi Perontokan Cepat dan Hemat" di bawah Rekomendasi harus dihapus) | Heading CTA tidak boleh memiliki H3/H4 turunan |

## B. Revisi Per Artikel (diisi manual di UI)

Contoh dari artikel "Mesin Perontok Padi" (keyword: kelebihan mesin perontok padi):

| ID | Revisi | Jenis aturan di tool |
|----|--------|----------------------|
| A01 | Topik harus dipersempit sesuai keyword. Bahas kelebihan mesin perontok padi saja | Peringatan: tandai heading yang tidak memuat kata dari keyword. Keputusan akhir di pengguna |
| A02 | Heading tertentu harus dihapus (daftar teks heading) | Aturan "heading tidak boleh ada": GAGAL jika heading masih ditemukan |
| A03 | Heading "Kelebihan ..." harus memuat minimal 7 poin kelebihan | Aturan "minimal N sub-heading di bawah heading X" |
| A04 | "Siapa yang Cocok Menggunakan ..." berisi poin per heading, bukan list | Aturan "heading X harus berisi sub-heading, bukan `<ul>/<ol>`" |
| A05 | "Tips Memilih ..." berisi poin per heading, bukan list | Sama seperti A04 |
| A06 | Heading "Rekomendasi ..." dijadikan Heading 3 dan ditanami internal link 1 | Sudah tercakup R05 |
| A07 | Heading "Video ..." dijadikan Heading 3, link YouTube diletakkan di bawahnya | Sudah tercakup R06 |
| A08 | Heading tertentu harus dihapus: "Power Thresher Rumah Mesin, Solusi Perontokan Cepat dan Hemat" | Aturan "heading tidak boleh ada" |

### Jenis aturan per artikel yang harus didukung tool
1. `heading-tidak-boleh-ada`: parameter = teks heading (cocok sebagian, tanpa memperhatikan huruf besar/kecil).
2. `heading-minimal-subheading`: parameter = teks heading, jumlah minimal.
3. `heading-tanpa-list`: parameter = teks heading. GAGAL jika di bawah heading itu ada `<ul>` atau `<ol>`.
4. `heading-wajib-ada`: parameter = teks heading, level (H2/H3) opsional.
5. `heading-harus-level`: parameter = teks heading, level yang diminta.
6. `kata-harus-ada-di-heading`: parameter = daftar kata keyword (untuk A01, level peringatan).

Pengguna menambah aturan lewat form sederhana (pilih jenis, isi parameter, klik Tambah). Daftar aturan bisa disimpan per artikel (diberi nama) di `localStorage` dan diekspor/diimpor sebagai JSON.
