# SPEC DESAIN V3: arah ulang untuk Portofolio Faris

> Tambahan untuk BRIEF_CLAUDE_CODE.md. Bila bertentangan dengan brief soal tampilan dan gerak, **spec ini yang menang**. Aturan lain (fakta, git, privasi, tidak menyalin referensi) tetap berlaku.

## 1. Diagnosis (dari screencast hasil tahap 3, 16 Nov 2026)

Faris menilai hasilnya "masih jauh dari ekspektasi". Yang terlihat di rekaman:

1. **Terlalu statis dan hanya teks.** Gerak yang ada hanya teks muncul per baris dan satu tirai. Faris menginginkan pengalaman scroll interaktif (rujukannya: transisi blok warna penuh, bagian yang menempel lalu berganti, daftar yang menyala satu per satu, objek yang bereaksi pada kursor). Itu belum ada.
2. **Kontras skala ekstrem.** Judul raksasa, tetapi teks isi dan label sangat kecil (perkiraan 11-13 px) dan abu-abu redup. Di layar 1440 px hampir tak terbaca, dan ruang kosong antar elemen terasa mati, bukan lega.
3. **Potret berupa kotak merah.** Foto asli ditinting jadi satu kotak merah datar, wajah gelap. Terlihat seperti placeholder. Tampilan yang dituju adalah figur menembus bidang merah dengan tepi bersih (menunggu `public/img/faris-cutout.png`).
4. **Merah hanya muncul di hero.** Bagian lain hitam polos sehingga halaman terasa datar dan tidak punya "ritme warna".
5. **Proses dan Tentang hanya daftar teks.** Tidak ada elemen visual, progres, atau interaksi yang membuatnya terasa dirancang.

## 2. Prinsip baru

- **Satu bagian = satu adegan.** Tiap layar punya satu komposisi, satu gerakan khas, dan satu momen warna. Bukan halaman dokumen yang bergulir.
- **Ritme warna:** hitam, lalu blok merah penuh, lalu krem terang, lalu hitam. Merah boleh dipakai besar sebagai latar adegan (aturan "hanya aksen" di brief dilonggarkan), tetapi teks panjang tetap tidak ditaruh merah di atas hitam.
- **Keterbacaan nomor satu:** teks isi minimal **17-18 px** di desktop dan **16 px** di ponsel, kontras >= 7:1 untuk teks isi (warna `--text` atau abu terang `#C9C4BC`, bukan `#9B9B9B`). Label kecil mono minimal 12-13 px dan tidak lebih redup dari `#A8A8A8`.
- **Gerak berpusat pada scroll**, tidak hanya reveal. Tetap tanpa scroll-jacking yang menahan pengguna; semua ada jalan keluar dan `prefers-reduced-motion` menggantinya dengan perpindahan statis.
- **Bukan salinan referensi.** Ambil prinsipnya (blok warna sebagai pembatas bagian, daftar aktif, bagian yang menempel, kursor reaktif), tetapi implementasi, bentuk, dan komposisi buatan sendiri dengan identitas "title card sinematik": bilah letterbox, sapuan cahaya merah, penomoran frame `[01/07]`.

## 3. Motif identitas (dipakai konsisten)

- **Letterbox:** bilah hitam atas-bawah yang menyempit/membesar saat berpindah adegan.
- **Frame counter:** penanda `[01 / 07]` tetap di sudut yang berubah saat bagian aktif berganti.
- **Light sweep:** gradien merah tipis yang menyapu judul saat bagian masuk.
- **Film grain** tipis (sudah ada) dan vinyet.

## 4. Spesifikasi per bagian

### 4.1 Hero (perbaiki)
- Potret dengan **cutout** (bila belum ada, tampilkan placeholder rapi yang jelas sementara, bukan kotak tinting yang tampak final).
- Lapisan: blok merah (ukuran lebih terkendali), nama raksasa, figur di depan huruf. Parallax halus mengikuti kursor (maks beberapa piksel) dan scroll.
- Isi ruang kosong: tagline lebih besar (>= 20 px), lokasi, dan tombol CTA kecil "Lihat karya" / "View work" dengan efek magnetic.
- Cahaya merah mengikuti kursor tetap dipertahankan (subtil).

### 4.2 Transisi hero ke Tentang
- **Blok merah penuh layar** yang naik (atau membuka dari tengah dengan `clip-path`) menutup hero, lalu menyingkap Tentang di atas latar krem `#F5F1EA` atau tetap hitam. Pilih satu dan konsisten. Durasi < 0,8 dtk, di-scrub oleh scroll.

### 4.3 Tentang
- Kalimat utama besar (boleh tetap besar) **dengan paragraf isi >= 18 px**, lebar baris maksimal ~60 karakter.
- Empat fakta (program, IPK, perkiraan lulus, lokasi) sebagai kartu atau baris besar dengan angka beskala besar (mis. `3,56`), bukan tabel kecil.
- Potret kecil atau elemen visual pendukung bila cutout sudah ada; jangan menampilkan foto yang sama dua kali berurutan.

### 4.4 Proses (ubah total)
- **Bagian menempel (pinned) dengan 4 langkah** yang berganti saat discroll: angka besar `01`-`04`, judul, dan satu kalimat (>= 18 px). Langkah aktif terang dan merah di angka; yang lain meredup. Garis progres merah di sisi.
- Tiap langkah punya ilustrasi sederhana (SVG/CSS) yang berubah: mis. kotak berubah jadi kerangka, jadi komponen, jadi halaman. Tanpa gambar berat.
- Setelah langkah keempat, bagian melepas dan lanjut.

### 4.5 Karya (tahap 4; satu proyek per layar)
- Tiap proyek menempel satu layar, latar blok warna berbeda dari palet (merah, maroon, krem, hitam) agar ada ritme warna.
- Tangkapan layar proyek di dalam bingkai perangkat sederhana (CSS), bergeser parallax saat discroll. Nomor `[0X]` besar di samping.
- Teks: peran, 2-3 poin, tautan. Semua fakta dari brief bagian 6.

### 4.6 Pencapaian
- Daftar teks raksasa; **item yang disorot kursor menyala, yang lain meredup**; pratinjau mengikuti kursor (`gsap.quickTo`). Di ponsel: item yang di tengah layar otomatis aktif.

### 4.7 Perjalanan, Toolbox, Kontak
- Perjalanan: timeline vertikal dengan garis merah yang "tergambar" saat discroll.
- Toolbox: daftar dua kolom, baris menyala saat disorot; tanpa logo berlisensi bila tak perlu.
- Kontak: teks raksasa bergaya kartu penutup "FARIS" dengan tombol Download CV (isi merah saat hover) dan tautan. Transisi masuk memakai blok merah juga, supaya awal dan akhir terasa berpasangan.

## 5. Katalog gerak (implementasi sendiri)

| Efek | Alat | Catatan |
|---|---|---|
| Bagian menempel | ScrollTrigger `pin`/`sticky` + `scrub` | satu pin aktif sekali; uji di mobile |
| Transisi blok merah | `clip-path` atau elemen penutup dengan `scrub` | batasi hanya di 3 titik |
| Daftar aktif | state per item + `matchMedia` | kursor di desktop, tengah-layar di sentuh |
| Pratinjau mengikuti kursor | `gsap.quickTo` | nonaktif di sentuh |
| Garis progres/timeline | stroke-dashoffset SVG + `scrub` | |
| Parallax potret | `gsap.to` dengan `scrub` kecil | maks ~8-12 px |
| Letterbox | dua elemen tetap, animasi tinggi | hanya di intro dan saat pindah adegan |

Semua di dalam `gsap.matchMedia()`; `prefers-reduced-motion` mematikan pin, parallax, tirai (diganti fade pendek) dan marquee.

## 6. Batas kualitas dan cara memeriksa

- **Jangan menilai gerak dari satu screenshot.** Untuk setiap bagian, ambil **filmstrip**: screenshot di 5-8 posisi scroll (0%, 20%, 40%, ... 100% dari bagian) di 1440 px dan 360 px, lalu nilai urutannya. Catat apa yang bergerak antar frame.
- Daftar periksa wajib per bagian: (a) teks isi >= 17 px dan terbaca, (b) tidak ada ruang kosong yang tak sengaja, (c) ada satu momen warna atau gerak khas, (d) bekerja di 360 px, (e) reduced-motion beres, (f) konsol bersih.
- Setelah tiap bagian: lapor ke Faris dengan filmstrip + daftar berkas + usul pesan commit. **Jangan menjalankan perintah git.**
- Kerjakan berurutan: 4.1 hero, 4.2 transisi, 4.3 Tentang, 4.4 Proses. Berhenti dan minta Faris menilai sebelum lanjut ke Karya.

## 7. Keputusan yang perlu Faris

- Latar Tentang: krem terang atau tetap hitam? (usulan: krem agar ada ritme warna.)
- Cutout foto: harus disiapkan Faris (remove.bg/Canva/Photoroom) sebagai `public/img/faris-cutout.png`.
