# klik! · Satu sesi, banyak desain

**Spesifikasi tahap 1–2** · 1 Januari 2027 · [Rencana implementasi](../plans/2027-01-01-frame-fleksibel.md)

Pengguna bisa memotret sekali, mencoba beberapa desain, lalu kembali ke susunan dan hiasan yang sudah dibuat. Setiap pilihan bingkai membuka pratinjau. Pengguna cukup memilih desain dan, jika tersedia, menentukan apakah foto di kedua sisi sama.

## 1. Pengalaman yang disepakati

1. **Mulai foto → Pilih bingkai.** Pertahankan identitas klik!, warna kertas hangat, aksen lilac, tipografi dan suara rana sekarang. Katalog memakai foto contoh, kategori dan favorit. Tampilkan satu kartu per desain dan format. Gabungkan Studio Duo dengan Studio Mono 8 slot.
2. **Pratinjau untuk semua desain.** Gunakan panel dari bawah di HP dan dialog di tengah desktop. Tampilkan nama, contoh besar, jumlah jepretan dan tombol utama. Foto sama atau Berbeda hanya muncul jika ada pasangan yang didefinisikan oleh desain. Perbarui contoh dan hitungan segera. Batal, Escape dan kembali menutup pratinjau tanpa mengubah draf. Kembalikan fokus ke kartu asal.
3. **Kamera.** Izin diminta setelah tindakan eksplisit Mulai foto. Pertahankan Auto, Manual, jeda, suara klik!, cermin, kilatan, pemilih kamera dan galeri JPEG/PNG. Tandai semua tujuan jepretan berikutnya. Bedakan progres jepretan dari jumlah slot terisi. Satu jepretan menghasilkan satu suara meski mengisi dua slot.
4. **Cek fotomu.** Selesai foto boleh ditekan kapan pun. Jika enam dari delapan slot terisi, tampilkan “Masih ada 2 slot kosong”. Isi manual mengarahkan pengguna ke slot kosong pertama untuk memotret, memilih dari galeri atau memakai foto sesi. Isi otomatis hanya mengisi yang kosong. Jika belum ada sumber yang dapat digunakan, nonaktifkan otomatis dan jelaskan alasannya. Setelah pengisian, pengguna masih bisa memeriksa, menukar, menghapus dan mengganti foto. Editor dan ekspor menolak slot kosong.
5. **Hias.** Simpan susunan, crop, filter, tanggal, kertas, PNG pribadi, teks, stiker, coretan serta undo/redo secara terpisah per desain. Ganti bingkai tersedia dari kamera, pemeriksaan dan editor. Pertahankan kemampuan impor bingkai transparan dan panduan ukuran.
6. **Hasil.** Tampilkan pratinjau, pilihan jumlah hasil, Unduh PNG, Bagikan bila didukung, Edit lagi, Coba bingkai lain dan Mulai sesi baru. Hanya sesi baru yang dikonfirmasi menghapus seluruh koleksi selama tab aktif. Jelaskan sejak katalog bahwa memuat ulang atau menutup tab mengakhiri sesi.

## 2. Dua pilihan yang berbeda

| Tempat | Pilihan | Yang berubah |
|---|---|---|
| Sebelum memotret | Foto sama / Berbeda | Slot mana yang menerima satu jepretan dan tetap tersinkron |
| Saat menyimpan | 1 hasil / 2 hasil | Berapa kali seluruh desain yang sudah dihias dicetak berdampingan dalam satu PNG |

Contoh berikut memakai huruf sebagai identitas foto. Garis miring menandai pergantian baris. Jumlah jepretan berlaku untuk sesi kosong tanpa impor.

| Bingkai | Berbeda atau biasa | Foto sama | Contoh keluaran dua hasil |
|---|---|---|---|
| Single | A · 1 foto | Kontrol disembunyikan | A berdampingan dengan A |
| Strip 4 | A / B / C / D · 4 foto | Kontrol disembunyikan | Dua strip identik, 1200 × 1800 |
| Theater Ticket | AE / BF / CG / DH · 8 foto | AA / BB / CC / DD · 4 foto | Dua lembar, total empat tiket, 2400 × 1800 |
| Lembar 8 | AB / CD / EF / GH · 8 foto | AA / BB / CC / DD · 4 foto | Dua lembar, 2400 × 1800 |
| Mixed 5 | AB / CD / E lebar · 5 foto | AA / BB / C lebar · 3 foto jika desain mengizinkan | Dua komposisi utuh dengan foto lebar masing-masing |

**Kasus penting.** Untuk mendapatkan dua tiket identik, pilih Foto sama lalu simpan **1 hasil**. Di dialog hasil, tampilkan “1 lembar berisi 2 tiket” atau “2 lembar berisi 4 tiket” khusus Theater Ticket. Tampilkan gambar aktual setelah pilihan berubah. Jangan mengurangi resolusi per lembar.

### Aturan salinan

- Mode Foto sama menghubungkan pasangan saat dibuat. Slot tunggal tetap berdiri sendiri. Mode Berbeda tidak menghubungkan slot. Sebuah desain dapat mengizinkan pasangan hanya pada sebagian slot seperti contoh Mixed.
- Kontrol “Sinkronkan salinan” hanya untuk anggota pasangan. Saat aktif, sorot keduanya. Foto ulang, penggantian, hapus, zoom, crop dan filter per foto berlaku sekali untuk seluruh pasangan. Bandingkan foto lama dan baru sebelum penggantian. Batal mempertahankan keduanya.
- Saat dipisah, salin nilai edit saat ini dan izinkan masing-masing berubah. Ketika disambung kembali, jika sumber atau edit berbeda, tampilkan dua pratinjau untuk memilih versi yang dipertahankan. Batal tidak mengubah apa pun. Jika satu kosong, gunakan versi terisi. Jika keduanya kosong, hubungkan untuk jepretan berikutnya.
- Menyalin foto dari koleksi atau mengisi otomatis tidak menciptakan tautan tersembunyi. Pertahankan tautan yang sudah ada. Dua penggunaan foto yang sama di desain berbeda selalu bisa diedit secara independen.

## 3. Perpindahan tanpa kehilangan foto

**Contoh perjalanan.** Pengguna mengambil A–F di Theater Ticket, memakai salinan B dan E untuk dua slot terakhir, lalu menambah teks. Saat pindah ke strip empat foto, ia memilih F, A, B, D secara berurutan. Keenam foto tetap ada di koleksi. Memilih Single memakai satu foto yang ia tentukan. Saat kembali ke tiket, pulihkan kedelapan slot beserta teks, tanpa membuka kamera.

| Kondisi tujuan | Hasil |
|---|---|
| Pernah dipakai | Pulihkan draf, termasuk slot sengaja dikosongkan, sambungan dan riwayat. Tawarkan Lanjutkan desain. |
| Baru, kapasitas sama | Pindahkan isi menurut urutan pengambilan tujuan. Pertahankan urutan pilihan pengguna termasuk duplikat yang disengaja jika pemetaannya setara. |
| Baru, lebih sedikit tempat daripada sumber | Tampilkan pemilih dengan nomor urutan. Pengguna dapat memilih sampai kapasitas tujuan. Foto selebihnya tetap ada di sesi. |
| Baru, lebih banyak tempat | Isi tempat yang bisa dipetakan, arahkan ke slot kosong. Pengguna bisa memakai kamera, galeri atau koleksi. Tanpa duplikasi otomatis diam-diam. |
| Batal saat memilih | Pulihkan layar dan draf asal. Jangan memulai hitung mundur sendiri. |

Kapasitas dihitung dari kelompok yang bisa diisi secara independen. Empat pasang tersinkron punya empat tempat. Memindahkan delapan foto berbeda ke empat pasang memerlukan pemilihan empat sumber. Saat berpindah dari empat pasang ke delapan tempat independen, tawarkan empat sumber dan empat slot kosong. Jangan mengisi dari foto yang sudah disingkirkan pengguna tanpa pilihan eksplisit.

## 4. Audit implementasi saat ini

Dasar pemeriksaan [febc370](https://github.com/izar26/photobooth/commit/febc37051c933d6b34543e398bb33ca009945598) sama dengan main saat audit. Node 24, 47 tes unit lulus dan build produksi berhasil di direktori sementara. Ini hasil pengujian versi lama. Status setelah implementasi tercatat di [hasil verifikasi](../../verifikasi.md).

| Lokasi | Temuan | Implikasi |
|---|---|---|
| [App.tsx](../../../src/App.tsx) · Booth, back, restart | Store dan riwayat dibuat di dalam Booth. Keluar dari alur dapat memanggil reset. Foto dan galeri mengisi grup melalui dua jalur terpisah. | Naikkan kepemilikan sesi di atas navigasi. Pisahkan ganti desain dari reset. Satu transaksi untuk kamera dan galeri. |
| [catalog.ts](../../../src/print/catalog.ts) dan [layout.ts](../../../src/print/layout.ts) | Studio Duo memakai pasangan tetap. Sheet diurutkan per baris, ticket per kolom. | Sheet memakai indeks 0+1, 2+3, 4+5, 6+7. Ticket memakai 0+4, 1+5, 2+6, 3+7. Menyalin aturan sheet akan memasangkan dua foto satu kolom di ticket. |
| [store.ts](../../../src/session/store.ts) | Koleksi berupa Blob, salinan memperoleh ID baru. Penggantian tertunda, hapus dan tukar bekerja per indeks. | Pisahkan ID sumber dari penempatan dan pasangan. Pertahankan validasi, pembatalan terlambat dan pengisian otomatis yang menghindari tetangga identik. |
| [model.ts](../../../src/editor/model.ts), [Tools.tsx](../../../src/editor/Tools.tsx), [history.ts](../../../src/editor/history.ts) | Crop per ID foto, filter global, deteksi sentuh berupa persegi panjang, riwayat hanya Edits sampai 60 langkah. | Tambah model edit per penempatan. Simpan hubungan dan isi slot bersama edit agar undo tidak menciptakan pasangan yang bertentangan. |
| [FrameView.tsx](../../../src/print/FrameView.tsx), [render.ts](../../../src/editor/render.ts), [frames.ts](../../../src/print/frames.ts) | Pratinjau HTML, potongan Canvas dan hitungan transparansi PNG memakai persegi panjang. Contoh memakai lembar delapan pose. | Gunakan geometri, urutan lapisan dan mask yang sama di pratinjau, sentuhan, panduan, validasi dan PNG. |
| [Studio.tsx](../../../src/camera/Studio.tsx), [device.ts](../../../src/camera/device.ts) | Studio membuka kamera saat dipasang. Capture sudah menyimpan keseluruhan gambar video. | Tunda pemasangan sampai pengguna memulai. Pakai sumber penuh untuk crop ulang. |
| [Picker.tsx](../../../src/print/Picker.tsx), [Result.tsx](../../../src/print/Result.tsx), [export.tsx](../../../src/print/export.tsx) | Pemilih menyaring tema berdasarkan layout. Ekspor menolak slot kosong, memakai worker dan membatalkan hasil kedaluwarsa. | Buka katalog lintas format. Pertahankan perlindungan ekspor dan tambahkan jumlah hasil sebagai bagian identitas permintaan. |

## 5. Usulan teknis dan default untuk ditinjau

- Gunakan ID desain stabil, bukan nama tampilan. Simpan draf per kombinasi desain, format dan mode awal. Mode berbeda dapat dicoba tanpa menimpa draf sebelumnya. Putus-sambung per pasangan tetap bagian dari draf aktif.
- Buka desain baru dalam mode Berbeda agar perilaku katalog lama terjaga. Ingat mode terakhir selama sesi. Satu hasil menjadi default ekspor. Favorit hanya menyimpan ID desain secara lokal jika penyimpanan tersedia.
- Sumber pengisian otomatis berasal dari foto yang masih ditempatkan pada desain aktif. Tawarkan koleksi lama secara manual. Untuk tukar, pindahkan isi antarkelompok utuh. Beri petunjuk untuk memisahkan jika pengguna ingin memindahkan satu anggota saja. Filter global tetap ada dan filter khusus foto mengutamakan pilihan eksplisit.
- Satu definisi memuat ukuran kanvas, aset latar dan overlay, kategori, daftar slot ber-ID dengan posisi, ukuran, sudut, mask dan urutan lapisan, urutan pengambilan serta pasangan opsional. Mask memakai jalur vektor lokal tepercaya. Uji Single, Mixed, slot miring dan bentuk nonpersegi dengan data contoh sebelum memperbanyak katalog publik.
- Pertahankan validasi PNG pada ukuran kanvas desain. Minimal 70% area terlihat setiap slot harus memiliki alfa maksimal 25 dari 255. Abaikan bagian yang berada di luar mask atau di bawah slot lain. Ekspor dua hasil menggandakan komposisi akhir, termasuk tanggal dan dekorasi. Jika perangkat tidak sanggup, pertahankan sesi dan tawarkan satu hasil.

## 6. Batas tahap 1–2

- React dan TypeScript, Node 24, build statis Vite di Vercel, antarmuka bahasa Indonesia dan merek klik!.
- Kamera HP, laptop dan USB melalui browser. Foto dan draf hanya di memori tab, tanpa unggahan jaringan.
- Target kontrol minimal 44 piksel CSS, fokus terlihat, dukung keyboard dan pengurangan gerak.
- Semua slot wajib terisi sebelum editor dan ekspor. Satu ekspor menghasilkan satu berkas PNG.

**Tahap berikutnya.** klik! Studio untuk mengatur desain secara visual, koleksi acara, mode Hybrid dengan operator atau mandiri, kiosk dan reset otomatis. QR, backend, penyimpanan sementara dan galeri daring tetap terpisah. Tahap 1–2 tidak menambah login, layanan berbayar atau rute admin.
