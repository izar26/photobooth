# klik! Flexible Frames Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Satu sesi mendukung banyak bingkai dengan susunan foto, hubungan salinan dan edit yang bisa dipulihkan.

**Architecture** — Definisi bingkai memisahkan geometri, mode dan tema. Satu store Zustand memiliki sumber foto dan draf, sementara UI memilih draf aktif. Pratinjau, editor dan ekspor membaca proyeksi yang sama.

**Tech Stack** — React, TypeScript, Vite, Zustand, Motion, Canvas, React Konva, MediaDevices, Vitest, Testing Library dan Playwright.

**Spec** — [Spesifikasi dan audit](../specs/2027-01-01-frame-fleksibel.md) · dasar `febc370` · eksekusi Native, High, tanpa subagen. Periksa perubahan sejak audit sebelum mulai.

## Global Constraints

- React dan TypeScript, Node 24, build statis Vite di Vercel, antarmuka bahasa Indonesia dan merek klik!.
- Kamera HP, laptop dan USB melalui browser. Foto dan draf hanya di memori tab, tanpa unggahan jaringan.
- Target kontrol minimal 44 piksel CSS, fokus terlihat, dukung keyboard dan pengurangan gerak.
- Semua slot wajib terisi sebelum editor dan ekspor. Satu ekspor menghasilkan satu berkas PNG.

## Review Focus

1. Pasangan ticket dan sheet tidak tertukar meski jumlah slot sama. Uji 1.
2. Hasil kamera atau impor yang terlambat tidak mengisi desain lain. Uji 3 dan 6.
3. Undo setelah menyambungkan kembali memulihkan dua versi lama tanpa mengubah desain lain. Uji 4.
4. Sentuhan pada sudut transparan slot miring memilih slot yang terlihat di bawahnya. Uji 2.
5. Mengubah jumlah hasil saat PNG dibuat tidak membagikan berkas lama. Uji 8.

## Pembagian file dan urutan

| Bagian | Pemilik data dan perilaku |
|---|---|
| Definisi desain | `src/print/layout.ts` memuat geometri. `catalog.ts` menyusun pilihan. `geometry.ts` melayani gambar dan sentuhan. |
| Sesi | `src/session/drafts.ts` memetakan sumber. `links.ts` menangani pasangan. `store.ts` mengendalikan mutasi dan pekerjaan asinkron. |
| Tampilan | `src/App.tsx` mengelola navigasi. `print/Catalog.tsx` dan `FramePreview.tsx` menangani pilihan. Studio, Review dan Editor membaca draf aktif. |
| Hasil | `src/editor/render.ts` dan `Scene.tsx` menyusun satu desain. `src/print/export.tsx` dan `Result.tsx` mengatur salinan hasil. |

Jalankan dari akar repo. Semua tugas dimulai dengan tes gagal, lalu perubahan terkecil dan tes ulang. Setiap komit hanya memuat jalur tugasnya. Pertahankan aplikasi lama tetap dapat dijalankan selama perpindahan model. Pakai data uji lokal, tanpa foto pribadi.

## Tahap 1 · Fondasi

### 1. Pisahkan geometri, tema dan mode pemotretan

**Ubah** `src/print/{layout,catalog,frames,art}.ts`, `src/print/{layout,frames}.test.ts`. **Buat** `src/print/catalog.test.ts`.

**Kontrak** — Pertahankan `layout(id: Layout)` dan koordinat strip, sheet, ticket. Tambahkan `Slot = Rect & { id: string, angle: number, mask?: string, z: number }`, `Geometry = { width: number, height: number, slots: Slot[], order: string[], pairs: [string,string][] }`. Mask berupa SVG path dalam koordinat lokal slot. Template punya ID stabil, kategori, tema dengan latar opsional dan overlay. Definisikan `Mode = 'same' | 'different'`. Sediakan `validateGeometry(g: Geometry): void` dan `groupsFor(g: Geometry, mode: 'same'|'different'): string[][]`.

- [ ] Tulis tes `ticket memasangkan baris`, `sheet memasangkan tetangga`, `mixed mempertahankan slot lebar` dan `pasangan tidak sah ditolak`. Beri fixture ID s0 hingga s7 sesuai urutan lama.

```ts
expect(groupsFor(ticket, 'same')).toEqual([['s0','s4'],['s1','s5'],['s2','s6'],['s3','s7']])
expect(groupsFor(sheet, 'same')[0]).toEqual(['s0','s1'])
expect(groupsFor(mixed, 'same')).toEqual([['s0','s1'],['s2','s3'],['s4']])
expect(groupsFor(mixed, 'different')).toHaveLength(5)
expect(groupsFor(single, 'different')).toEqual([['s0']])
expect(() => validateGeometry({...sheet,pairs:[['s0','s1'],['s1','s2']]})).toThrow()
```

- [ ] Jalankan `npx vitest run src/print`. Pastikan fungsi baru belum tersedia.
- [ ] Definisikan urutan eksplisit. Tolak ID ganda, referensi asing, urutan tidak lengkap, koordinat tidak hingga, ukuran nonpositif dan pasangan berulang. Keluarkan grup saat anggota pertamanya dijumpai. Untuk sementara petakan Studio Duo ke sheet mode same. Pertahankan pemeriksaan koordinat lama dengan membandingkan x, y, w, h.
- [ ] Ulangi perintah sampai semua tes lulus termasuk validasi setiap entri katalog.
- [ ] Komit `Pisahkan mode pengambilan dari desain bingkai`.

### 2. Samakan gambar, sentuhan dan validasi

**Buat** `src/print/geometry.ts`, `e2e/geometri.spec.ts`. **Ubah** `src/print/{FrameView.tsx,frame-view.css,guide.ts,frames.ts}`, `src/editor/{Tools.tsx,render.ts,Scene.tsx}`, `src/camera/Studio.tsx`.

**Kontrak** — Dari Slot dan Geometry, sediakan `slotMatrix(s: Slot): DOMMatrix`, `slotPath(s: Slot): Path2D`, `hitSlot(g: Geometry, x: number, y: number): string | null`. Rotasi searah jarum jam dalam derajat terhadap pusat slot. Hitung sentuhan dengan invers matriks, periksa z terbesar dahulu.

- [ ] Di browser uji fixture dua slot bertumpuk, slot depan miring 15° berbentuk elips. Uji `expect(hitSlot(g,100,100)).toBe('depan')` di pusat dan `expect(hitSlot(g,51,51)).toBe('belakang')` di luar elips. Bandingkan warna kedua titik di pratinjau dan PNG. Tambahkan kasus 70% transparan lolos dan 69% ditolak pada area terlihat.
- [ ] Jalankan `npm run build && npx playwright test geometri`. Pastikan tes membuktikan kegagalan potongan persegi lama.
- [ ] Gunakan transformasi yang sama pada jalur HTML/SVG dan Canvas. Gambar latar, foto dari belakang ke depan, overlay dan dekorasi. Terapkan filter di dalam mask. Pakai mask terlihat untuk validasi PNG dan panduan. Tampilkan rasio sasaran kamera, pertahankan sumber video penuh. Gunakan fixture browser di `e2e/fixtures/geometri.html` dan `e2e/fixtures/geometri.ts`. Bangun dengan Vite lewat `e2e/build-fixture.ts` dari Node 24 dan jalankan sebelum tes geometri di Playwright globalSetup dalam `playwright.config.ts`. Tempatkan bundel di direktori sementara dan muat melalui page.route pada origin tes. Jangan masukkan fixture dalam dist produksi.
- [ ] Ulangi tes geometri dan `npx playwright test hasil` sesudah build. Harapkan warna, posisi dan dimensi lama terjaga.
- [ ] Komit `Samakan geometri slot di pratinjau dan cetakan`.

### 3. Simpan koleksi dan draf selama sesi

**Buat** `src/session/{drafts,drafts.test}.ts`. **Ubah** `src/session/{store,store.test}.ts`, `src/editor/{model,history}.ts`, `src/App.tsx`.

**Kontrak** — `Source = { id: string, source: Blob }`, `Placement = { id: string, sourceId: string }`. Draf berisi ID desain, mode awal, penempatan per slot, pasangan aktif dan Edits. `draftKey(templateId: string, mode: Mode): string` dengan Mode dari tugas 1. `planTransfer(from: Draft, to: Template, mode: Mode): { groups: string[][], sources: string[], needsChoice: boolean }`. Sediakan `openDraft(key: string, chosen?: string[]): void` pada store. Jadikan history generik untuk snapshot draf, maksimal 60 langkah.

- [ ] Uji `kembali memulihkan draf`, `8 ke 4 meminta pilihan`, `4 ke 8 menyisakan empat`, `8 ke 1 menjaga koleksi`, `impor dibatalkan saat pindah`. Periksa `expect(planTransfer(eight,strip,'different').needsChoice).toBe(true)`, `expect(restored).toEqual(before)`, `expect(library.size).toBe(8)` dan `expect(afterReset.size).toBe(0)`.
- [ ] Jalankan `npx vitest run src/session src/editor`. Pastikan model satu bingkai gagal pada perpindahan.
- [ ] Pindahkan kepemilikan store ke App dan pertahankan API tampilan lama melalui selector. Simpan Blob sekali, jangan salin bitmap ke history. Ambil satu sumber per kelompok terisi dalam urutan pengambilan. Untuk draf baru dengan kapasitas sama, pertahankan posisi kosong bila ada. Bila kapasitas mengecil, gunakan pemilih jika jumlah kelompok terisi melebihi kapasitas atau ada keputusan membuang penempatan. Pertahankan duplikat manual sebagai pilihan terpisah. Pulihkan draf lama sebelum mencoba pemetaan. Buat draf baru saat konfirmasi saja. Batalkan pending dan naikkan nomor revisi saat pindah atau reset. Hapus hanya penempatan saat mengosongkan satu slot.
- [ ] Ulangi tes, verifikasi pembatalan tetap berlaku setelah berpindah A → B → A dan ulangi `npm run build`.
- [ ] Komit `Pertahankan koleksi foto dan draf lintas bingkai`.

### 4. Sinkronisasi sebagai satu transaksi

**Buat** `src/session/{links,links.test}.ts`. **Ubah** `src/session/store.ts`, `src/editor/{model,Tools,render,Scene}` dengan ekstensi masing-masing `.ts`, `.tsx`, `.ts`, `.tsx`, serta `src/App.tsx`.

**Kontrak** — `targets(d: Draft, id: string): string[]`, `unlink(d: Draft,id: string): Draft`, `relink(d: Draft,id: string,keep?: string): Draft | 'choose'`, `apply(d: Draft,id: string,op: SlotAction): Draft`. SlotAction mencakup replace, remove, swap, crop dan filter. Simpan crop serta filter khusus per ID penempatan, dengan filter global sebagai nilai bawaan.

- [ ] Uji `sinkron lalu pisah`, `gabung perlu pilihan`, `undo memulihkan kedua versi`, `tukar antarkelompok` dan `isi otomatis tidak menimpa foto`. Periksa `expect(targets(linked,'s0')).toEqual(['s0','s4'])`, `expect(targets(split,'s0')).toEqual(['s0'])`, `expect(relink(conflict,'s0')).toBe('choose')`, `expect(book.current).toEqual(conflict)` setelah undo.
- [ ] Jalankan `npx vitest run src/session src/editor`. Pastikan operasi satu indeks belum memenuhi tes.
- [ ] Pakai satu commit history untuk semua anggota kelompok. Kamera, impor, salin manual dan autofill lewat operasi yang sama. Pertahankan pembanding foto lama dan baru. Batal tidak menambah langkah. Saat sinkronisasi diputus, edit tiap penempatan tetap independen. Terapkan filter dan crop pada render serta kunci invalidasi Scene.
- [ ] Ulangi tes termasuk dua salinan manual dari sumber yang sama tanpa link, relink satu kosong, relink dua kosong dan konflik crop pada sumber identik.
- [ ] Komit `Sinkronkan isi dan edit pasangan secara atomik`.

**Batas tahap 1** — Jalankan `npm test && npm run build && npx playwright test`. Pertahankan seluruh skenario dasar, termasuk sesi manual, Auto, galeri dan pembatalan. Bekukan perubahan model sebelum melanjutkan tampilan.

## Tahap 2 · Alur pengguna

### 5. Katalog dan pratinjau sebelum kamera

**Buat** `src/print/{Catalog,FramePreview}.tsx`, `src/print/FramePreview.test.tsx`. **Ubah** `src/print/{catalog.ts,FrameView.tsx,frame-view.css}`, `src/App.tsx`, `src/App.test.tsx`, `src/camera/Studio.test.tsx`, `e2e/{media.ts,hasil.spec.ts,slots.spec.ts}`.

**Kontrak** — `FramePreview({template,mode,onMode,onConfirm,onCancel})` memakai Template dan Mode, callback `onMode(mode: Mode): void`, `onConfirm(): void`, `onCancel(): void`. Satu dialog native, tampilan panel bawah hingga 720 px dan terpusat di atasnya. Gunakan kelompok tugas 1 untuk contoh dan hitungan. Pada tahap ini buat juga `changeFrame(): void` di App untuk membuka katalog dari kamera tanpa reset. Tunda konfirmasi perpindahan yang memerlukan pilihan subset hingga tugas 7.

- [ ] Uji `semua kartu memiliki preview` dan `mode mengubah jumlah jepretan`. Pastikan `expect(getUserMedia).not.toHaveBeenCalled()` saat pilih, ubah mode dan batal. Periksa `expect(dialog.textContent).toContain('4 jepretan')` pada ticket sama, 8 pada berbeda, 3 pada Mixed berpasangan dan kontrol absen pada Single.
- [ ] Jalankan `npx vitest run src/App.test.tsx src/print/FramePreview.test.tsx src/camera/Studio.test.tsx`. Harapkan kegagalan akibat kamera langsung terpasang.
- [ ] Pisahkan katalog dari FrameView. Satukan Studio Duo dengan Studio Mono sheet. Tambahkan kategori dan favorit lokal yang tetap berfungsi dalam memori jika penyimpanan ditolak. Beri contoh foto yang benar untuk setiap grup. Pasang Studio setelah konfirmasi eksplisit. Perbarui bantuan, helper pengujian dan alur klik lama, pertahankan pengujian dua salinan.
- [ ] Ulangi tes dan `npm run build && npx playwright test slots hasil`. Uji fokus kembali, Escape, navigasi keyboard dan preferensi pengurangan gerak.
- [ ] Komit `Tampilkan pratinjau dan pilihan foto sebelum kamera`.

### 6. Kamera, pemeriksaan dan pengaturan pasangan

**Ubah** `src/App.tsx`, `src/camera/{Studio.tsx,studio.css}`, `src/session/{Review.tsx,review.css}`, `src/editor/{Tools.tsx,tools.css}`, `e2e/{sesi,slots,regresi}.spec.ts`.

**Kontrak** — `nextGroup(d: Draft): string[] | null` di `src/session/links.ts`. Sorot target lewat FrameView. Gunakan targets dan relink dari tugas 4, serta kontrol “Sinkronkan salinan” di Review dan Tools.

- [ ] Uji `empat jepretan delapan slot`, `pisah ganti sambung batal` dan `pindah saat JPEG tertunda`. Periksa `await expect(page.locator('.live .highlighted')).toHaveCount(2)` sebelum jepretan pertama dan `expect(await page.evaluate(() => (window as any).sounds)).toBe(4)` saat review. Pertahankan kasus enam dari delapan, nol sumber dan izin ditolak.
- [ ] Jalankan `npm run build && npx playwright test sesi slots regresi`. Harapkan kontrol belum tersedia.
- [ ] Tampilkan progres grup dan slot terpisah. Hentikan countdown, lepas track, batalkan callback lama saat ganti bingkai. Gunakan konfirmasi versi jika relink konflik. Beri petunjuk saat tukar antarkelompok. Pastikan target yang kecil juga bisa dipilih dari daftar bernomor dengan tombol 44 px.
- [ ] Ulangi tes pada Chromium dan WebKit. Periksa sinkronisasi filter, zoom, crop, hapus, galeri dan foto ulang pada kedua status. Pastikan batal tidak mengubah jumlah slot.
- [ ] Komit `Berikan kendali pasangan saat memotret dan mengedit`.

### 7. Pindah dan kembali ke draf

**Buat** `src/session/PhotoSelection.tsx`, `e2e/perpindahan.spec.ts`. **Ubah** `src/App.tsx`, `src/print/{Picker,Result,FramePreview}.tsx`, `src/session/review.css`, `src/editor/Editor.tsx`, `e2e/hasil.spec.ts`.

**Kontrak** — `PhotoSelection({sources,limit,onConfirm,onCancel})` menerima Source[], kapasitas grup, `onConfirm(ids: string[]): void` dan `onCancel(): void`. `changeFrame(): void` dari App menyimpan layar asal. Konfirmasi menerapkan planTransfer dan openDraft. Draf lengkap masuk pemeriksaan, yang kosong sebagian menyorot kekurangannya. Kembali ke kamera setelah batal tetap dijeda.

- [ ] Uji `ticket ke strip ke single lalu kembali`. Pilih F, A, B, D dari enam sumber, pastikan `await expect(page.locator('.arrange .filled')).toHaveCount(4)`. Kembali ke ticket dan periksa delapan slot, teks, tanggal, stiker, PNG pribadi serta undo yang terisolasi. Gunakan fixture Single dan Mixed dari tugas 2 untuk pengujian sebelum desain tersebut masuk katalog publik. Uji batal pemilihan, 4 → 8, 8 → 8 dan sesi baru saat draf aktif kosong namun koleksi berisi foto.
- [ ] Jalankan `npm run build && npx playwright test perpindahan`. Pastikan alur lama tidak mengizinkan perpindahan ini.
- [ ] Hubungkan Ganti bingkai dan Coba bingkai lain ke katalog yang sama. Pertahankan impor PNG dan panduan. Hilangkan jalur ganti tema yang melewati draf. Saat pindah, buang hasil render, URL objek dan validasi usang, pertahankan Blob sumber. Saat sesi baru, konfirmasi berdasarkan seluruh sesi lalu kosongkan draf, koleksi dan riwayat.
- [ ] Ulangi tes termasuk gagal memuat editor dan tidak ada permintaan kamera pada desain yang dipulihkan.
- [ ] Komit `Ganti bingkai tanpa kehilangan susunan dan hiasan`.

### 8. Ekspor satu atau dua hasil

**Ubah** `src/print/{Result.tsx,export.tsx,export.test.tsx,picker.css}`, `e2e/{hasil,regresi}.spec.ts`, `README.md`, `docs/panduan-bingkai.md`, `docs/verifikasi.md`.

**Kontrak** — `renderPng(doc: Composition, copies: 1|2 = 1): Promise<File>`. Susun satu kanvas akhir melalui SheetLayer, lalu gambar dua kali pada x=0 dan x=width jika perlu. encodePng tetap bekerja pada hasil akhir. Jumlah hasil tidak mengubah draf.

- [ ] Uji `dua salinan identik` dan `hasil lama dibatalkan`. Pada ticket periksa `expect([img.width,img.height]).toEqual([2400,1800])`, `expect(leftPixels.equals(rightPixels)).toBe(true)` menggunakan dua buffer RGBA per setengah gambar. Ulangi untuk strip 1200 × 1800 dan satu lembar ticket 1200 × 1800. Uji kegagalan alokasi kanvas, slot kosong dan urutan cepat 1 → 2 → 1.
- [ ] Jalankan `npx vitest run src/print/export.test.tsx && npm run build && npx playwright test hasil regresi`. Pastikan pemeriksaan dua hasil gagal pada versi satu lembar.
- [ ] Tambahkan pemilih jumlah hasil dan penjelasan tiket sesuai spesifikasi. Batalkan permintaan lama ketika draf atau jumlah berubah. Kunci unduh dan berbagi hingga PNG yang sesuai siap. Bila gagal, tawarkan satu hasil dan simpan semua edit. Gunakan berkas yang sama untuk pratinjau, unduh dan berbagi.
- [ ] Ulangi tes, lalu jalankan `npm test && npm run build && npx playwright test`. Semua tes harus lulus. Cek layar 320 × 640, 390 × 844, 768 × 1024 dan 1440 × 900. Pastikan navigasi, fokus, area sentuh dan tidak ada unggahan foto. Catat verifikasi kamera fisik secara terpisah dari tes berbasis canvas.
- [ ] Perbarui dokumentasi sesuai hasil nyata dan komit `Ekspor satu atau dua lembar tanpa menurunkan resolusi`.

## Pemeriksaan akhir terhadap spesifikasi

| Bagian spesifikasi | Tugas |
|---|---|
| 1 · Katalog, preview, kamera, review, editor dan hasil | 5–8 |
| 2 · Mode, hubungan dan jumlah lembar | 1, 4, 6, 8 |
| 3 · Koleksi dan perpindahan | 3, 7 |
| 4–5 · Integrasi kode, geometri dan default | 1–8 |
| 6 · Batas rilis dan privasi | 3, 5, 7, 8 |

Tahap 1 harus tetap dapat diuji dengan tampilan lama. Tahap 2 mengaktifkan alur baru. Visual Frame Builder, mode event dan QR tetap di luar kedua tahap ini.

## Catatan pelaksanaan

Delapan bagian di atas sudah memiliki implementasi. Daftar langkah mencatat rancangan awal. Perubahan yang diterapkan saat pengerjaan meliputi hal berikut.

- Indeks numerik slot tetap menjadi ID stabil agar desain dan tes lama tetap cocok. Urutan jepretan diatur terpisah.
- Album menyimpan satu store per draf. Identitas sumber memakai referensi Blob yang tidak berubah selama sesi. ID penempatan tetap terpisah untuk crop dan efek.
- Pengujian geometri memuat modul langsung ke browser melalui rute Playwright khusus uji. Tidak diperlukan bundel fixture di dist.
- With Love dan Sweet Days disertakan di katalog agar pengguna dapat langsung memakai desain tunggal dan campuran.
- Perubahan yang saling bergantung digabung dalam komit berdasarkan bagian kode. Lihat [hasil verifikasi](../../verifikasi.md) untuk cakupan tes dan batas pengujian fisik.
