# Pengujian klik!

## Lingkungan pengujian
Node 24, Vite, Vitest dan Playwright di Linux. Untuk WebKit pada komputer Cloud ini, pustaka Debian tambahan dimuat dari direktori pengujian pengguna. Pemeriksaan paket host Playwright dilewati setelah memastikan WebKit dapat dijalankan.

## Pemeriksaan yang lulus
- Chromium dan WebKit menjalankan empat pasangan mode Auto/Manual dan jumlah pose 4/8 dengan stream canvas. Foto ulang memicu satu bunyi jika aktif. Pada sesi Auto 8 pose, Web Audio menerima delapan pemutaran. Pada sesi Manual senyap, tidak ada pemutaran. Jumlah ini diukur lewat API.
- Jeda, lanjut, putus sambungan, audio diblokir, izin ditolak, pengisian galeri, pembatalan foto pengganti dan pertukaran posisi.
- Katalog delapan pilihan. Theater Ticket dengan enam foto mengarahkan pengguna ke slot kosong. Duplikasi manual dan isi otomatis melengkapi delapan slot. Studio Duo menghasilkan delapan slot dari empat sumber.
- Saat semua slot kosong, isi otomatis dinonaktifkan. Pengguna dapat memilih slot tertentu dan memasukkan foto galeri. Ekspor menolak susunan yang belum lengkap.
- Gangguan saat memuat editor mempertahankan foto di halaman pemeriksaan. Tombol simpan dinonaktifkan selama validasi PNG. Teks panjang pada strip diuji melalui kanvas.
- Empat tema, tiga tata letak, PNG transparan dan PNG yang menutup foto. Pemeriksaan file unduhan memastikan dimensi 600 × 1800 dan 1200 × 1800. Uji kontrol 1199 px sengaja gagal sebelum dikembalikan ke 1200 px.
- Uji penanda warna membandingkan hasil dan pratinjau. Uji panduan, perubahan ukuran layar, mode pengurangan gerak, navigasi papan ketik, filter, teks, stiker, goresan, undo dan redo. Tidak terdeteksi pengiriman gambar pada alur galeri.
- Pratinjau beranda pada berbagai viewport, termasuk 375 × 667 dan 1440 × 900. Editor diperiksa pada 360 × 800 dan 1440 × 900.

## Masih perlu pengujian fisik
Perangkat uji tidak memiliki kamera fisik. Cek izin dan perpindahan kamera Safari iPhone serta Chrome Android, cabut webcam USB ketika menghitung mundur di laptop, dengarkan volume delapan jepretan, dan uji berbagi ke galeri tujuan. Tes WebKit Linux tidak mewakili seluruh perilaku Safari iOS.

## Status deployment
Pengujian otomatis memakai build lokal. Izin HTTPS di situs produksi dan alur unduh di perangkat nyata belum terverifikasi.
