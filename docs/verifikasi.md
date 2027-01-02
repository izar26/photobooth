# Pengujian klik!

## Lingkungan pengujian
Node 24, Vite, Vitest dan Playwright di Linux. Untuk WebKit pada komputer Cloud ini, pustaka Debian tambahan dimuat dari direktori pengujian pengguna. Pemeriksaan paket host Playwright dilewati setelah memastikan WebKit dapat dijalankan.

## Pemeriksaan yang lulus
- Chromium dan WebKit menjalankan empat pasangan mode Auto/Manual dan jumlah pose 4/8 dengan stream canvas. Foto ulang memicu satu bunyi jika aktif. Pada sesi Auto 8 pose, Web Audio menerima delapan pemutaran. Pada sesi Manual senyap, tidak ada pemutaran. Jumlah ini diukur lewat API.
- Jeda, lanjut, putus sambungan, audio diblokir, izin ditolak, pengisian galeri, pembatalan foto pengganti dan pertukaran posisi.
- Katalog sembilan pilihan. Theater Ticket dengan enam foto mengarahkan pengguna ke slot kosong. Duplikasi manual dan isi otomatis melengkapi delapan slot. Studio Mono dengan Foto sama menghasilkan delapan slot dari empat sumber.
- Saat semua slot kosong, isi otomatis dinonaktifkan. Pengguna dapat memilih slot tertentu dan memasukkan foto galeri. Ekspor menolak susunan yang belum lengkap.
- Gangguan saat memuat editor mempertahankan foto di halaman pemeriksaan. Tombol simpan dinonaktifkan selama validasi PNG. Teks panjang pada strip diuji melalui kanvas.
- Enam tema, lima tata letak, PNG transparan dan PNG yang menutup foto. Pemeriksaan file unduhan memastikan dimensi 600 × 1800 dan 1200 × 1800. Uji kontrol 1199 px sengaja gagal sebelum dikembalikan ke 1200 px.
- Uji penanda warna membandingkan hasil dan pratinjau. Uji panduan, perubahan ukuran layar, mode pengurangan gerak, navigasi papan ketik, filter, teks, stiker, goresan, undo dan redo. Tidak terdeteksi pengiriman gambar pada alur galeri.
- Pratinjau beranda pada berbagai viewport, termasuk 375 × 667 dan 1440 × 900. Editor diperiksa pada 360 × 800 dan 1440 × 900.

## Pemeriksaan bingkai fleksibel
- Pratinjau, favorit, pembatalan, sesi baru dan perpindahan tiket → strip → satu slot → tiket. Teks dan foto sebelumnya tetap tersedia.
- Sweet Days tiga jepretan, pisah pasangan, ganti, batal sambung, sambung kembali, hapus, urungkan dan efek per foto. Theater Ticket empat jepretan mengisi delapan slot dengan empat pemutaran suara.
- Pembandingan piksel kiri dan kanan pada PNG Theater Ticket 2400 × 1800. Kembali ke satu hasil memulihkan lebar 1200. Uji Single memeriksa ukuran 1200 × 1500.
- Deteksi sentuh dan peta area terlihat untuk slot berbentuk elips yang diputar di atas slot persegi.

## Galeri dan tampilan layar kecil
- Dari pratinjau Sweet Days dengan **Foto sama**, tiga gambar mengisi lima slot. Koleksi tetap berisi tiga gambar. Pilihan yang melebihi batas atau berisi file rusak bisa diperbaiki sebelum masuk ke sesi.
- Pada Theater Ticket, enam gambar galeri menyisakan dua slot. **Lanjut ke editor** menampilkan peringatan dan **Isi otomatis** melengkapi kedua slot tanpa meminta izin kamera.
- Pada With Love, membatalkan kamera lalu memilih gambar langsung dari galeri mengisi satu slot. Pengguna bisa menghapus foto lalu mengurungkan penghapusan. Opsi tukar hanya muncul untuk bingkai dengan lebih dari satu slot.
- Chromium dan WebKit memeriksa proporsi pratinjau serta posisi tombol **Selesai foto** pada layar tegak 320 × 640 dan 390 × 844 serta mendatar 667 × 375 dan 844 × 390.
- Pada alur Sweet Days di Chromium, tombol **Lanjut ke editor** dan **Simpan foto** terlihat tanpa menggulir pada 320 × 640, 375 × 667, 390 × 844, 768 × 1024 dan 1440 × 900 saat panel hiasan ditutup.

## Koleksi 60 bingkai

- Setiap entri diuji untuk ID dan lapisan SVG unik, ukuran, koordinat slot dan urutan foto. Pratinjau katalog memakai foto contoh lokal.
- Pengujian di `e2e/koleksi.spec.ts` memuat setiap lapisan di kanvas browser, membaca ukuran, dan memeriksa transparansi di pusat setiap slot. Ini melengkapi pemeriksaan visual karena teks dan ornamen boleh sedikit melewati tepi foto.
- Pengujian pencarian, kategori, jumlah slot, dan favorit memakai Soft Orbit. Tiga gambar mengisi enam slot berpasangan. Ekspor dua lembar menghasilkan lebar 2400 piksel. Strip Strawberry Milk diuji pada 600 × 1800 piksel.

## Masih perlu pengujian fisik
Perangkat uji tidak memiliki kamera fisik. Cek izin dan perpindahan kamera Safari iPhone serta Chrome Android, cabut webcam USB ketika menghitung mundur di laptop, dengarkan volume delapan jepretan, dan uji berbagi ke galeri tujuan. Tes WebKit Linux tidak mewakili seluruh perilaku Safari iOS.

## Status deployment
Pengujian otomatis memakai build lokal. Izin HTTPS di situs produksi dan alur unduh di perangkat nyata belum terverifikasi.

## Putaran pengujian bingkai fleksibel
Build produksi, pemeriksaan tipe dan 55 tes unit lulus. Dari 46 skenario Playwright, 44 lulus pada putaran penuh. Dua tes izin kamera memakai pencarian nama tombol yang juga cocok dengan tombol favorit. Setelah memperjelas pemilihan tombol dan memperbaiki lebar editor tablet, seluruh 10 tes geometri dan hasil lulus saat diulang di Chromium dan WebKit. Katalog, pratinjau, review, editor dan hasil juga diperiksa pada lebar 320, 390, 768 dan 1440 piksel.
