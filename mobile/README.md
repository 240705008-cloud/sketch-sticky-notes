# Sketch Sticky Notes — Versi Mobile (Expo Go)

Versi mobile dari **Catatan Target / Sketch Sticky Notes**, dibangun dengan React Native + Expo SDK 58 dan dijalankan langsung lewat aplikasi **Expo Go**. Logika data & helper-nya berasal dari inti bersama di `../shared/core.js`.

## ✨ Fitur

- **Papan Tempel**
  - Catatan sketsa 2 kolom dengan selotip, 9 warna, dan kemiringan acak.
  - Geser catatan lewat area **"geser"** di bagian atas kartu (drag).
  - Tulis langsung di catatan, ganti warna (swatch), putar (↺), dan hapus.
  - Tambah catatan baru & hapus semua (dengan konfirmasi).
- **Dashboard gaya OneNote**
  - Bilah bagian horizontal: Beranda, Papan Tempel, bagian-bagian berwarna, dan `+ Bagian Baru`.
  - Tekan lama chip bagian atau gunakan tombol pensil untuk mengganti nama; tombol tempat sampah untuk menghapus bagian.
  - Daftar halaman per bagian + pencarian halaman lintas bagian.
  - Beranda: hero, statistik (halaman, bagian, catatan tempel, total kata), halaman terbaru, kartu bagian, dan preview catatan tempel.
- **Editor Halaman**
  - Judul, tanggal diubah, jumlah kata.
  - Toolbar format: **B**, *I*, <u>U</u>, ~~S~~, daftar poin, daftar bernomor, judul, subjudul, kutipan, paragraf, hapus format, dan checklist.
  - **📌 Tempel ke Papan** untuk menjadikan halaman sebagai sticky note.
- **Ganti Tema**
  - Pilihan **Terang**, **Gelap**, dan **Ikuti Sistem** lewat tombol tema di header Dashboard atau Papan Tempel.
  - Seluruh layar (papan, dashboard, editor halaman, modal, toast) menyesuaikan tema; pilihan tersimpan otomatis.
- **Penyimpanan lokal** (AsyncStorage) dengan kunci yang sama seperti versi web:
  - `sketch-sticky-notes-v1`
  - `sketch-dashboard-v1`
  - `sketch-theme-pref-v1` (preferensi tema)

## 🚀 Menjalankan di Expo Go

Dari root repo:

```bash
npm run install:mobile
npm run mobile
```

Atau manual di folder ini:

```bash
npm install
npm start
```

Pindai QR code di terminal dengan aplikasi **Expo Go** (Android: *Scan QR code*, iOS: Kamera). Jika ponsel dan komputer tidak berada di jaringan yang sama, gunakan mode tunnel:

```bash
npm run tunnel
```

## 📁 Struktur

```
mobile/
├── App.js                    # Root: font, penyimpanan, navigasi papan <-> dashboard
├── app.json                  # Konfigurasi Expo
├── index.js                  # registerRootComponent
├── metro.config.js           # watchFolders ke ../shared (inti bersama)
├── assets/                   # Ikon aplikasi, splash, brand
└── src/
    ├── data.js               # Wrapper tipis -> ../../shared/core.js
    ├── storage.js            # AsyncStorage load/save (kunci dari shared/core.js)
    ├── theme.js              # Palet tema terang & gelap + warna dari shared/core.js
    ├── ThemeContext.js       # Context tema aktif untuk seluruh komponen
    ├── editorHtml.js         # Dokumen WebView contenteditable (warna mengikuti tema)
    └── components/
        ├── Board.js          # Papan sticky notes + toolbar + grid kertas
        ├── StickyNote.js     # Kartu catatan: drag, edit teks, warna, putar, hapus
        ├── Dashboard.js      # Top bar, pencarian, chip bagian, routing layar
        ├── HomeOverview.js   # Beranda dashboard
        ├── PagesPanel.js     # Daftar halaman / hasil pencarian
        ├── PageEditor.js     # Editor halaman (judul + toolbar + WebView)
        ├── PromptModal.js    # Modal tambah/ganti nama bagian
        └── ThemeModal.js     # Modal pemilih tema (Terang / Gelap / Ikuti Sistem)
```

> `shared/core.js` berada di luar folder `mobile/` dan diakses lewat `metro.config.js` (`watchFolders`). Jangan hapus folder `shared/` saat menjalankan aplikasi mobile.

## 📝 Catatan Teknis

- Editor halaman memakai `react-native-webview` (tersedia di Expo Go) dengan `contenteditable`, sehingga HTML yang dihasilkan kompatibel dengan versi web/desktop.
- Font tulisan tangan memakai **Caveat** dari `@expo-google-fonts/caveat` (dimuat lewat `expo-font`).
- Tombol back hardware Android menangani: tutup pencarian → kembali dari editor → kembali ke Beranda.
