# klik! · Photobooth personal
Disetujui untuk perencanaan · [Mockup](mockup.png) · [Suara rana](../../brand/klik.wav)

## Tujuan dan keputusan
Orang yang berfoto sendiri atau bersama teman bisa menaruh HP, berpose, lalu membawa pulang satu lembar foto yang terasa personal. Patokan visualnya adalah contoh pengguna dengan delapan pose, sela putih tipis dan doodle yang menghubungkan beberapa foto tanpa menutup wajah.

Produk ini berupa web frontend saja di Vercel, kamera perangkat biasa, 70% studio Korea dan 30% mesin retro, sesi Auto dan Manual, Creative Editor, koleksi resmi kecil yang bisa tumbuh serta impor PNG pribadi. React dengan Vite dipilih untuk implementasi. Rincian berikut menjadi acuan versi pertama.

## Dari kamera sampai hasil

1. **Mulai.** Beranda langsung memperlihatkan contoh cetakan dan tombol “Mulai foto”. Tampilkan dua contoh layout dengan jumlah pose. Izin kamera baru diminta setelah layout dipilih.
2. **Siapkan kamera.** Tampilkan area foto sesuai potongan akhir. Pilih kamera depan atau belakang HP, kamera laptop, atau webcam USB yang tersedia di browser. Cermin aktif secara awal untuk kamera depan dan berlaku juga pada hasil. Sediakan timer 3, 5 atau 10 detik, kilatan layar dan suara rana opsional. Jika izin ditolak, tampilkan cara membuka izin, coba lagi atau pilih foto lokal JPEG/PNG. Jika kamera terputus, pengguna juga bisa mengisi petak kosong satu per satu dari galeri, mencampur sumber, dan mengganti foto dari galeri saat meninjau. Pertahankan urutan dan minta konfirmasi sebelum mengganti foto.
3. **Ambil pose.** Auto sebagai pilihan awal. Sekali tekan mulai, hitung mundur 3 detik berulang sampai seluruh petak terisi. Tampilkan “Pose 3 dari 8” dan tombol Jeda. Manual menjalankan satu hitung mundur per ketukan. Saat tab tersembunyi atau kamera terputus, hentikan hitungan, pertahankan hasil dan tunggu pengguna melanjutkan. Lepas akses kamera setelah sesi.
4. **Tinjau.** Tukar urutan atau ulangi satu foto. Minta konfirmasi pengganti sebelum membuang versi lama. Kembali dari editor mempertahankan dekorasi. Layout tetap selama sesi, perubahan jumlah pose memerlukan sesi baru dengan konfirmasi.
5. **Pilih bingkai.** Tampilkan foto pengguna langsung dalam tema pertama. Geser antar tema tanpa kehilangan crop atau dekorasi. Tombol “Simpan foto” langsung tersedia. Buka “Hias” untuk stiker, teks, gambar bebas dan penyesuaian.
6. **Simpan.** Animasikan kertas keluar dari slot printer satu kali dan hormati preferensi pengurangan gerak. Unduh PNG ukuran penuh atau bagikan file melalui menu perangkat bila didukung. Jika unduhan dibatasi, buka gambar untuk disimpan manual. Pengguna dapat kembali mengedit. “Sesi baru” meminta konfirmasi, lalu menghapus foto dan riwayat dari memori.

## Identitas suara

Tulis **klik!** dengan huruf kecil dan tanda seru di logo, judul tab dan teks merek. Putar [efek rana asli](../../brand/klik.wav) berdurasi 320 ms saat kamera berhasil mengambil satu gambar, termasuk saat foto ulang. Sentakan mekanis pendek dengan ekor lembut membawa nuansa kamera retro. Ikon speaker berlabel “Suara rana” aktif sejak awal dan bisa dimatikan sebelum sesi atau saat dijeda. Simpan pilihan selama tab terbuka. Jangan bunyikan saat membuka web, menghitung mundur, memuat foto dari galeri, atau menekan tombol biasa. Jika audio diblokir, sesi tetap berjalan dengan penanda visual.

## Desain dan editor

Gunakan bahasa Indonesia. Latar gading bertekstur halus, tinta cokelat, lavender untuk pilihan aktif. Gunakan tulisan tangan untuk logo dan catatan, serif tebal untuk judul dan sans-serif untuk kontrol. Di HP, tempatkan alat di bawah pratinjau dalam panel yang bisa ditutup. Di desktop, tempatkan alat di samping. Target sentuh minimal 44 piksel CSS, label tombol jelas, fokus keyboard terlihat dan tanda centang untuk pilihan aktif. Slot printer dan kontrol aplikasi tidak ikut diunduh.

| Tema | Detail |
| --- | --- |
| Lilac Doodle | Garis cokelat, hati dan bunga melintasi sela putih. Lavender di belakang orang dalam mockup berasal dari latar pemotretan. |
| Studio Mono | Garis hitam tipis, ruang putih, tanggal kecil opsional. |
| Cherry Note | Kertas bergaris krem, ilustrasi ceri dan area pesan singkat. |

Foto dapat digeser dalam petaknya dan diperbesar tanpa meninggalkan ruang kosong. Terapkan filter global Asli, Hangat atau Hitam Putih hanya ke foto. Warna kertas dan tanggal bisa diubah. Stiker bisa digeser, diputar, diubah ukuran dan dihapus. Teks mendukung beberapa font lokal, warna dan posisi. Doodle memakai jari atau mouse dengan pilihan warna dan ketebalan. Undo dan redo mencakup perubahan editor, satu langkah per gestur. Simpan parameter perubahan tanpa menggandakan foto untuk setiap langkah.

## Panduan template dan ekspor

| Layout | Kanvas PNG | Petak foto |
| --- | --- | --- |
| Strip 1 × 4 | 600 × 1800 px | 4 foto |
| Lembar 2 × 4 | 1200 × 1800 px | 8 foto |

Geometri bersama memakai margin kiri, kanan dan atas 24 px, sela 8 px dan tinggi petak 408 px. Lebar petak 552 px untuk strip dan 572 px untuk lembar. Sisakan 120 px di bawah untuk catatan. Tawarkan panduan ukuran yang bisa diunduh untuk tiap layout. Cetakan fisik bergantung pada printer dan kualitas foto sumber.

Setiap tema resmi memiliki ID, nama, pratinjau, warna dasar dan dekorasi transparan per layout di katalog statis. Tambah aset dan entri lalu deploy ulang. Impor pribadi mengganti dekorasi tema untuk sesi itu. Periksa PNG, ukuran sesuai layout dan transparansi di area foto. Minimal 70% piksel tiap petak memiliki opasitas maksimal 10% agar doodle boleh masuk ke tepi foto. Jika gagal karena area tertutup, tandai petak yang bermasalah. Jika ukuran salah, sebutkan ukuran yang benar dan pertahankan desain sebelumnya. Urutan gambar dari belakang ke depan adalah kertas, foto terpotong, bingkai, tanggal, lalu hiasan pengguna. Gunakan koordinat yang sama untuk preview dan ekspor.

## Pilihan arsitektur

- **React + TypeScript + Vite, dipilih.** Komponen dan state bersama membantu menjaga sesi saat berpindah layar. Perlu mengelola memori gambar dan ukuran pustaka editor.
- **JavaScript tanpa framework.** Sedikit dependensi, tetapi sinkronisasi alat, riwayat dan pratinjau lebih manual.
- **Next.js.** Ekspor statis memungkinkan. Fitur server dan perutean tambahan belum diperlukan untuk alur satu halaman ini.

Aplikasi memakai Tailwind CSS, Motion, Zustand, MediaDevices, React Konva dan Canvas. Muat editor saat diperlukan. Pisahkan data foto sumber dari koordinat crop dan objek dekoratif. Gunakan pratinjau berskala dan render ekspor pada resolusi target setelah font dan gambar siap. Hentikan semua track ketika keluar kamera, lepaskan URL objek saat aset tidak dipakai. Build statis ke dist dan sajikan via HTTPS Vercel. Pelaksana menentukan struktur komponen, versi dependensi, font berlisensi dan teknik optimasi.

Foto tetap di memori tab sampai disimpan atau dibagikan pengguna. Beri tahu bahwa memuat ulang menghapus sesi. Tanpa login, database, galeri cloud, QR transfer, mode event, kontrol DSLR, penggantian latar otomatis atau editor layout bebas.

## Kriteria penerimaan

- Jalankan kedua layout dalam Auto dan Manual. Jeda, rotasi HP, izin ditolak dan webcam dicabut tidak menghapus hasil sebelumnya.
- Coba enam kombinasi tema dan layout. Periksa wajah, batas crop, doodle lintas petak dan posisi teks pada PNG dibanding pratinjau.
- Coba PNG pribadi valid, ukuran salah dan tanpa transparansi. Pastikan katalognya tetap sama setelah sesi baru.
- Uji undo dan redo tiap alat serta ekspor ulang usai mengganti tema. Verifikasi dimensi PNG, tidak ada kontrol UI dan tidak ada pengiriman foto lewat jaringan.
- Uji Chrome Android, Safari iPhone dan browser desktop dengan kamera laptop serta USB. Catat pengujian fisik yang belum tersedia secara terpisah dari simulasi.
- Delapan pose otomatis menghasilkan delapan bunyi ketika audio tersedia dan aktif. Uji juga mode senyap, jeda, kegagalan kamera dan foto ulang.
