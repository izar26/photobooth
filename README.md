# klik! · Photobooth personal

Tekan **Mulai foto** lalu pilih bingkai. Setiap jepretan atau foto dari galeri langsung mengisi slot yang ditandai. Theater Ticket memakai delapan foto, sedangkan Studio Duo menempatkan setiap foto di dua slot sekaligus.

Tekan **Selesai foto** kapan saja. Jika ada slot kosong, pilih **Isi manual** untuk memakai kamera, galeri atau foto sebelumnya. **Isi otomatis** menyalin foto yang sudah ada tanpa mengganti slot terisi. Cek susunannya, lalu buka editor untuk menghias dan menyimpan PNG. Semua slot harus terisi sebelum masuk editor.

Foto dan bingkai pribadi ada di memori tab. Simpan hasil sebelum memuat ulang atau menutup halaman. Aplikasi mengunduh aset lokal dari hosting. Berkas foto hanya keluar dari aplikasi jika pengguna memilih tujuan lewat menu berbagi perangkat.

## Menjalankan proyek

Gunakan Node.js 24 dan npm dari direktori yang berisi package.json.

```sh
npm ci
npm run dev
```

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

- [Menambah bingkai dan ukuran template](docs/panduan-bingkai.md)
- [Catatan pengujian](docs/verifikasi.md)
- [Spesifikasi](docs/superpowers/specs/2026-12-31-photobooth-design.md)
- [Rencana implementasi](docs/superpowers/plans/2026-12-31-klik.md)
- [Mockup awal](docs/superpowers/specs/mockup.png)
- [Suara rana WAV](docs/brand/klik.wav) · [MP3](docs/brand/klik.mp3)

Foto contoh pada beranda dibuat dengan AI untuk klik! dan dipakai juga sebagai data uji. Audio rana dibuat dengan Sound, dipangkas dan diatur volumenya. Font lokal Fraunces, Caveat dan Nunito berasal dari Fontsource.

## Catatan kerja

Skill lokal ada di .agents/skills/ di workspace pengembangan. Sumber dan versi tercatat di SOURCES.md. Ingatkan pengguna sebelum tahap yang akan terbantu oleh effort High atau Extra High dan jelaskan alasannya sesuai tugas.
