# 🔥 Last Campfire

![Version](https://img.shields.io/badge/version-1.4.0-orange)
![Players](https://img.shields.io/badge/players-2--4%20Pass--and--Play-blue)
![Tech](https://img.shields.io/badge/stack-Vanilla%20JS%20%7C%20Vite-yellow)
![Offline](https://img.shields.io/badge/mode-100%25%20Offline--First-brightgreen)

**Last Campfire** adalah *digital board game* bertahan hidup semi-kooperatif bertema hutan boreal 16-bit untuk **2–4 pemain** (*pass-and-play* di satu perangkat).

> *Pesawat kecilmu jatuh di hutan utara yang membeku. Bekerja samalah mengisi Api Unggun agar helikopter penyelamat datang—tetapi pastikan kamu menyumbang panas (Fuel) paling banyak dan sempat kembali ke tengah, karena kursi helikopter selalu kurang 1 dari jumlah penyintas yang masih hidup.*

---

## ✨ Fitur Utama

* **Semi-Kooperatif & Social Deduction (*Hidden Identity*):** Di mode bawaan **Acak Rahasia**, pemain cukup menyetor nama—keempat peran unik (*Ranger, Cook, Builder, Trickster*) dibagikan acak tanpa kembar dan disamarkan sebagai *Mystery Survivor* hingga kemampuan khasnya terpicu (*Dynamic Auto-Reveal*) atau dibuka sukarela.
* **20 Spesies Nyata Hutan Boreal & *Field Guide*:** Setiap petak Kayu dan Pangan memunculkan *Discovery Info Card* berisi nama umum, nama Latin binomial, dan fakta botani/ekologi asli (10 jenis kayu + 10 jenis pangan, termasuk 4 item spesial langka). Setiap spesies memiliki kombinasi efek langsung dan efek tunda yang realistis, serta tercatat otomatis di **Buku Lapangan (0/20)**.
* **Manajemen Ransum & Pembakaran Taktis:**
  * Target pemanggilan helikopter dan *Rescue Point* dihitung berdasarkan **nilai panas (`Fuel`)**, bukan sekadar jumlah batang kayu.
  * Kayu basah seperti *Poplar Gemetar* (`0 Fuel`) berfungsi sebagai bahan *Shelter* atau dapat dikeringkan semalam di Api Unggun/*Shelter* (`DRY`).
  * Pemain dapat memilih sendiri **Jatah Malam Ini** (termasuk opsi **Puasa / Simpan Ransum** `-1 HP` untuk menyimpan item penting seperti *Arctic Char* menghadapi malam badai).
* **Badai 2 Gelombang & Anti-*Softlock*:** Badai salju menyusutkan papan 7×7 sebanyak dua kali (Akhir Ronde 4 menjadi 5×5 dan Akhir Ronde 8 menjadi 3×3), lalu mereda sambil menumbangkan suplai badai (*Storm Debris*) agar sumber daya tidak pernah buntu.
* **Peran Asimetris *Winter Spirit*:** Pemain yang gugur (0 HP) tidak tersingkir—mereka bangkit sebagai **Winter Spirit** yang menaruh *Spirit Wolf* atau *Snowdrift* tiap malam, dengan syarat menang tersendiri jika berhasil membuat **0 penyintas dievakuasi**.
* **Visual Pixel Art 16-Bit & Atmosfer Dinamis:** Dilengkapi tileset 16-bit, potret & sprite berdiri transparan, pendar cahaya api unggun + partikel bara dinamis, efek salju/badai di `<canvas>`, audio prosedural (Web Audio API), dukungan **Bahasa Indonesia & Inggris**, serta tata letak responsif (*sticky bottom dock* untuk HP/Android).

---

## 🏆 3 Jalur Kemenangan

1. **Evakuasi Helikopter (Utama):** Setor kayu bakar di petak Api Unggun tengah hingga target **Fuel** tercapai. Helikopter mendarat **2 ronde setelah dipanggil**. Hanya penyintas yang berdiri di petak Api Unggun dengan **Poin tertinggi** yang naik (jumlah kursi = `pemain hidup - 1`, minimal 1).
2. **Penyintas Terakhir:** Jika seluruh pemain lain gugur dan hanya tersisa 1 penyintas hidup, pemain tersebut langsung menang.
3. **Kemenangan *Winter Spirit* (*Penguasa Badai*):** Jika permainan berakhir dengan **0 penyintas dievakuasi** (Api Unggun padam di `0` atau helikopter berangkat kosong), maka para *Winter Spirit* menang berdasarkan peringkat *Spirit Points*.

---

## 🚀 Cara Menjalankan Secara Lokal

### 1. Mode Pengembangan (Vite — Disarankan)
```bash
npm install
npm run dev
```
Aplikasi akan terbuka otomatis di `http://localhost:5173`.

### 2. Mode Cepat Tanpa Install Dependensi
```bash
npm start
```
Buka `http://localhost:8080` di browser (menggunakan server Node bawaan tanpa `node_modules`).

### 3. Build Produksi
```bash
npm run build
npm run preview
```
Hasil build statis siap pakai tersimpan di folder `dist/`.

---

## 📱 Repacking ke Android (Capacitor)

Proyek ini sudah dikonfigurasi *offline-first* (`base: "./"` di `vite.config.js`, tanpa CDN/font eksternal) sehingga dapat langsung dibungkus menjadi aplikasi Android (`.apk` / `.aab`):

```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Last Campfire" "com.lastcampfire.game" --web-dir dist
npx cap add android
npx cap sync android
npx cap open android
```

---

## 📁 Struktur Proyek

```text
last-campfire/
├── index.html                  # Markup utama & panel Setup/Workspace
├── package.json                # Skrip npm (dev, build, preview, start)
├── vite.config.js              # Konfigurasi Vite (siap Android WebView)
├── scripts/
│   └── dev-server.mjs          # Server lokal Node.js tanpa dependensi
├── css/
│   ├── theme.css               # Palet warna 16-bit dark slate & tombol bevel
│   ├── layout.css              # Layout 3-kolom PC, dock mobile, modal & jurnal
│   └── board.css               # Papan 7x7, sprite karakter, & aura api unggun
├── js/
│   ├── config.js               # Parameter keseimbangan & manifest aset
│   ├── species.js              # Database 20 spesies nyata hutan boreal/taiga
│   ├── state.js                # Game engine, fase malam, badai & auto-reveal
│   ├── renderer.js             # Rendering papan, HUD, Discovery Card & Jurnal
│   ├── i18n.js                 # Lokalisasi penuh Bahasa Indonesia & English
│   ├── audio.js                # SFX prosedural berbasis Web Audio API
│   └── main.js                 # Event loop, efek salju/bara, & Dev Lab PC
└── public/assets/
    ├── bg/                     # Latar hutan pinus (PC & HP) + banner cerita
    ├── tiles/                  # 11 tileset & rintangan 16-bit (.png)
    ├── characters/             # Potret & sprite berdiri (4 peran, Spirit, Mystery)
    ├── species/                # 20 ilustrasi spesimen 16-bit (.png)
    ├── tools/                  # Ikon alat (Axe, Knife, Backpack)
    └── icons/                  # Ikon HUD, hati penuh/kosong, jam ronde, dadu 1–6
```

---

## 🛠️ Teknologi

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
* **Build Tool:** Vite 6
* **Audio & Efek:** HTML5 Canvas 2D & Web Audio API (tanpa dependensi eksternal)
* **Target Platform:** Browser PC (Desktop) & Android Offline (via Capacitor)

---

## 📄 Lisensi

Proyek ini dikembangkan untuk tujuan eksplorasi desain *board game* digital dan edukasi ekologi hutan boreal. Silakan sesuaikan lisensi (misalnya MIT License) sebelum dipublikasikan secara terbuka.
