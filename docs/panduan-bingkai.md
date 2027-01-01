# Bingkai klik!

## Mengimpor desain pribadi

Pilih bingkai dengan posisi foto yang sesuai. Setelah semua slot terisi, tekan **Lanjut ke editor** dan unduh **Panduan**. Pakai gambar ini sebagai lapisan bawah saat mendesain.

| Format | Kanvas PNG | Berbeda | Foto sama |
|---|---|---|---|
| With Love | 1200 × 1500 | 1 | — |
| Strip | 600 × 1800 | 4 | — |
| Lembar | 1200 × 1800 | 8 | 4 |
| Theater Ticket | 1200 × 1800 | 8 | 4 |
| Sweet Days | 1200 × 1800 | 5 | 3 |

Sisakan minimal 70% area terlihat setiap slot dengan alfa 25/255 atau kurang. Sembunyikan panduan dan lapisan latar ketika mengekspor PNG transparan. Impor PNG di editor. Format, urutan dan bentuk slot mengikuti desain asal. Klik nama desain untuk kembali ke bingkai bawaan.

## Menambah desain resmi

1. Gunakan format yang ada bila posisinya sama. Jika perlu format baru, tambahkan anggota `Layout` dan entri `shapes` di [layout.ts](../src/print/layout.ts). Masukkan ukuran kanvas dan koordinat slot dalam piksel hasil. Gunakan bilangan bulat positif untuk lebar dan tinggi. Indeks dimulai dari nol. Jaga urutan indeks tetap stabil.
2. Atur `angle` dalam derajat searah jarum jam terhadap pusat slot. Gunakan `mask` berupa SVG path lokal dengan koordinat 0–1. Angka `z` lebih besar tampil di depan. Sisakan ruang untuk tanggal di bawah, lalu cek dengan Panduan.
3. Tetapkan `order` untuk urutan pengambilan dan `pairs` untuk pasangan yang boleh berbagi satu jepretan. Setiap indeks wajib muncul sekali dalam urutan dan maksimal sekali dalam pasangan. Gunakan daftar pasangan kosong untuk menyembunyikan pilihan mode.
4. Daftarkan ID tema, nama, warna kertas, ikon dan overlay di [frames.ts](../src/print/frames.ts). Gunakan aset lokal atau SVG yang dibuat di [art.ts](../src/print/art.ts). Latar `background` opsional ditempatkan di bawah foto. Overlay di atas foto. Berikan ruang untuk dekorasi pengguna.
5. Tambahkan satu entri `template(idTema,format,kategori)` di [catalog.ts](../src/print/catalog.ts). Pilihan mode dibentuk dari pasangan yang terdaftar. Satu tema dapat dipakai di beberapa format.
6. Jalankan pengujian dari README. Periksa ukuran thumbnail, kedua mode, potongan saat disentuh, panduan dan hasil unduhan. Terbitkan versi statis baru untuk memperbarui koleksi publik.

Contoh Sweet Days memakai `[[0,1],[2,3]]`. Slot bernomor lima punya indeks 4 dan tetap tunggal di kedua mode. Theater Ticket mengisi kolom kiri dahulu sehingga daftar pasangannya `[[0,4],[1,5],[2,6],[3,7]]`.

## Pengaturan hasil

Pemilih **2 hasil** menggandakan seluruh komposisi secara horizontal pada resolusi asli. Lebar PNG menjadi dua kali ukuran pada tabel, sementara tingginya tetap. Theater Ticket sudah berisi dua tiket dalam satu lembar. Untuk mendapat dua tiket identik, gunakan **Foto sama** lalu **1 hasil**.
