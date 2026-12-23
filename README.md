# Sketch Sticky Notes — Catatan Target

Aplikasi sticky notes bergaya sketsa (buku gambar) untuk mencatat target & rencana, lengkap dengan **dashboard bergaya OneNote**. Tersedia dalam **tiga versi** — web, desktop (Electron), dan **mobile (Expo Go)** — dengan fitur dan tampilan yang sama. Versi web & desktop memakai satu file UI yang sama (`sticky-notes-target.html`), sedangkan versi mobile berada di folder `mobile/`.

<p align="center">
  <img src="app-icon-256.png" alt="Ikon Sketch Sticky Notes" width="160">
</p>

## ✨ Fitur

### Papan Tempel (Sticky Notes)
- Catatan menempel di desktop, bisa digeser (drag) dan ditulis langsung.
- Tampilan kertas sketsa: selotip, sudut membulat, tulisan tangan, 9 warna, sedikit kemiringan acak.
- Tambah catatan baru, hapus per catatan, atau hapus semua.
- Data tersimpan otomatis di `localStorage` (`sketch-sticky-notes-v1`).

### Dashboard (gaya OneNote)
- **Bagian** berwarna di kolom kiri (seperti tab section OneNote): tambah, ganti nama (klik 2x), hapus.
- **Daftar halaman** per bagian dengan cuplikan isi & tanggal diubah; pencarian halaman lintas bagian.
- **Editor halaman**: judul, format tebal/miring/garis bawah/coret, daftar poin & bernomor, judul/subjudul/kutipan/paragraf, hapus format, dan **checklist** yang bisa dicentang.
- **Beranda**: statistik (halaman, bagian, catatan tempel, total kata), halaman terbaru, kartu bagian, dan preview catatan tempel.
- **📌 Tempel ke Papan**: ubah halaman catatan menjadi sticky note di papan tempel.
- Data dashboard tersimpan otomatis di `localStorage` (`sketch-dashboard-v1`).

### Versi Desktop (Electron overlay)
- Tampil sebagai lapisan transparan di atas desktop; area kosong **tembus klik**.
- Catatan & toolbar tetap interaktif dan selalu tampil di atas jendela lain.
- Tombol **📊 Dashboard** membuka dashboard layar penuh, **📌 Papan Tempel** kembali ke catatan.
- Tombol **✕ Keluar** untuk menutup aplikasi (data tetap tersimpan).

### Versi Mobile (Expo Go)
- Dibangun dengan **React Native + Expo SDK 58**, bisa langsung dibuka di aplikasi **Expo Go** (Android/iOS) tanpa build native.
- **Papan Tempel**: catatan 2 kolom yang bisa digeser (drag lewat area "geser"), ditulis langsung, ganti warna, putar, dan hapus.
- **Dashboard mobile**: bilah bagian bisa digeser horizontal, daftar halaman per bagian, pencarian halaman, beranda dengan statistik & preview, serta ubah nama/hapus bagian.
- **Editor halaman**: judul, format tebal/miring/garis bawah/coret, daftar poin & bernomor, judul/subjudul/kutipan/paragraf, hapus format, dan checklist — memakai WebView `contenteditable` dengan format HTML yang sama seperti versi web.
- **📌 Tempel ke Papan** dan tombol back Android untuk navigasi antar layar.
- **Ganti tema**: Terang, Gelap, atau Ikuti Sistem (tersimpan otomatis) — tersedia lewat tombol tema di header Dashboard dan Papan Tempel.
- Data tersimpan lokal di perangkat dengan kunci yang sama seperti versi web (`sketch-sticky-notes-v1`, `sketch-dashboard-v1`), ditambah preferensi tema (`sketch-theme-pref-v1`).

## 📁 Struktur Proyek

```
SketchStickyNotes/
├── sticky-notes-target.html   # SATU file UI untuk web & desktop (HTML + CSS + JS)
├── desktop-shell/             # Versi desktop (Electron)
│   ├── main.js                # Jendela transparan always-on-top + IPC
│   ├── overlay-preload.js     # Klik-tembus, tombol keluar, data awal
│   └── package.json
├── mobile/                    # Versi mobile (Expo / Expo Go)
│   ├── App.js                 # Root: muat font, simpan data, navigasi papan <-> dashboard
│   ├── app.json               # Konfigurasi Expo (ikon, splash, dll.)
│   ├── src/
│   │   ├── components/        # Board, StickyNote, Dashboard, HomeOverview, PagesPanel, PageEditor, ThemeModal
│   │   ├── data.js            # Data default & helper (htmlToText, fmtDate, dll.)
│   │   ├── editorHtml.js      # Dokumen WebView editor rich-text (mengikuti tema)
│   │   ├── storage.js         # AsyncStorage (kunci sama dengan web + preferensi tema)
│   │   ├── ThemeContext.js    # Context tema aktif (terang/gelap)
│   │   └── theme.js           # Palet tema terang & gelap, font Caveat, bayangan sketsa
│   └── assets/                # Ikon aplikasi & brand
├── serve.pyw                  # Web server lokal (127.0.0.1:8765)
├── host-web.ps1               # Jalankan server + buka mode aplikasi Chrome/Edge
├── Buka Versi Web.bat         # Pemanggil host-web.ps1 (Windows)
├── app-icon.ico / app-icon*.png  # Ikon aplikasi (generated)
└── legacy-tk/                 # Versi lama berbasis Python/Tk (arsip)
```

## 🚀 Cara Menjalankan

### Versi Web
Cara termudah: buka langsung `sticky-notes-target.html` di browser.

Atau jalankan hosting lokal (Windows):

```powershell
powershell -ExecutionPolicy Bypass -File .\host-web.ps1
```

atau klik dua kali `Buka Versi Web.bat`. Perintah ini menjalankan `serve.pyw` di `http://127.0.0.1:8765` lalu membuka Chrome/Edge dalam mode aplikasi. Secara manual:

```bash
py -3 serve.pyw
# lalu buka http://127.0.0.1:8765/sticky-notes-target.html
```

> Catatan: `host-web.ps1` membutuhkan Python (bisa juga dijalankan dengan `python -m http.server 8765`).

### Versi Desktop (Electron)
```bash
cd desktop-shell
npm install
npm start
```

Jika binary Electron belum terunduh setelah `npm install`:

```bash
node .\node_modules\electron\install.js
npm start
```

### Versi Mobile (Expo Go)
Prasyarat: **Node.js** dan aplikasi **Expo Go** terbaru di ponsel (Play Store / App Store).

```bash
cd mobile
npm install
npm start
```

Lalu pindai QR code yang muncul di terminal memakai aplikasi **Expo Go** (Android: menu *Scan QR code*; iOS: aplikasi Kamera). Pastikan ponsel dan komputer berada di jaringan Wi-Fi yang sama.

Jika jaringan berbeda / QR tidak bisa terhubung, gunakan mode tunnel:

```bash
npm run tunnel
```

Catatan:
- Proyek memakai **Expo SDK 58**; pastikan Expo Go di ponsel sudah versi terbaru.
- Di folder `mobile/`, `npm run android` / `npm run ios` juga tersedia jika emulator/simulator terpasang.

## 💾 Penyimpanan Data

Semua data disimpan lokal di perangkat (tanpa server/internet):

| Data | Versi Web | Versi Desktop | Versi Mobile |
|---|---|---|---|
| Sticky notes (`sketch-sticky-notes-v1`) | `localStorage` browser | `%APPDATA%\SketchStickyNotes\electron-data` | `AsyncStorage` perangkat |
| Dashboard (`sketch-dashboard-v1`) | `localStorage` browser | sama seperti di atas | `AsyncStorage` perangkat |
| Preferensi tema (`sketch-theme-pref-v1`) | – | – | `AsyncStorage` perangkat |

> Versi mobile memakai kunci & struktur data yang sama dengan versi web, sehingga format catatan/halaman kompatibel.

## 📝 Lisensi

MIT
