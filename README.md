# Last Campfire — PC Dev & Visual Sandbox (v1.4.0 — Hidden Identity & Fair Random Roles)

Proyek pengembangan modular **Last Campfire** dengan **16-Bit Tileset** dan workflow **Vite + npm** (siap di-build ke `dist/` untuk repacking Android / Capacitor).

## Cara Menjalankan di PowerShell

Masuk ke folder `last-campfire` hasil ekstrak, lalu jalankan:

### Mode Utama (Vite — Hot Reload otomatis saat edit CSS/JS/aset)
```powershell
npm install
npm run dev
```
Browser akan otomatis terbuka di `http://localhost:5173`.

### Mode Cepat Tanpa Install (`node_modules` belum diinstall)
```powershell
npm start
```
Buka `http://localhost:8080` di browser.

### Build Produksi (untuk persiapan repacking Android)
```powershell
npm run build
npm run preview
```

## Struktur Folder

```text
last-campfire/
├── package.json            # Skrip npm (dev, build, preview, start)
├── vite.config.js          # Konfigurasi Vite (base: "./" siap Android WebView)
├── index.html
├── scripts/
│   └── dev-server.mjs      # Server Node lokal tanpa dependensi (npm start)
├── css/
│   ├── theme.css
│   ├── layout.css
│   └── board.css
├── js/
│   ├── config.js           # Angka keseimbangan v0.2 & manifest ASSETS
│   ├── state.js
│   ├── renderer.js
│   ├── audio.js
│   ├── i18n.js
│   └── main.js
└── public/
    └── assets/
        ├── tiles/          # 10 tileset 16-bit (.png)
        ├── characters/     # 5 potret + 4 sprite berdiri 16-bit (.png)
        ├── tools/          # 3 ikon alat 16-bit (.png)
        └── icons/          # Ikon HUD, hati penuh/kosong, jam ronde, & dadu 1-6 (.png)
```

## Perubahan v0.3.2
- Dadu menjadi poin gerak: petak terbuka 1 poin, membuka petak `?` 2 poin (boleh selama sisa minimal 1 poin). Serigala liar menghentikan gerak. Angkanya ada di `CONFIG.MOVE`.
- Ikon makanan dan kayu di kartu pemain diperbaiki (`.png` menjadi `.svg`).
- Target kayu belum disetel ulang.


## Perubahan v0.3.3
- Trade harus disetujui partner. Angka negatif, pecahan, dan tawaran kosong ditolak.
- Layar HP: header ringkas, tombol dadu dan aksi menempel di bawah layar.
- Tombol keyboard tidak lagi menggerakkan pemain saat ada dialog terbuka.

## Perubahan v0.4.0 (Tahap 2 — Karakter 16-Bit)
- Menambahkan 5 potret pixel art 16-bit (`public/assets/characters/portraits/*.png`: Ranger, Cook, Builder, Trickster, Winter Spirit) dengan bingkai kotak tajam untuk Setup, daftar Survivors, Active Turn, dan layar Pass.
- Menambahkan 4 sprite berdiri *full-body* berlatar transparan (`public/assets/characters/sprites/*.png`) di atas papan $7\times7$, lengkap dengan bayangan kaki, penyesuaian ukuran otomatis saat 1–4 pemain berbagi petak, dan pendar kuning pada pemain yang sedang aktif.
- Mempertahankan seluruh perbaikan mekanik & UX mobile dari v0.3.2 dan v0.3.3.

## Perubahan v0.5.0 (Tahap 3 — Ikon Alat, HUD & Dadu 16-Bit)
- Mengganti seluruh ikon alat (`axe`, `knife`, `backpack`) dan ikon HUD (`health`, `food`, `wood`, `fire`, `helicopter`, `round`, `dice`) dari vektor SVG ke aset pixel art 16-bit transparan (`128x128` PNG).
- Menambahkan `health-empty.png` untuk barisan 5 hati HP di kartu setiap penyintas, serta 3 slot kotak inventaris alat.
- Menambahkan 6 sisi dadu gading pixel art (`dice-1.png` s.d. `dice-6.png`) dengan animasi lempar singkat.
- Menambahkan ikon jam saku antik (`round.png`) pada indikator Ronde di bilah status atas.

## Perubahan v0.6.0 (Tahap 4 — Latar Hutan Pinus & Atmosfer Dinamis)
- Menambahkan latar hutan pinus bersalju 16-bit untuk PC (`public/assets/bg/forest-desktop.png`) dan versi vertikal khusus layar HP (`public/assets/bg/forest-mobile.png`).
- Menambahkan banner ilustrasi cerita pembuka (`public/assets/bg/story-banner.png`) pada layar Setup.
- Menambahkan petak beku retakan es (`public/assets/tiles/frozen.png`) untuk ring luar/tengah yang tersapu badai setelah Malam ke-3 dan ke-6.
- Menambahkan efek atmosfer dinamis: pendar cahaya hangat api unggun (`.board-fire-aura`) + partikel bara api yang skalanya mengikuti sisa bahan bakar, badai salju miring pada ronde badai (Ronde 3 & 6), selubung biru malam pada fase Night/Spirit, serta sakelar **Latar Hutan & Bara Api** di Visual Lab.

## Perubahan v1.0.0 (Tahap 5 — Rombak UI/UX 16-Bit & Siap Repacking Android)
- Merombak seluruh panel, kartu, modal, dan tombol ke gaya **16-Bit Dark Slate & Frost Bevel** dengan tepian tegas, bayangan dalam (*inset*), dan tombol aksi taktikal tanpa ketergantungan font/CDN eksternal (100% *offline-first*).
- Mengganti bar api unggun menjadi **10 segmen kotak pixel art** (`#hud-fire-segments`) yang berpendar dan berkedip saat bahan bakar kritis (`<= 2`).
- Menambahkan **bar segmen poin gerak hijau** (`.steps-bar`) di bawah dadu pada panel *Active Turn*.
- Merapikan bingkai papan $7\times7$ dengan pinggiran es-baja, badge stok sumber daya format `sisa/maks` (misal `4/4`, `2/2`), tag peran di bawah potret *Survivors*, serta menyembunyikan label `?` ganda pada petak tertutup.
- Menambahkan meta `viewport-fit=cover`, `theme-color`, dan `touch-action: manipulation` untuk respons sentuhan instan di Android.

## Panduan Singkat Repacking ke Android (Saat Siap)

Setelah selesai *playtest* di PC dan ingin mengemas menjadi aplikasi Android *offline* (`.apk` / `.aab`) menggunakan Capacitor:

```powershell
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Last Campfire" "com.lastcampfire.game" --web-dir dist
npx cap add android
npx cap sync android
npx cap open android
```

Lalu bangun APK langsung dari Android Studio (seluruh aset visual berada di `dist/assets/` dengan path relatif `base: "./"` sehingga berjalan 100% offline).

## Perubahan v1.1.0 (Discovery Info Card & Buku Lapangan 20 Spesies Nyata)
- Menambahkan **20 spesies nyata ekosistem hutan boreal/taiga** (`js/species.js` + 20 ilustrasi spesimen 16-bit di `public/assets/species/*.png`):
  - **8 Kayu Reguler:** Birch Kertas (*Betula papyrifera*), Spruce Hitam (*Picea mariana*), Larch Amerika (*Larix laricina*), Poplar Gemetar (*Populus tremuloides*), Pinus Jack (*Pinus banksiana*), Fir Balsam (*Abies balsamea*), Dedalu Subarktik (*Salix alaxensis*), Alder Abu-abu (*Alnus incana*).
  - **2 Kayu Spesial (Tanpa Efek Negatif):** Teras Resin Fatwood (*Pinus resinosa*), Aras Putih Kering Alami (*Thuja occidentalis*).
  - **8 Pangan Reguler:** Lingonberry (*Vaccinium vitis-idaea*), Cloudberry (*Rubus chamaemorus*), Lumut Rusa (*Cladonia rangiferina*), Kacang Pinus Siberia (*Pinus sibirica*), Crowberry Hitam (*Empetrum nigrum*), Cranberry Rawa Utara (*Vaccinium oxycoccos*), Jamur Chaga (*Inonotus obliquus*), Kambium Pinus Utara (*Pinus sylvestris*).
  - **2 Pangan Spesial (Tanpa Efek Negatif):** Pemmikan Karibu (*Rangifer tarandus & Vaccinium*), Arctic Char Asap Dingin (*Salvelinus alpinus*).
- **Discovery Info Card:** Muncul otomatis saat membuka petak Kayu/Pangan maupun saat menekan tombol *Gather*, menampilkan nama asli, nama Latin, fakta ekologi/bertahan hidup asli, serta efek langsung (`+`/`-`) dan efek tunda (`+`/`-`).
- **Inventaris Berbasis Spesimen:** Tas tiap penyintas melacak jenis kayu/pangan secara spesifik (termasuk umur simpan/pembusukan, kelembapan kayu, setor per spesies di Api Unggun, pembangunan Shelter 1 kayu untuk spesies struktural, *Trade* berbasis chip item, dan kemampuan *Trickster* memilih item spesifik saat *Steal*).
- **Buku Lapangan (`Buku Lapangan X/20`):** Ensiklopedia interaktif di bilah atas yang menyimpan seluruh catatan spesies yang telah ditemukan.

## Perubahan v1.2.0 (Keseimbangan Nilai Bakar, Tujuan Winter Spirit, Pilihan Makan & Koreksi Botani)
- **Target Helikopter & Rescue Point Berbasis Fuel:** Sinyal helikopter (`delivered`) dan *Rescue Point* dihitung dari **total panas/Fuel yang disetor**, bukan jumlah batang. Kayu basah 0-Fuel (*Poplar Gemetar*) memberi 0 Fuel dan 0 Rescue Point sehingga tidak bisa dipakai mengejar kursi helikopter tanpa menyumbang api, melainkan berperan sebagai kayu konstruksi *Shelter*.
- **Kondisi Menang Asimetris Winter Spirit (*Penguasa Badai*):** Jika permainan berakhir dengan **0 penyintas berhasil dievakuasi** (api unggun padam atau helikopter berangkat kosong), **para Winter Spirit menang** berdasarkan *Spirit Points* yang dikumpulkan dari serangan *Spirit Wolf* (+2) dan blokade *Snowdrift* (+1).
- **Pemilih Jatah Makan Malam (`Jatah Malam Ini`):** Pemain dapat memilih langsung di giliran aktif makanan mana yang akan dikonsumsi pada malam hari (misalnya menyimpan *Arctic Char* untuk malam badai *Blizzard*) atau memilih **Puasa (-1 HP)** untuk menghemat ransum.
- **Koreksi Fakta Ilmiah Spesies:** Memperbaiki klasifikasi **Jamur Chaga (*Inonotus obliquus*)** menjadi jamur parasit patogenik pada pohon birch hidup, serta memperbaiki kandungan senyawa **Lumut Rusa (*Cladonia rangiferina*)** ke asam *fumarprotocetraric* dan *atranorin*.

## Perbaikan v1.2.1 (Sinkronisasi Teks & Edge Cases)
- Menyelaraskan teks *Discovery Card* untuk seluruh kayu (`Birch Kertas`, `Spruce Hitam`, `Pinus Jack`, `Fir Balsam`, `Teras Resin Fatwood`) dengan perhitungan poin berbasis Fuel (`1 Fuel = 1 Poin`).
- Mengaktifkan penalti asap pekat **Spruce Hitam** di `state.js`: saat api unggun sudah penuh (`10/10`), menyetor Spruce Hitam hanya memberi `+1 Poin`.
- Menambahkan mekanik pengeringan **Poplar Gemetar**: membawa Poplar bermalam di **Api Unggun** atau **Shelter** mengeringkannya (`DRY`), naik dari `0 Fuel` menjadi `+1 Fuel & +1 Poin`.
- Status **Puasa (`fast`)** kini otomatis kembali ke jatah makan normal setelah 1 malam berlalu agar pemain tidak tanpa sengaja terus kelaparan di ronde berikutnya.
- Memperbaiki label *hardcoded* dropdown kesulitan di `index.html` dan menyambungkannya ke `applyStaticLabels()` untuk bahasa Indonesia & Inggris.

## Perubahan v1.3.0 (Keseimbangan Badai Anti-Softlock & Panduan Pemain Baru)
- **Badai 2 Gelombang yang Jelas & Berhenti (`blizzardRounds: [4, 8]`):** Peta menyusut pada **Akhir R4** ($5\times5$) dan **Akhir R8** ($3\times3$), lalu **badai mereda** (tidak menyusut lagi). Status hitungan mundur badai tampil langsung di pill Ronde (`Badai 1/2: Akhir R4` -> `Badai 2/2: Akhir R8` -> `Badai Reda (3×3 Stabil)`).
- **Anti-Softlock Suplai Badai (*Storm Debris*) & Inner Ring Seimbang:**
  - *Inner Ring* (8 petak sekitar Api Unggun) dijamin selalu memiliki minimal 2 Kayu, 2 Pangan, dan maksimal 1 Serigala di awal sesi.
  - Setiap gelombang badai yang lewat menumbangkan kayu baru (2 petak, stok 3) dan menyingkap pangan baru (1 petak, stok 2) di petak kosong yang masih aktif.
  - Di malam mana pun, jika petak Kayu atau Pangan aktif di peta menyentuh angka 0, angin hutan otomatis memunculkan 1 sumber daya baru agar sesi tidak pernah buntu (*soft-lock*).
- **Kejelasan Tujuan untuk Pemain Baru:**
  - Menambahkan **Papan Misi Dinamis** di atas peta $7\times7$ yang selalu menunjukkan objektif saat ini (cari kayu -> setor ke tengah -> darurat api kritis -> evakuasi helikopter & jumlah kursi).
  - Menambahkan **3 Langkah Tujuan Utama** di layar Setup serta modal **Panduan Cepat (`? Cara Main`)** yang muncul otomatis sekali pada sesi browser baru dan bisa dibuka ulang kapan saja dari bilah atas.
  - Memperjelas label HUD (`Panggil Heli` & jumlah kursi tersedia) serta memperbarui petunjuk kontekstual di panel *Active Turn*.

## Perubahan v1.4.0 (Peran Acak Rahasia & Dynamic Auto-Reveal)
- **Setup Ringkas (Cukup Setor Nama):** Di mode bawaan **Acak Rahasia (Fair & Seru)**, pemain hanya perlu mengisi nama; keempat peran (*Ranger, Cook, Builder, Trickster*) diacak unik tanpa kembar dan dirahasiakan dari pemain lain. Tersedia juga opsi **Acak Terbuka**, **Pilih Manual**, dan **Tanpa Peran (Klasik)**.
- **Aset 16-Bit Penyintas Misterius (`mystery.png`):** Menambahkan potret dan sprite berdiri transparan *Mystery Survivor* yang digunakan pada papan $7\times7$, daftar penyintas, dan layar Oper Perangkat (*Pass Screen*) selama peran pemain belum terbongkar.
- **Dynamic Auto-Reveal & Bluffing:** Peran rahasia otomatis terbongkar ke seluruh meja ketika pemain memicu keahlian khasnya (Ranger melampaui batas langkah dadu/beban, Cook memulihkan +1 HP di Api Unggun / menetralkan pangan mentah / mengawetkan pangan ekstra, Builder bangun Shelter 1 kayu reguler / Rest +2 HP / kebal percikan Pinus Jack, Trickster mencuri pada dadu 3), saat gugur menjadi *Winter Spirit*, atau lewat tombol sukarela **Buka Identitasku**.
