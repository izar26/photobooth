# Bingkai klik!

Di editor setelah semua slot terisi, unduh Panduan untuk layout yang aktif. Buat kanvas 600 × 1800 untuk 4 pose atau 1200 × 1800 untuk 8 slot. Lembar biasa dan Theater Ticket memakai ukuran yang sama dengan posisi foto berbeda. Letakkan panduan di lapisan bawah. Buat ilustrasi di atasnya. Sisakan setidaknya 70% setiap petak transparan dengan opasitas maksimal 10%. Sembunyikan panduan dan latar, ekspor PNG transparan ukuran asli, lalu coba lewat Impor PNG.

## Menambah desain ke katalog

1. Daftarkan tema di `src/print/frames.ts`. Isi `art` hanya untuk format yang sesuai dengan aset lokal atau SVG di `src/print/art.ts`.
2. Tambahkan kombinasi tema dan format di `src/print/catalog.ts`. Setiap grup berisi indeks slot mulai dari nol yang diisi bersama dalam satu jepretan. Studio Duo memakai empat grup berisi dua slot. Setiap slot tetap dapat diedit sendiri.
3. Jika geometrinya baru, tambahkan format dan koordinat ke `src/print/layout.ts`. Urutan koordinat menentukan urutan pengisian. Theater Ticket mengisi kolom kiri dari atas ke bawah lalu kolom kanan.
4. Jalankan pengujian dan periksa pratinjau kamera, panduan dan PNG sebelum rilis. Impor PNG pribadi hanya tersedia selama sesi.
