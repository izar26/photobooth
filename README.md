# klik! · Photobooth personal

Tekan **Mulai foto** untuk menjelajahi 60 pilihan bingkai. Ketik nama seperti *Ballet Club* atau *Midnight Express*, pilih kategori atau saring berdasarkan jumlah slot. Katalog berisi 57 tema. Lilac Doodle, Studio Mono, dan Cherry Note masing-masing tersedia dalam dua format.

Pratinjau muncul sebelum izin kamera diminta. Simpan bingkai favorit lewat ikon hati. Jika desain memiliki pasangan, pilih **Berbeda** atau **Foto sama**. Sweet Days mengisi lima slot dalam tiga jepretan saat dipasangkan. With Love memakai satu foto.

Dari pratinjau, tekan **Pilih dari galeri** untuk langsung mengisi bingkai tanpa izin kamera. Jika jumlah foto kurang, pilih slot kosong di **Cek fotomu**. Tekan **Salin** untuk memakai ulang foto sesi, **Galeri** untuk menambahkan gambar, atau **Lanjut foto** untuk membuka kamera.

Setiap jepretan atau gambar JPEG/PNG dari galeri mengisi slot yang ditandai. Tekan **Selesai foto** kapan saja. Gunakan **Isi manual** untuk memilih dari kamera, galeri atau koleksi sesi. **Isi otomatis** mengisi slot kosong dari foto yang sudah terpasang. Semua slot wajib terisi sebelum masuk editor.

**Sinkronkan salinan** mengatur foto ulang, penggantian, hapus, crop dan efek per foto untuk satu pasangan. Matikan untuk mengedit masing-masing. Bila dua versi berbeda disambungkan kembali, pilih versi yang ingin dipakai.

**Ganti bingkai** atau **Coba bingkai lain** menyimpan draf per desain dan mode. Pilih foto sesuai urutan saat beralih ke desain yang lebih kecil. Draf yang pernah dipakai dapat dilanjutkan lengkap dengan hiasan dan riwayatnya. **2 hasil** menyatukan dua salinan seluruh lembar ke satu PNG.

Di **Hias**, pilih **Foto** untuk membandingkan delapan tampilan. Ketuk satu foto pada bingkai untuk mengatur efek dan zoom khusus foto itu. Memilih filter baru di **Semua foto** mengganti efek individual.

**Stiker** punya 48 pilihan dalam empat koleksi. Di **Teks**, pilih contoh gaya untuk mengganti tulisannya. Seret stiker atau teks langsung di atas foto. Gunakan **Pilih hiasan** untuk memilih bagian yang tertutup hiasan lain.

Di **Coret**, pilih pena, stabilo, atau titik. Untuk menghapus satu coretan, pilih **Penghapus** lalu ketuk garisnya. **Urungkan** mengembalikan perubahan terakhir.

Foto dan bingkai pribadi ada di memori tab. Hanya ID favorit yang disimpan di penyimpanan lokal. Mulai sesi baru untuk mengosongkan semua draf dan foto. Simpan hasil sebelum memuat ulang atau menutup halaman. Aplikasi mengunduh aset lokal dari hosting. Berkas foto hanya keluar dari aplikasi jika pengguna memilih tujuan lewat menu berbagi perangkat.

## Menjalankan proyek

Gunakan Node.js 24 dan npm dari direktori yang berisi package.json.

```sh
npm ci
npm run dev
```

Perintah dev, build dan test membuat 51 ilustrasi SVG secara otomatis. Gunakan `npm run frames` untuk memperbarui ilustrasi saat server lokal aktif. Font dekoratif diproses oleh Node saat build. Pratinjau dan PNG memakai SVG yang sama.

Buka URL localhost yang dicetak Vite. Kamera membutuhkan HTTPS atau localhost. Untuk build statis jalankan `npm run build` lalu `npm run preview`. Sajikan isi dist dari root situs. Membuka index.html lewat file manager tidak menjalankan aplikasi dengan benar.

## Pengujian

```sh
npm test
npm run build
npx playwright install --with-deps chromium webkit
npx playwright test
```

## Rilis Vercel

Gunakan preset Vite, Node 24, direktori proyek ini, perintah build `npm run build` dan keluaran `dist`. Tidak ada variabel rahasia atau backend. Bila memakai CLI dari direktori ini, masuk dengan `npx vercel login`, jalankan `npx vercel deploy` untuk mengecek proyek, lalu `npx vercel deploy --prod` setelah memeriksa URL pratinjau. Buka URL HTTPS secara langsung untuk memberikan izin kamera.

## Panduan

- [Spesifikasi bingkai fleksibel](docs/superpowers/specs/2027-01-01-frame-fleksibel.md)
- [Rencana bingkai fleksibel](docs/superpowers/plans/2027-01-01-frame-fleksibel.md)
- [Menambah bingkai dan ukuran template](docs/panduan-bingkai.md)
- [Catatan pengujian](docs/verifikasi.md)
- [Spesifikasi](docs/superpowers/specs/2026-12-31-photobooth-design.md)
- [Rencana implementasi](docs/superpowers/plans/2026-12-31-klik.md)
- [Mockup awal](docs/superpowers/specs/mockup.png)
- [Suara rana WAV](docs/brand/klik.wav) · [MP3](docs/brand/klik.mp3)

Foto contoh pada beranda dibuat dengan AI untuk klik! dan dipakai juga sebagai data uji. Audio rana dibuat dengan Sound, dipangkas dan diatur volumenya. Font lokal Fraunces, Caveat dan Nunito berasal dari Fontsource.

## Catatan kerja

Skill lokal ada di .agents/skills/ di workspace pengembangan. Sumber dan versi tercatat di SOURCES.md. Ingatkan pengguna sebelum tahap yang akan terbantu oleh effort High atau Extra High dan jelaskan alasannya sesuai tugas.
