# Kimetsu no Yaiba Fan Page

Mini Project Front End Basic
Mohamad Zul Fikri, D3 Sistem Informasi, UPN Veteran Jakarta

## Tentang project ini

Jadi ini tuh website fan page tentang anime Kimetsu no Yaiba (Demon Slayer) yang dibuat pakai HTML dan CSS, ditambah sedikit JavaScript buat efek interaktif (tanpa framework dan tanpa library). Isinya cerita singkat, fakta, karakter, galeri, rekomendasi, dan lagu soundtrack. Nah, ada juga halaman profil buat memperkenalkan pembuatnya.

Teks di halaman utama pakai bahasa Inggris karena ceritanya diambil dari Wikipedia versi Inggris. Kalau halaman profil, pakai bahasa Indonesia.

## Halaman

- `index.html` adalah halaman utama yang isinya informasi tentang anime.
- `profile.html` adalah halaman profil pembuat: foto, nama dan program studi, deskripsi singkat, skill, kontak, dan tombol kembali ke halaman utama.
- `login.html` adalah halaman login bertema Demon Slayer Corps. Ini cuma tampilan, jadi username dan password nggak dicek dan nggak disimpan. Password wajib minimal 8 karakter.

## Isi halaman utama

Kalau dibuka dari atas, urutannya begini. Pertama ada header dengan menu navigasi, lalu hero yang pakai video sebagai background. Setelah itu ada About (cerita singkat), Anime Facts (daftar fakta dan tabel informasi), dan Characters yang isinya 8 card karakter. Berikutnya ada Gallery, tiga card Recommendations, dan Music yang punya pemutar audio untuk 4 lagu. Barulah di bagian bawah ada form ulasan (cuma tampilan, nggak ngirim data) dan footer.

## Struktur folder

```
MP_MohamadZulfikri/
├── index.html
├── profile.html
├── login.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    ├── images/   gambar karakter, galeri (gallery-1 sampai 4), rekomendasi (rec-1 sampai 3)
    ├── video/    infinity-castle.mp4 (background hero)
    └── audio/    4 lagu untuk bagian Music
```

File halaman ditaruh di luar, CSS di folder `css`, dan semua media di folder `assets`. Jadi kalau mau cari file, tinggal lihat folder sesuai jenisnya.


## Sumber dan hak cipta

- Cerita dan deskripsi karakter diparafrasekan dari Wikipedia (lisensi CC BY-SA).
- Ini fan project nonresmi dan nggak berafiliasi dengan Koyoharu Gotouge, SHUEISHA, Aniplex, maupun Ufotable.
- Gambar, video, dan lagu milik pemegang hak ciptanya masing-masing.

## Pembuat

Mohamad Zul Fikri

## Fitur JavaScript

Semua kodenya ada di `js/script.js` (JavaScript biasa, tanpa library). Kalau JavaScript dimatikan, website tetap tampil dan bisa dipakai seperti biasa.

- Intro sinematik di halaman utama (sekali per sesi, bisa di-skip dengan klik atau tombol Esc). Urutannya: bar letterbox ala film dan bara api, kanji dan judul muncul huruf demi huruf, tebasan pedang membelah layar, lalu gerbang terbelah dan memperlihatkan halaman utama.
- Transisi antar halaman: waktu pindah ke halaman Login, Profil, atau Home, tirai menutup layar dulu (dengan nama halaman tujuan di tengah), lalu terbuka lagi di halaman baru. Isi halaman login dan profil juga muncul satu per satu.
- Progress bar scroll, header yang menyusut, menu yang menyala sesuai bagian yang lagi dilihat, dan tombol kembali ke atas.
- Elemen muncul pelan-pelan saat di-scroll.
- Tagline hero yang mengetik sendiri dan partikel bara api di hero.
- Pilihan warna pernapasan (Api, Air, Petir, Bunga) di pojok kiri bawah. Pilihannya diingat browser.
- Card karakter dan rekomendasi miring 3D mengikuti kursor.
- Lightbox galeri: klik gambar untuk memperbesar, tombol panah dan Esc bisa dipakai.
- Pemutar musik: hanya satu lagu yang jalan, ada equalizer di lagu yang diputar.
- Efek tebasan pedang saat halaman diklik.
- Validasi form ulasan dan form login. Di form login, username wajib diisi dan password minimal 8 karakter (pesan error muncul di bawah kolomnya). Dua-duanya tetap cuma tampilan, tidak ada data yang dikirim atau disimpan.

## Perubahan dari Mini Project (Final Project)

- Tampilan sudah **responsif** pakai media query (tablet 992px, HP 768px dan 480px). Grid dan Flexbox menyesuaikan jumlah kolom, dan menu jadi hamburger di layar kecil.
- Ditambah **external JavaScript** (`js/script.js`) dengan banyak fitur interaktif (lihat daftar di atas), semuanya memakai function, DOM, dan event.
- Ditambah README ini dan project diunggah ke **GitHub**.
- Intro sinematik dibuat lebih panjang dan lebih keren, ditambah **transisi antar halaman** dan **animasi masuk** di halaman login dan profil.
- Form login sekarang mengecek **password minimal 8 karakter**.
- Komentar di `login.html` dan `profile.html` ditulis dengan gaya yang sama seperti di `index.html`.

## Catatan: transisi halaman

Transisi memakai tiga bagian yang bekerja bareng. Pertama, `js/script.js` (bagian 12) memasang tirai dan mencegat klik di link ke halaman lain. Kedua, `css/style.css` mengatur gerakan tirainya. Ketiga, skrip kecil di `<head>` tiap halaman menghitamkan layar lebih awal supaya halaman tujuan nggak sempat berkedip putih. Kalau JavaScript dimatikan, link tetap pindah halaman seperti biasa tanpa animasi.
