/* =========================================================
   script.js - efek interaktif buat fan page Kimetsu no Yaiba
   Cuma JavaScript biasa (vanilla), nggak pakai library atau framework.
   File ini dipakai di semua halaman, jadi tiap fitur ngecek dulu
   elemennya ada atau nggak sebelum jalan.

   Daftar fitur:
    1. Intro sinematik: letterbox, bara api, judul muncul huruf demi huruf,
       tebasan pedang, lalu gerbang terbelah (sekali per sesi, cuma di halaman utama)
    2. Progress bar scroll, header menyusut, menu aktif, tombol ke atas
    3. Elemen muncul pelan-pelan pas di-scroll
    4. Hero: tagline ngetik sendiri dan partikel bara api
    5. Pilihan warna "pernapasan" (Api, Air, Petir, Bunga)
    6. Card miring 3D pas kursor digerakin
    7. Galeri: klik gambar buat buka lightbox
    8. Musik: satu lagu aja yang jalan, plus equalizer
    9. Efek tebasan pedang pas halaman diklik
   10. Validasi form ulasan dan form login (password minimal 8 karakter,
       tetap cuma tampilan)
   11. Menu hamburger buat layar kecil (HP)
   12. Transisi antar halaman (tirai menutup lalu membuka) dan animasi masuk
       isi halaman login dan profil
   ========================================================= */


/* ---------- 0. Bahan dasar yang dipakai banyak fitur ---------- */

// Kalau pengguna matiin animasi di perangkatnya, efek yang gerak-gerak kita lewati
const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Teks antarmuka ikut bahasa halaman: halaman profil pakai id, sisanya en
const bahasa = document.documentElement.lang === 'id' ? 'id' : 'en';
const TEKS = {
  en: {
    menu: 'Menu',
    napas: 'Breathing',
    namaNapas: ['Flame', 'Water', 'Thunder', 'Flower'],
    judulNapas: 'Breathing style: ',
    naik: 'Back to top',
    tutup: 'Close',
    sebelumnya: 'Previous',
    berikutnya: 'Next',
    audioHilang: 'Audio file not found in assets/audio.',
    errNama: 'Please enter your name (at least 2 characters).',
    errEmail: 'Please enter a valid email address.',
    errUlasan: 'Your review should be at least 10 characters.',
    sukses: function (nama) {
      return 'Thank you, ' + nama + '! This form is display only, so your review was not sent or saved.';
    },
    errUser: 'Please enter your username.',
    errSandi: 'Please enter your password.',
    errSandiPendek: 'Password must be at least 8 characters.',
    lewati: 'Click anywhere to skip',
    subIntro: 'Demon Slayer: The Blade of Demon Destruction',
    loginBuka: 'The gate opens... (display only: nothing is checked or saved)',
    loginTombol: 'Opening the gate...'
  },
  id: {
    menu: 'Menu',
    napas: 'Napas',
    namaNapas: ['Api', 'Air', 'Petir', 'Bunga'],
    judulNapas: 'Pernapasan ',
    naik: 'Kembali ke atas',
    tutup: 'Tutup',
    sebelumnya: 'Sebelumnya',
    berikutnya: 'Berikutnya',
    audioHilang: 'File audio tidak ditemukan di assets/audio.',
    errNama: 'Isi namamu dulu ya (minimal 2 huruf).',
    errEmail: 'Masukkan alamat email yang valid.',
    errUlasan: 'Ulasan minimal 10 karakter.',
    sukses: function (nama) {
      return 'Terima kasih, ' + nama + '! Form ini cuma tampilan, jadi ulasanmu tidak dikirim dan tidak disimpan.';
    },
    errUser: 'Isi username dulu ya.',
    errSandi: 'Isi password dulu ya.',
    errSandiPendek: 'Password minimal 8 karakter.',
    lewati: 'Klik di mana saja untuk lewati',
    subIntro: 'Demon Slayer: Pedang Pembasmi Iblis',
    loginBuka: 'Gerbang terbuka... (cuma tampilan: tidak ada yang dicek atau disimpan)',
    loginTombol: 'Membuka gerbang...'
  }
};
const t = TEKS[bahasa];

// Aturan password di form login: minimal 8 karakter
const MIN_SANDI = 8;

// Bikin elemen baru dengan class dan isi teks (aman, pakai textContent)
function buat(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks) el.textContent = teks;
  return el;
}

// localStorage dan sessionStorage dibungkus try-catch biar nggak error kalau diblokir browser
function bacaStorage(jenis, kunci) {
  try { return window[jenis].getItem(kunci); } catch (e) { return null; }
}
function tulisStorage(jenis, kunci, nilai) {
  try { window[jenis].setItem(kunci, nilai); } catch (e) { /* abaikan */ }
}
function hapusStorage(jenis, kunci) {
  try { window[jenis].removeItem(kunci); } catch (e) { /* abaikan */ }
}

// Ubah kode warna "#d3202f" jadi angka merah, hijau, biru buat dipakai di canvas
function hexKeRgb(hex) {
  const angka = parseInt(hex.slice(1), 16);
  return { r: (angka >> 16) & 255, g: (angka >> 8) & 255, b: angka & 255 };
}

// Pilihan warna pernapasan. warna = pengganti merah di seluruh website
const NAPAS = [
  { warna: '#d3202f', teksTombol: '#ffffff' },
  { warna: '#3d7be0', teksTombol: '#ffffff' },
  { warna: '#f2c230', teksTombol: '#111111' },
  { warna: '#f06a8a', teksTombol: '#111111' }
];
let warnaAktif = hexKeRgb(NAPAS[0].warna);   // dipakai partikel


/* ---------- 1. Intro sinematik ---------- */

/* Urutan intro (dalam detik), semua ditata lewat animasi CSS:
    0.0  bar letterbox hitam turun dari atas dan naik dari bawah, bara api mulai naik
    0.3  tulisan kanji pelan-pelan muncul di belakang judul
    0.9  judul KIMETSU NO YAIBA muncul huruf demi huruf
    2.1  tebasan pedang membelah layar, judul berkilat dan layar bergetar
    2.5  subjudul muncul
    3.9  kilatan cahaya lalu gerbang terbelah ke kiri dan kanan, hero kelihatan */
const LAMA_INTRO = 3900;   // milidetik sebelum intro menutup sendiri

// Bara api di layar intro. Mengembalikan objek status: kecepatan bisa dinaikkan,
// dan hidup diisi false kalau animasinya harus berhenti
function bangunBaraIntro(kanvas) {
  const pena = kanvas.getContext('2d');
  const status = { kecepatan: 1, hidup: true };
  const titik = [];
  let lebar = 0;
  let tinggi = 0;

  function ukur() {
    lebar = kanvas.width = window.innerWidth;
    tinggi = kanvas.height = window.innerHeight;
  }

  function buatTitik(acak) {
    return {
      x: Math.random() * lebar,
      y: acak ? Math.random() * tinggi : tinggi + 10,
      radius: 1 + Math.random() * 2.6,
      naik: 0.6 + Math.random() * 1.6,
      goyang: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.7,
      turquoise: Math.random() < 0.25
    };
  }

  function gambar() {
    if (!status.hidup) return;
    pena.clearRect(0, 0, lebar, tinggi);
    titik.forEach(function (p, i) {
      p.y -= p.naik * status.kecepatan;
      p.goyang += 0.03;
      p.x += Math.sin(p.goyang) * 0.7;
      if (p.y < -10) titik[i] = buatTitik(false);
      const w = p.turquoise ? { r: 47, g: 208, b: 192 } : warnaAktif;
      pena.beginPath();
      pena.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      pena.fillStyle = 'rgba(' + w.r + ',' + w.g + ',' + w.b + ',' + p.alpha + ')';
      pena.shadowBlur = 10;
      pena.shadowColor = 'rgb(' + w.r + ',' + w.g + ',' + w.b + ')';
      pena.fill();
    });
    requestAnimationFrame(gambar);
  }

  ukur();
  for (let i = 0; i < 90; i++) titik.push(buatTitik(true));
  gambar();
  return status;
}

// setelahIntro = function yang dijalankan begitu intro mulai menutup (dipakai buat memulai tagline ngetik)
// Mengembalikan true kalau intro ditampilkan, false kalau dilewati
function tampilkanIntro(setelahIntro) {
  // Cuma di halaman utama (ada #hero), cuma sekali per sesi, dan nggak buat yang kurangi gerak
  if (!document.getElementById('hero') || kurangiGerak) return false;
  if (bacaStorage('sessionStorage', 'introSudah')) return false;
  tulisStorage('sessionStorage', 'introSudah', 'ya');

  const pembuka = buat('div');
  pembuka.id = 'pembuka';
  pembuka.setAttribute('aria-hidden', 'true');   // intro cuma hiasan, pembaca layar nggak perlu membacanya

  // Lapisan paling bawah: dua pintu hitam yang menutup layar, nanti terbelah kayak gerbang Infinity Castle
  pembuka.appendChild(buat('div', 'pembuka-pintu pembuka-kiri'));
  pembuka.appendChild(buat('div', 'pembuka-pintu pembuka-kanan'));

  // Bara api, bar letterbox ala film, lalu isi utama (cahaya merah, kanji, judul, garis, subjudul)
  const kanvas = buat('canvas', 'pembuka-kanvas');
  pembuka.appendChild(kanvas);
  pembuka.appendChild(buat('div', 'pembuka-bar pembuka-bar-atas'));
  pembuka.appendChild(buat('div', 'pembuka-bar pembuka-bar-bawah'));

  const isi = buat('div', 'pembuka-isi');
  isi.appendChild(buat('div', 'pembuka-cahaya'));
  isi.appendChild(buat('p', 'pembuka-kanji', '鬼滅の刃'));   // tulisan Jepang "Kimetsu no Yaiba"

  // Judul dipecah per huruf biar bisa muncul satu-satu. --i = urutan huruf (dipakai buat delay di CSS)
  const judul = buat('p', 'pembuka-judul');
  'KIMETSU NO YAIBA'.split('').forEach(function (huruf, i) {
    const h = buat('span', 'huruf', huruf === ' ' ? '\u00a0' : huruf);
    h.style.setProperty('--i', i);
    judul.appendChild(h);
  });
  isi.appendChild(judul);
  isi.appendChild(buat('span', 'pembuka-garis'));
  isi.appendChild(buat('p', 'pembuka-sub', t.subIntro));
  pembuka.appendChild(isi);

  // Tebasan pedang yang membelah layar, kilatan putih pas intro menutup, dan petunjuk buat skip
  pembuka.appendChild(buat('span', 'pembuka-tebas'));
  pembuka.appendChild(buat('div', 'pembuka-kilat'));
  pembuka.appendChild(buat('p', 'pembuka-lewati', t.lewati));

  document.body.appendChild(pembuka);
  document.body.style.overflow = 'hidden';   // halaman di belakang nggak bisa di-scroll selama intro
  const bara = bangunBaraIntro(kanvas);

  let selesai = false;
  const timer = setTimeout(tutup, LAMA_INTRO);

  function tutup() {
    if (selesai) return;   // biar nggak jalan dua kali (misalnya klik skip pas timer habis)
    selesai = true;
    clearTimeout(timer);
    pembuka.classList.add('hilang');   // CSS yang mengatur kilatan dan gerbang terbelah
    bara.kecepatan = 6;                // bara api melesat naik pas gerbang terbuka
    if (setelahIntro) setTimeout(setelahIntro, 300);
    setTimeout(function () {
      bara.hidup = false;
      pembuka.remove();
      document.body.style.overflow = '';
    }, 1700);
  }

  pembuka.addEventListener('click', tutup);   // boleh di-skip dengan klik
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') tutup();          // atau tekan Esc
  });
  return true;
}


/* ---------- 2. Scroll: progress bar, header, menu aktif, tombol ke atas ---------- */

function pasangScroll() {
  const bar = buat('div');
  bar.id = 'progres';
  document.body.appendChild(bar);

  const tombolNaik = buat('button', 'tombol-naik', '\u2191');
  tombolNaik.type = 'button';
  tombolNaik.setAttribute('aria-label', t.naik);
  document.body.appendChild(tombolNaik);
  tombolNaik.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const header = document.querySelector('header');
  let menunggu = false;

  function perbarui() {
    const atas = window.scrollY;
    const tinggiMaks = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (tinggiMaks > 0 ? (atas / tinggiMaks) * 100 : 0) + '%';
    if (header) header.classList.toggle('menyusut', atas > 40);
    tombolNaik.classList.toggle('tampil', atas > 600);
    menunggu = false;
  }

  // requestAnimationFrame biar perhitungannya nggak berat saat scroll cepat
  window.addEventListener('scroll', function () {
    if (!menunggu) {
      menunggu = true;
      requestAnimationFrame(perbarui);
    }
  });
  perbarui();

  // Menu aktif: link navigasi yang section-nya lagi ada di tengah layar diberi class aktif
  const link = document.querySelectorAll('nav a[href^="#"]');
  if (!link.length || !('IntersectionObserver' in window)) return;
  const pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
      if (item.isIntersecting) {
        link.forEach(function (a) {
          a.classList.toggle('aktif', a.getAttribute('href') === '#' + item.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  link.forEach(function (a) {
    const bagian = document.querySelector(a.getAttribute('href'));
    if (bagian) pengamat.observe(bagian);
  });
}


/* ---------- 3. Muncul pelan-pelan pas di-scroll ---------- */

function pasangMuncul() {
  if (kurangiGerak || !('IntersectionObserver' in window)) return;

  const sasaran = document.querySelectorAll(
    'section h2, #about article, .dua-kolom > *, .kartu, .galeri figure, .trailer, ' +
    '.rekom, .catatan, .lagu, #review form, .profil > *'
  );

  const pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
      if (!item.isIntersecting) return;
      const el = item.target;
      el.classList.add('muncul');
      pengamat.unobserve(el);
      // Setelah animasi selesai, class dilepas biar efek hover bawaan CSS nggak keganggu
      setTimeout(function () {
        el.classList.remove('reveal', 'muncul');
        el.style.transitionDelay = '';
      }, 1200);
    });
  }, { threshold: 0.15 });

  sasaran.forEach(function (el) {
    // Yang sudah kelihatan pas halaman dibuka nggak perlu disembunyikan dulu
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal');
    // Delay bertingkat: elemen sebaris muncul satu-satu
    const urutan = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = (urutan % 4) * 120 + 'ms';
    pengamat.observe(el);
  });
}


/* ---------- 4. Hero: tagline ngetik dan partikel bara api ---------- */

function ketikTagline(jeda) {
  const el = document.querySelector('#hero .tagline');
  if (!el || kurangiGerak) return;
  const teks = el.textContent.trim();
  el.style.minHeight = el.offsetHeight + 'px';   // jaga tinggi biar layout nggak loncat
  el.textContent = '';
  el.classList.add('mengetik');
  let i = 0;

  function ketik() {
    i++;
    el.textContent = teks.slice(0, i);
    if (i < teks.length) {
      setTimeout(ketik, 45);
    } else {
      setTimeout(function () { el.classList.remove('mengetik'); }, 1800);
    }
  }
  setTimeout(ketik, jeda);
}

function pasangPartikel() {
  const hero = document.getElementById('hero');
  if (!hero || kurangiGerak) return;

  const kanvas = buat('canvas', 'partikel');
  hero.insertBefore(kanvas, hero.querySelector('.container'));
  const pena = kanvas.getContext('2d');
  let lebar = 0;
  let tinggi = 0;
  let titik = [];
  let berjalan = false;     // lagi kelihatan atau nggak
  let loopHidup = false;    // biar nggak ada dua loop animasi sekaligus

  function ukur() {
    lebar = kanvas.width = hero.clientWidth;
    tinggi = kanvas.height = hero.clientHeight;
  }

  function buatTitik(acak) {
    return {
      x: Math.random() * lebar,
      y: acak ? Math.random() * tinggi : tinggi + 10,
      radius: 1 + Math.random() * 2.2,
      naik: 0.4 + Math.random() * 1,
      goyang: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.6,
      turquoise: Math.random() < 0.25   // sebagian kecil warna turquoise
    };
  }

  function gambar() {
    if (!berjalan) { loopHidup = false; return; }
    pena.clearRect(0, 0, lebar, tinggi);
    titik.forEach(function (p, i) {
      p.y -= p.naik;
      p.goyang += 0.02;
      p.x += Math.sin(p.goyang) * 0.6;
      if (p.y < -10) titik[i] = buatTitik(false);
      const w = p.turquoise ? { r: 47, g: 208, b: 192 } : warnaAktif;
      pena.beginPath();
      pena.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      pena.fillStyle = 'rgba(' + w.r + ',' + w.g + ',' + w.b + ',' + p.alpha + ')';
      pena.shadowBlur = 8;
      pena.shadowColor = 'rgb(' + w.r + ',' + w.g + ',' + w.b + ')';
      pena.fill();
    });
    requestAnimationFrame(gambar);
  }

  function mulai() {
    berjalan = true;
    if (!loopHidup) { loopHidup = true; gambar(); }
  }

  ukur();
  for (let i = 0; i < 55; i++) titik.push(buatTitik(true));
  window.addEventListener('resize', ukur);

  // Animasi dan video hero dihentikan saat hero nggak kelihatan biar hemat tenaga
  const video = hero.querySelector('video');
  if (!('IntersectionObserver' in window)) { mulai(); return; }
  new IntersectionObserver(function (daftar) {
    const kelihatan = daftar[0].isIntersecting;
    if (kelihatan) mulai(); else berjalan = false;
    if (video) { if (kelihatan) video.play().catch(function () {}); else video.pause(); }
  }).observe(hero);
}


/* ---------- 5. Pilihan warna pernapasan ---------- */

function pasangNapas() {
  const kotak = buat('div', 'napas');
  kotak.appendChild(buat('span', 'napas-label', t.napas));
  const tombol = [];

  function pilih(i) {
    const n = NAPAS[i];
    // Warna tema disimpan di variabel CSS --merah, jadi semua yang merah ikut berubah
    document.documentElement.style.setProperty('--merah', n.warna);
    document.documentElement.style.setProperty('--teks-tombol', n.teksTombol);
    warnaAktif = hexKeRgb(n.warna);
    tombol.forEach(function (b, j) { b.classList.toggle('aktif', j === i); });
    tulisStorage('localStorage', 'napas', String(i));
  }

  NAPAS.forEach(function (n, i) {
    const b = buat('button');
    b.type = 'button';
    b.style.backgroundColor = n.warna;
    b.title = t.judulNapas + t.namaNapas[i];
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', function () { pilih(i); });
    tombol.push(b);
    kotak.appendChild(b);
  });
  document.body.appendChild(kotak);

  // Pakai pilihan terakhir yang disimpan, kalau belum ada pakai Api
  const tersimpan = parseInt(bacaStorage('localStorage', 'napas'), 10);
  pilih(tersimpan >= 0 && tersimpan < NAPAS.length ? tersimpan : 0);
}


/* ---------- 6. Card miring 3D ---------- */

function pasangMiring() {
  if (kurangiGerak) return;
  document.querySelectorAll('.kartu, .rekom').forEach(function (kartu) {
    kartu.addEventListener('mousemove', function (e) {
      const k = kartu.getBoundingClientRect();
      const x = (e.clientX - k.left) / k.width - 0.5;    // -0.5 sampai 0.5
      const y = (e.clientY - k.top) / k.height - 0.5;
      kartu.classList.add('miring');
      kartu.style.transform =
        'perspective(800px) rotateY(' + x * 12 + 'deg) rotateX(' + (-y * 12) + 'deg) translateY(-10px)';
    });
    kartu.addEventListener('mouseleave', function () {
      kartu.classList.remove('miring');
      kartu.style.transform = '';
    });
  });
}


/* ---------- 7. Lightbox galeri ---------- */

function pasangLightbox() {
  const item = Array.prototype.slice.call(document.querySelectorAll('.galeri figure'));
  if (!item.length) return;

  const kotak = buat('div', 'lightbox');
  const tutup = buat('button', 'lb-tutup', '\u00d7');
  const kiri = buat('button', 'lb-nav lb-kiri', '\u2039');
  const kanan = buat('button', 'lb-nav lb-kanan', '\u203a');
  const gambar = buat('img');
  const keterangan = buat('p', 'lb-keterangan');
  [tutup, kiri, kanan].forEach(function (b) { b.type = 'button'; });
  tutup.setAttribute('aria-label', t.tutup);
  kiri.setAttribute('aria-label', t.sebelumnya);
  kanan.setAttribute('aria-label', t.berikutnya);
  [tutup, kiri, gambar, keterangan, kanan].forEach(function (el) { kotak.appendChild(el); });
  document.body.appendChild(kotak);

  let urutan = 0;

  function tampil(i) {
    urutan = (i + item.length) % item.length;   // muter: dari terakhir balik ke pertama
    const img = item[urutan].querySelector('img');
    const cap = item[urutan].querySelector('figcaption');
    gambar.src = img.src;
    gambar.alt = img.alt;
    keterangan.textContent = cap ? cap.textContent : '';
  }
  function buka(i) {
    tampil(i);
    kotak.classList.add('buka');
    document.body.style.overflow = 'hidden';   // halaman di belakang nggak ikut ke-scroll
  }
  function tutupKotak() {
    kotak.classList.remove('buka');
    document.body.style.overflow = '';
  }

  item.forEach(function (fig, i) {
    fig.addEventListener('click', function () { buka(i); });
  });
  tutup.addEventListener('click', tutupKotak);
  kiri.addEventListener('click', function () { tampil(urutan - 1); });
  kanan.addEventListener('click', function () { tampil(urutan + 1); });
  // Klik area gelap di luar gambar juga menutup
  kotak.addEventListener('click', function (e) { if (e.target === kotak) tutupKotak(); });
  document.addEventListener('keydown', function (e) {
    if (!kotak.classList.contains('buka')) return;
    if (e.key === 'Escape') tutupKotak();
    if (e.key === 'ArrowLeft') tampil(urutan - 1);
    if (e.key === 'ArrowRight') tampil(urutan + 1);
  });
}


/* ---------- 8. Musik: satu lagu aja yang jalan + equalizer ---------- */

function pasangMusik() {
  const daftar = document.querySelectorAll('.lagu');
  if (!daftar.length) return;

  daftar.forEach(function (kartu) {
    const audio = kartu.querySelector('audio');
    if (!audio) return;

    // Equalizer 4 batang, baru kelihatan pas lagu dimainkan (diatur CSS)
    const eq = buat('div', 'equalizer');
    for (let i = 0; i < 4; i++) eq.appendChild(buat('span'));
    kartu.appendChild(eq);

    audio.addEventListener('play', function () {
      // Pause lagu lain
      document.querySelectorAll('.lagu audio').forEach(function (lain) {
        if (lain !== audio) lain.pause();
      });
      kartu.classList.add('memutar');
    });
    audio.addEventListener('pause', function () { kartu.classList.remove('memutar'); });
    audio.addEventListener('ended', function () { kartu.classList.remove('memutar'); });

    // Kalau file mp3 nggak ketemu, kasih tahu daripada diam aja
    const sumber = audio.querySelector('source');
    if (sumber) {
      sumber.addEventListener('error', function () {
        if (!kartu.querySelector('.audio-hilang')) {
          kartu.appendChild(buat('p', 'audio-hilang', t.audioHilang));
        }
      });
    }
  });
}


/* ---------- 9. Tebasan pedang pas klik ---------- */

function pasangTebasan() {
  if (kurangiGerak) return;
  document.addEventListener('click', function (e) {
    // Jangan ganggu elemen yang memang buat diklik
    if (e.target.closest('a, button, input, select, textarea, label, audio, video, .lightbox')) return;

    const garis = buat('span', 'tebasan');
    const arah = Math.random() < 0.5 ? -1 : 1;
    garis.style.left = e.clientX - 80 + 'px';
    garis.style.top = e.clientY + 'px';
    garis.style.setProperty('--sudut', arah * (25 + Math.random() * 25) + 'deg');
    document.body.appendChild(garis);
    setTimeout(function () { garis.remove(); }, 600);

    // Percikan kecil di titik klik
    for (let i = 0; i < 6; i++) {
      const percik = buat('span', 'percik');
      percik.style.left = e.clientX + 'px';
      percik.style.top = e.clientY + 'px';
      percik.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
      percik.style.setProperty('--dy', (Math.random() * 90 - 45) + 'px');
      document.body.appendChild(percik);
      setTimeout(function () { percik.remove(); }, 700);
    }
  });
}


/* ---------- 10. Validasi form (tetap cuma tampilan, nggak ada data yang dikirim) ---------- */

function tampilError(input, pesan) {
  bersihkanError(input);
  input.classList.add('salah');
  const kecil = buat('small', 'pesan-error', pesan);
  input.insertAdjacentElement('afterend', kecil);
}

function bersihkanError(input) {
  input.classList.remove('salah');
  const berikut = input.nextElementSibling;
  if (berikut && berikut.classList.contains('pesan-error')) berikut.remove();
}

function pasangFormUlasan() {
  const form = document.querySelector('#review form');
  if (!form) return;
  form.noValidate = true;   // pesan error kita sendiri yang dipakai, bukan bawaan browser

  const nama = form.querySelector('#nama');
  const email = form.querySelector('#email');
  const ulasan = form.querySelector('#ulasan');
  ulasan.maxLength = 300;

  const hitung = buat('p', 'hitung', '0 / 300');
  ulasan.insertAdjacentElement('afterend', hitung);
  ulasan.addEventListener('input', function () {
    hitung.textContent = ulasan.value.length + ' / 300';
  });
  [nama, email, ulasan].forEach(function (el) {
    el.addEventListener('input', function () { bersihkanError(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let aman = true;
    if (nama.value.trim().length < 2) { tampilError(nama, t.errNama); aman = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { tampilError(email, t.errEmail); aman = false; }
    if (ulasan.value.trim().length < 10) { tampilError(ulasan, t.errUlasan); aman = false; }
    if (!aman) {
      form.querySelector('.salah').focus();
      return;
    }

    const lama = form.parentElement.querySelector('.pesan-sukses');
    if (lama) lama.remove();
    form.insertAdjacentElement('afterend', buat('p', 'pesan-sukses', t.sukses(nama.value.trim())));
    form.reset();
    hitung.textContent = '0 / 300';
  });
}

function pasangFormLogin() {
  const panel = document.querySelector('.panel-login');
  const form = panel ? panel.querySelector('form') : null;
  if (!form) return;
  form.noValidate = true;   // pesan error kita sendiri yang dipakai, bukan bawaan browser

  const user = form.querySelector('#username');
  const sandi = form.querySelector('#password');
  const tombol = form.querySelector('button');
  const pesan = buat('p', 'pesan-form');
  pesan.setAttribute('role', 'status');
  form.appendChild(pesan);

  // Error di kolom hilang begitu pengunjung mulai mengetik lagi
  [user, sandi].forEach(function (el) {
    el.addEventListener('input', function () {
      bersihkanError(el);
      pesan.textContent = '';
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    pesan.textContent = '';
    let aman = true;

    if (user.value.trim() === '') {
      tampilError(user, t.errUser);
      aman = false;
    }
    // Password nggak di-trim karena spasi juga boleh jadi bagian password
    if (sandi.value === '') {
      tampilError(sandi, t.errSandi);
      aman = false;
    } else if (sandi.value.length < MIN_SANDI) {
      tampilError(sandi, t.errSandiPendek);   // kurang dari 8 karakter
      aman = false;
    }

    if (!aman) {
      panel.classList.remove('getar');
      void panel.offsetWidth;            // trik kecil supaya animasi getar bisa diulang
      panel.classList.add('getar');
      form.querySelector('.salah').focus();
      return;
    }

    // Ini gimmick: nggak ada yang dicek dan nggak ada yang disimpan, langsung pindah ke halaman utama
    pesan.textContent = t.loginBuka;
    panel.classList.add('terbuka');
    tombol.disabled = true;
    tombol.textContent = t.loginTombol;
    setTimeout(function () { pindahHalaman('index.html'); }, 700);
  });
}


/* ---------- 11. Menu hamburger buat layar kecil ---------- */

function pasangMenuMobile() {
  const isi = document.querySelector('.header-isi');
  const daftar = document.querySelector('header nav ul');
  if (!isi || !daftar) return;

  // Tombolnya dibuat lewat JavaScript dan cuma kelihatan di layar kecil (diatur media query di CSS)
  const tombol = buat('button', 'menu-toggle', '\u2630');
  tombol.type = 'button';
  tombol.setAttribute('aria-label', t.menu);
  tombol.setAttribute('aria-expanded', 'false');
  isi.appendChild(tombol);

  function atur(buka) {
    daftar.classList.toggle('buka', buka);
    tombol.textContent = buka ? '\u2715' : '\u2630';
    tombol.setAttribute('aria-expanded', String(buka));
  }

  tombol.addEventListener('click', function () {
    atur(!daftar.classList.contains('buka'));
  });
  // Menu menutup sendiri setelah salah satu link diklik
  daftar.addEventListener('click', function (e) {
    if (e.target.closest('a')) atur(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') atur(false);
  });
  // Kalau layar dilebarkan lagi, menu dikembalikan ke posisi normal
  window.addEventListener('resize', function () {
    if (window.innerWidth > 768) atur(false);
  });
}


/* ---------- 12. Transisi antar halaman ---------- */

// Nama yang tampil di tengah tirai sesuai halaman tujuan
const NAMA_HALAMAN = { index: 'HOME', profile: 'PROFIL', login: 'LOGIN' };

let tirai = null;           // elemen #transisi (6 lembar tirai + tulisan tujuan)
let sedangPindah = false;   // biar klik berkali-kali nggak memicu transisi berulang

// Ambil nama berkas dari alamat, misalnya ".../login.html" jadi "LOGIN"
function namaTujuan(alamat) {
  const berkas = alamat.split('?')[0].split('#')[0].split('/').pop().replace('.html', '');
  return NAMA_HALAMAN[berkas] || berkas.toUpperCase() || 'HOME';
}

// Pindah halaman dengan animasi: tirai menutup dulu, baru alamat baru dibuka.
// Halaman tujuan membaca catatan di sessionStorage lalu membuka tirainya (lihat pasangTransisi)
function pindahHalaman(alamat) {
  if (sedangPindah) return;
  if (kurangiGerak || !tirai) {
    window.location.href = alamat;
    return;
  }
  sedangPindah = true;
  const nama = namaTujuan(alamat);
  tulisStorage('sessionStorage', 'transisiMasuk', nama);
  tirai.querySelector('.transisi-label').textContent = nama;
  tirai.className = 'menutup';
  setTimeout(function () { window.location.href = alamat; }, 850);
}

// Mengembalikan true kalau halaman ini dibuka lewat transisi (datang dari klik link)
function pasangTransisi() {
  const nama = bacaStorage('sessionStorage', 'transisiMasuk');
  hapusStorage('sessionStorage', 'transisiMasuk');

  // Layar hitam sementara dari skrip kecil di <head> dilepas, sekarang tirai asli yang pegang kendali
  const lepasLayarSementara = function () {
    document.documentElement.classList.remove('transisi-masuk');
  };
  if (kurangiGerak) { lepasLayarSementara(); return false; }

  tirai = buat('div');
  tirai.id = 'transisi';
  tirai.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 6; i++) {
    const lembar = buat('span', 'tirai');
    lembar.style.setProperty('--i', i);   // urutan lembar, dipakai buat delay bertingkat di CSS
    tirai.appendChild(lembar);
  }
  const label = buat('p', 'transisi-label');
  tirai.appendChild(label);
  document.body.appendChild(tirai);

  // Datang dari transisi: tirai langsung menutup layar (biar nggak ada kedipan), lalu terbuka pelan
  if (nama) {
    label.textContent = nama;
    tirai.className = 'tertutup';
    lepasLayarSementara();
    setTimeout(function () { tirai.className = 'membuka'; }, 350);
    setTimeout(function () { tirai.className = ''; }, 1300);
  }

  // Semua link ke halaman lain di website ini diberi transisi
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;      // buka di tab baru: biarkan
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.protocol !== location.protocol || a.host !== location.host) return;   // link luar: biarkan
    if (a.pathname === location.pathname) return;                      // halaman yang sama: biarkan
    e.preventDefault();
    pindahHalaman(a.href);
  });

  // Tombol Back di browser bisa memunculkan halaman lama dari cache. Tirai harus dibersihkan lagi
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      sedangPindah = false;
      tirai.className = '';
    }
  });

  return Boolean(nama);
}

// Isi halaman login dan profil muncul bertahap. tunda = detik menunggu tirai selesai terbuka
function pasangMasukHalaman(tunda) {
  if (kurangiGerak) return;
  const daftar = document.querySelectorAll('.panel-login > *, .foto-profil img, .profil article > *');
  daftar.forEach(function (el, i) {
    el.classList.add('animasi-masuk');
    el.style.setProperty('--tunda', (tunda + i * 0.08) + 's');
  });
}


/* ---------- Jalankan semuanya ---------- */

const datangDariTransisi = pasangTransisi();
pasangMasukHalaman(datangDariTransisi ? 0.7 : 0.1);
pasangNapas();   // dijalankan sebelum intro biar bara api intro ikut warna pernapasan yang dipilih
// Tagline hero baru mulai ngetik setelah intro menutup. Kalau nggak ada intro, langsung ngetik
const adaIntro = tampilkanIntro(function () { ketikTagline(400); });
pasangScroll();
pasangMuncul();
pasangPartikel();
if (!adaIntro) ketikTagline(300);
pasangMiring();
pasangLightbox();
pasangMusik();
pasangTebasan();
pasangFormUlasan();
pasangFormLogin();
pasangMenuMobile();
