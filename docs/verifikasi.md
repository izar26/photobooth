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

## Masih perlu pengujian fisik
Perangkat uji tidak memiliki kamera fisik. Cek izin dan perpindahan kamera Safari iPhone serta Chrome Android, cabut webcam USB ketika menghitung mundur di laptop, dengarkan volume delapan jepretan, dan uji berbagi ke galeri tujuan. Tes WebKit Linux tidak mewakili seluruh perilaku Safari iOS.

## Status deployment
Pengujian otomatis memakai build lokal. Izin HTTPS di situs produksi dan alur unduh di perangkat nyata belum terverifikasi.

## Putaran pengujian bingkai fleksibel
Build produksi, pemeriksaan tipe dan 55 tes unit lulus. Dari 46 skenario Playwright, 44 lulus pada putaran penuh. Dua tes izin kamera memakai pencarian nama tombol yang juga cocok dengan tombol favorit. Setelah memperjelas pemilihan tombol dan memperbaiki lebar editor tablet, seluruh 10 tes geometri dan hasil lulus saat diulang di Chromium dan WebKit. Katalog, pratinjau, review, editor dan hasil juga diperiksa pada lebar 320, 390, 768 dan 1440 piksel.
