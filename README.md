<div align="center">

<img src="public/logo.png" height="90" alt="Rakitopia">

# 🎮 Rakitopia Scratch

**Rakit game 3D tanpa koding — seret & lepas blok seperti Scratch, lalu main di arena Three.js!**

![Laravel](https://img.shields.io/badge/Laravel-13-ff2d20?logo=laravel&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r149_lokal-000?logo=threedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/DB-SQLite-0f80cc?logo=sqlite&logoColor=white)
![i18n](https://img.shields.io/badge/Bahasa-ID%20%7C%20EN-4c6fff)
![Tema](https://img.shields.io/badge/Tema-Siang%20%7C%20Malam-9b5cff)

</div>

---

## ✨ Fitur

| | Fitur | Keterangan |
|---|---|---|
| 🧱 | **17 blok drag & drop** | Pesan · Karakter · Arena · Lantai · **Layar menang** · Suara · Skor+ · Nyawa− · Atur nyawa · Target skor · Munculkan · Kecepatan · Tunggu · Efek · Tombol · **Senjata** · **Bidik** |
| 🪟 | **Pop-up pilihan** | Semua dropdown jadi pop-up di tengah layar dengan ikon khusus, deskripsi, tombol ✕ merah; klik di luar atau `Esc` menutup (tanpa tombol batal) |
| 🎯 | **4 area peristiwa** | Game dimulai · Kontrol tombol · Ambil koin/permata · Kena musuh |
| 🤖 | **4 karakter 3D berekspresi** | Robot, Slime, Roket, UFO: ekspresi (biasa, senang, kesakitan, ngebut, menang, kalah), kedip, menoleh ke benda terdekat |
| 👾 | **6 musuh darat & udara** | **Duri** (menerjang), **Golem** (membanting), **Penembak** (laser bidik), **Kelelawar** (menukik), **Drone** (sapuan laser), **Hantu** (bola pengejar). Semua punya HP, bar nyawa, dan menjatuhkan koin/permata/hati |
| ⚠️ | **Serangan bisa dihindari** | Penanda merah terlihat: lingkaran peringatan, garis bidik, tanda silang. Hindari dengan bergerak, **dash** (kebal sesaat), atau **lompat** (melewati bantingan) |
| 🔫 | **6 senjata unik** | Blaster (tembakan cepat), Senapan sebar (5 peluru), Laser (menembus), Peluncur roket (ledakan area), Pedang energi (tebasan busur, menangkis peluru), Tongkat petir (loncat antar musuh) |
| 🧭 | **Bidik** | Arahkan mouse · Bidik otomatis · Bidik + tembak otomatis · Searah gerak. Ada reticle & garis bidik, tembakan memprediksi gerak musuh |
| 🏆 | **5 layar menang** | Klasik · Piala emas · Kembang api 3D · Podium juara · Pelangi (bintang 1-3 sesuai sisa nyawa) |
| 🌴 | **4 arena tematik** | **Hutan**, **Gunung api**, **Laut**, **Es** (lantai, cahaya, partikel, musik, dan dekorasi berbeda) |
| 🕹️ | **Gameplay** | Gerak, lompat (melewati musuh), lari cepat, musuh mengejar, nyawa, popup skor, menang / kalah |
| 🎬 | **Simulasi yang mudah dipahami** | Bot memainkan blok Anda tanpa layar penuh: tombol kontrol menyala saat ditekan bot, **log peristiwa** menampilkan area & blok yang berjalan, dan blok di editor **berkedip** saat dijalankan. **Jalankan** = main layar penuh |
| 🔊 | **Pilihan suara** | Musik per tema (hutan, gunung api, laut, es), efek suara (Web Audio, tanpa berkas), volume, blok **Suara** (bawaan ♪ atau unggahan admin), panel suara & jeda di dalam game |
| 🗂️ | **Panel Admin** | Unggah aset gambar (jadi **lantai** arena) dan suara; kelola game |
| 🌐 | **ID / EN** | Bendera SVG inline (penuh), berganti seketika |
| 🌗 | **Siang / Malam** | Diorama animatif: matahari terbenam → bulan terbit, kincir angin, rumah menyala, kunang-kunang, bintang jatuh |
| 📐 | **Tanpa scroll** | Semua pas satu layar (vertikal & horizontal) |

---

## 🚀 Instalasi (Laragon, drive D)

> Dipasang di **`D:\rakitopia-scratch`**, bukan di `www` Laragon. Gunakan **Terminal Laragon** (PHP 8.3+, Composer).

### Pasang baru
```bat
cd /d D:\setup\rakitopia-scratch
setup.bat
```

### Perbarui folder lama (`D:\scratch`)
1. Hentikan server (`Ctrl+C`) dan tutup editor yang membuka folder itu.
2. Jalankan:
```bat
cd /d D:\setup\rakitopia-scratch
update.bat
```
`update.bat` mengganti nama `D:\scratch` → `D:\rakitopia-scratch`, menyalin kode baru, dan **tidak menimpa `logo.png` Anda**. Jika folder lama bernama lain, ubah baris `OLD=` di dalamnya.

Buka 👉 **http://127.0.0.1:8000**

---

## 🔐 Admin

| Halaman | Pengguna | Kata sandi |
|---|---|---|
| `/admin` | `admin` | `admin123` |

Ubah `ADMIN_USER` dan `ADMIN_PASS` di `.env`. Jika keduanya kosong, login ditolak.

---

## 🎮 Cara Main & Membuat

1. **Studio** → seret blok ke empat area. Urutkan dengan ikon `⋮⋮`, hapus dengan `✕` atau seret balik ke panel Blok.
2. Area **Kontrol tombol**: blok **Tombol** = pilih tombol + aksi (Maju, Mundur, Kiri, Kanan, Lompat, Lari cepat).
3. Panel **Arena 3D** langsung menjalankan **simulasi** setiap blok Anda ubah. **Jalankan** = main layar penuh (`Esc` / tombol keluar untuk kembali), **Simpan** lalu **Main** untuk membuka halaman game. Di dalam game: tombol jeda (`P`), suara, keluar layar penuh.
4. Aturan: kena musuh hanya mengurangi nyawa jika ada blok **Nyawa −** di area "Kena musuh". Menang saat skor ≥ target, kalah saat nyawa habis.

---

## 🗺️ Struktur Folder

```text
D:\rakitopia-scratch
│
├── app
│   ├── Http
│   │   └── Controllers
│   │       └── MainController.php      ← studio, play, API game, admin
│   └── Models
│       ├── Asset.php                   ← aset (gambar / suara)
│       └── Game.php                    ← game + konfigurasi blok (JSON)
│
├── database
│   └── migrations
│       └── …create_quizblocks_tables.php   ← tabel games & assets
│
├── resources
│   └── views
│       ├── layouts
│       │   └── app.blade.php           ← header putih, tab bar, ID/EN, siang/malam
│       ├── studio.blade.php            ← editor blok + arena
│       ├── play.blade.php              ← halaman main penuh
│       ├── admin.blade.php             ← kelola aset & game
│       └── login.blade.php
│
├── routes
│   └── web.php                         ← semua rute
│
├── public
│   ├── logo.png                        ← ⭐ logo Anda (header kiri)
│   ├── css
│   │   └── app.css                     ← tema, header, toggle, panggung
│   ├── js
│   │   ├── i18n.js                     ← kamus ID/EN + tema
│   │   ├── ui.js                       ← tab bar animatif
│   │   ├── audio.js                    ← musik & efek suara (Web Audio)
│   │   ├── icons.js                    ← ikon SVG khusus untuk pop-up & palet
│   │   ├── game3d.js                   ← arena, karakter, musuh, senjata, simulasi, layar penuh
│   │   └── studio.js                   ← editor blok drag & drop
│   ├── vendor
│   │   └── three.min.js                ← Three.js r149 (lokal, tanpa CDN)
│   └── storage → storage/app/public    ← hasil unggahan admin
│
├── tests
│   └── Feature
│       └── ExampleTest.php             ← studio, login admin, simpan/muat game
│
├── .env                                ← ADMIN_USER / ADMIN_PASS
└── README.md
```

## 🛠️ Kustomisasi

| Ingin mengubah | Edit |
|---|---|
| Logo | timpa `public/logo.png` (tampil setinggi 58 px) |
| Teks & bahasa | `public/js/i18n.js` |
| Warna & toggle | `public/css/app.css` |
| Tema arena baru | objek `TH`, `FLOORS` dan fungsi tema (`jungle()` dst.) di `public/js/game3d.js`; lagu di `SONGS` (`audio.js`) |
| Blok baru | array `BL` + `OPTS` di `studio.js`, fungsi di `act` (`game3d.js`), ikon di `icons.js`, label `b.<nama>` di `i18n.js` |
| Musuh / senjata baru | tabel `EN` / `WP`, model `mkEnemy` / `mkWeapon`, perilaku di `updFoes` / `attack` (`game3d.js`) |
| Model 3D sendiri | ganti fungsi `build` / `mkItem` memakai `GLTFLoader` |

## 🧭 Konvensi Kode (ponytail)

Perubahan dibuat sekecil mungkin. Setiap jalan pintas yang disengaja ditandai komentar `// shortcut: <batas>, <kapan ditingkatkan>`. Lihat daftarnya dengan:

```bat
git grep --no-index -nE "(//|#) ?shortcut:"
```

## 🩹 Masalah Umum

| Masalah | Solusi |
|---|---|
| Gambar aset tidak tampil | `php artisan storage:link` |
| Layar arena hitam / pesan WebGL | Aktifkan akselerasi perangkat keras di browser |
| Tidak ada suara | Klik **Jalankan** dulu (browser butuh interaksi), cek panel suara |
| `update.bat` gagal mengganti nama | Tutup terminal/editor yang memakai `D:\scratch` |
| Tes: `php artisan test` | Pastikan ekstensi `pdo_sqlite` aktif |

<div align="center">Dibuat dengan ❤️ untuk Rakitopia · Laravel 13 + Three.js</div>
