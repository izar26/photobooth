# Bingkai klik!

## Mengimpor desain pribadi

Pilih bingkai dengan posisi foto yang sesuai. Setelah semua slot terisi, tekan **Lanjut ke editor** dan unduh **Panduan**. Pakai gambar ini sebagai lapisan bawah saat mendesain.

| Format | Kanvas PNG | Berbeda | Foto sama |
|---|---|---|---|
| Potret, sampul, hati | 1200 × 1500 | 1 | — |
| Dua foto lebar | 1200 × 1800 | 2 | — |
| Strip tiga foto | 600 × 1800 | 3 | — |
| Jurnal | 1200 × 1800 | 3 | — |
| Strip empat foto, film | 600 × 1800 | 4 | — |
| Empat foto persegi atau bulat | 1200 × 1500 | 4 | 2 |
| Dua pasang dan satu lebar | 1200 × 1800 | 5 | 3 |
| Enam foto | 1200 × 1800 | 6 | 3 |
| Lembar, tiket, lembar bertepi lebar | 1200 × 1800 | 8 | 4 |

Sisakan minimal 70% area terlihat setiap slot dengan alfa 25/255 atau kurang. Sembunyikan panduan dan lapisan latar ketika mengekspor PNG transparan. Impor PNG di editor. Format, urutan dan bentuk slot mengikuti desain asal. Klik nama desain untuk kembali ke bingkai bawaan.

## Menambah ilustrasi ke koleksi

1. Buat entri unik di [collection.ts](../src/print/collection.ts). Isikan ID yang stabil, nama, format, kategori, warna kertas, tinta, dan aksen. ID juga dipakai untuk menyimpan favorit.
2. Tambahkan komposisi pada [prints.mjs](../artwork/prints.mjs). Lihat [motifs.mjs](../artwork/motifs.mjs) untuk gambar dan [ink.mjs](../artwork/ink.mjs) untuk fungsi garis, bentuk, pola, serta teks. Untuk format tiket, tata satu sisi di [tickets.mjs](../artwork/tickets.mjs). Kedua sisi harus menyisakan lubang foto.
3. Pakai `fit(...)` untuk pola di luar slot. Hindari ornamen di tengah wajah. Sisakan area tanggal di bawah. Periksa warna tulisan tanggal pada latar terang dan gelap.
4. Jalankan `npm run frames` untuk menulis ulang SVG di `public/frames`. Git menyimpan sumber dan dependensinya. Vercel membuat ulang berkas saat build menggunakan Node 24 dan paket Fontsource yang terpasang dari lockfile.
5. Jalankan tes unit dan tes browser dari README. Periksa tampilan thumbnail, hasil unduhan, dan dua mode foto jika berpasangan. Kolom pencarian dan opsi jumlah slot mengikuti katalog.

## Menambah format atau tema tanpa generator

1. Gunakan format yang ada bila posisinya sama. Jika perlu format baru, tambahkan anggota `Layout` dan entri `shapes` di [layout.ts](../src/print/layout.ts). Masukkan ukuran kanvas dan koordinat slot dalam piksel hasil. Gunakan bilangan bulat positif untuk lebar dan tinggi. Indeks dimulai dari nol. Jaga urutan indeks tetap stabil.
2. Atur `angle` dalam derajat searah jarum jam terhadap pusat slot. Gunakan `mask` berupa SVG path lokal dengan koordinat 0–1. Angka `z` lebih besar tampil di depan. Sisakan ruang untuk tanggal di bawah, lalu cek dengan Panduan.
3. Tetapkan `order` untuk urutan pengambilan dan `pairs` untuk pasangan yang boleh berbagi satu jepretan. Setiap indeks wajib muncul sekali dalam urutan dan maksimal sekali dalam pasangan. Gunakan daftar pasangan kosong untuk menyembunyikan pilihan mode.
4. Daftarkan ID tema, nama, warna kertas, ikon dan overlay di [frames.ts](../src/print/frames.ts). Gunakan aset lokal atau SVG yang dibuat di [art.ts](../src/print/art.ts). Latar `background` opsional ditempatkan di bawah foto. Overlay di atas foto. Berikan ruang untuk dekorasi pengguna.
5. Tambahkan satu entri `template(idTema,format,kategori)` di [catalog.ts](../src/print/catalog.ts). Pilihan mode dibentuk dari pasangan yang terdaftar. Satu tema dapat dipakai di beberapa format.
6. Jalankan pengujian dari README. Periksa ukuran thumbnail, kedua mode, potongan saat disentuh, panduan dan hasil unduhan. Terbitkan versi statis baru untuk memperbarui koleksi publik.

Contoh Sweet Days memakai `[[0,1],[2,3]]`. Slot bernomor lima punya indeks 4 dan tetap tunggal di kedua mode. Theater Ticket mengisi kolom kiri dahulu sehingga daftar pasangannya `[[0,4],[1,5],[2,6],[3,7]]`.

## Pengaturan hasil

Pemilih **2 hasil** menggandakan seluruh komposisi secara horizontal pada resolusi asli. Lebar PNG menjadi dua kali ukuran pada tabel, sementara tingginya tetap. Theater Ticket sudah berisi dua tiket dalam satu lembar. Untuk mendapat dua tiket identik, gunakan **Foto sama** lalu **1 hasil**.
