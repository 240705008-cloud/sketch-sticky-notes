# Sketch Sticky Notes — Catatan Target

Aplikasi sticky notes bergaya sketsa (buku gambar) untuk mencatat target & rencana, lengkap dengan **dashboard bergaya OneNote**. Dibangun sebagai **satu codebase lintas platform**:

- **Web** — `web/index.html`
- **Desktop (Electron overlay)** — `desktop/`, memakai UI web yang sama
- **Mobile (Expo Go)** — `mobile/`, React Native + Expo SDK 58

Semua platform berbagi **satu inti bersama** di `shared/core.js`: konstanta warna, kunci penyimpanan, data awal, dan helper (parsing HTML, format tanggal, preview halaman, tempel halaman ke papan, dll.).

<p align="center">
  <img src="app-icon-256.png" alt="Ikon Sketch Sticky Notes" width="160">
</p>

## ✨ Fitur

### Papan Tempel (Sticky Notes)
- Catatan menempel di desktop, bisa digeser (drag) dan ditulis langsung.
- Tampilan kertas sketsa: selotip, sudut membulat, tulisan tangan, 9 warna, sedikit kemiringan acak.
- Tambah catatan baru, hapus per catatan, atau hapus semua.
- Data tersimpan otomatis dengan kunci `sketch-sticky-notes-v1`.

### Dashboard (gaya OneNote)
- **Bagian** berwarna di kolom kiri (seperti tab section OneNote): tambah, ganti nama lewat tombol **✎** (atau klik 2x), dan hapus lewat tombol **✕** — semua tombol selalu tampil dan bisa diklik.
- **Daftar halaman** per bagian dengan cuplikan isi & tanggal diubah; pencarian halaman lintas bagian; tombol hapus **✕** selalu tampil di setiap halaman.
- **Editor halaman**: judul, format tebal/miring/garis bawah/coret, daftar poin & bernomor, judul/subjudul/kutipan/paragraf, hapus format, dan **checklist** yang bisa dicentang.
- **Beranda**: kata penyemangat harian ala OneNote di banner sambutan, statistik (halaman, bagian, catatan tempel, total kata), halaman terbaru, kartu bagian, dan preview catatan tempel.
- **📌 Tempel ke Papan**: ubah halaman catatan menjadi sticky note di papan tempel.
- Data dashboard tersimpan otomatis dengan kunci `sketch-dashboard-v1`.

### Tampilan: Tema Warna & Tipografi (web + desktop)

- Tombol **🎨 Tema & Font** di papan tempel dan **🎨 Tema** di header dashboard membuka panel pengaturan tampilan.
- **8 tema warna siap pakai**: Ungu Klasik, Terang Biru, Gelap Malam, Krem Hangat, Hijau Mint, Merah Muda, Biru Samudra, dan Senja Oranye.
- **Font tulisan**: font isi/antarmuka dan font judul/catatan tempel bisa dipilih terpisah lewat **tombol pilihan font yang langsung bisa diklik** (Sistem/Segoe UI, Tulisan Tangan/Segoe Print, Comic Sans MS, Georgia, Trebuchet MS, Verdana, Arial, Courier New).
- **Ukuran & gaya**: ukuran teks catatan (12–24px), jarak baris (1.2–2.2), ukuran tulisan sticky note (12–24px), dan ketebalan teks (Normal–Tebal) lewat tombol pilihan, slider, serta tombol **− / +**; dilengkapi pratinjau langsung.
- Tombol **Reset ke Default** dan **Selesai** selalu terlihat di bagian bawah panel (footer tetap) sehingga semua fitur bisa diklik tanpa perlu menggulir.
- Pengaturan tersimpan otomatis di perangkat dengan kunci `sketch-appearance-v1`; tombol **Reset ke Default** mengembalikan tampilan awal.

### Versi Desktop (Electron overlay)
- Tampil sebagai lapisan transparan di atas desktop; area kosong **tembus klik**.
- Catatan & toolbar tetap interaktif dan selalu tampil di atas jendela lain; semua tombol, catatan (warna, putar, hapus), dashboard, dan panel tema/font bisa diklik.
- Tombol **📊 Dashboard** membuka dashboard layar penuh, **📌 Papan Tempel** kembali ke catatan.
- Tombol **— Minimize** menyembunyikan aplikasi ke taskbar (ikon tetap ada di taskbar untuk membukanya lagi).
- Tombol **❐ Restore Down** mengubah overlay layar penuh menjadi jendela kecil di tengah layar — bisa dipindah (drag toolbar/top bar) dan diubah ukurannya; catatan ikut diskalakan agar tetap terlihat. Tombol berubah menjadi **□ Maximize** untuk kembali ke layar penuh.
- Tombol **✕ Keluar** untuk menutup aplikasi (catatan tetap tersimpan).

### Versi Mobile (Expo Go)
- **Papan Tempel**: catatan 2 kolom yang bisa digeser (drag lewat area "geser"), ditulis langsung, ganti warna, putar, dan hapus.
- **Dashboard mobile**: bilah bagian bisa digeser horizontal, daftar halaman per bagian, pencarian halaman, beranda dengan statistik & preview, serta ubah nama/hapus bagian.
- **Editor halaman**: judul, format tebal/miring/garis bawah/coret, daftar poin & bernomor, judul/subjudul/kutipan/paragraf, hapus format, dan checklist — memakai WebView `contenteditable` dengan format HTML yang sama seperti versi web.
- **📌 Tempel ke Papan** dan tombol back Android untuk navigasi antar layar.
- **Ganti tema**: Terang, Gelap, atau Ikuti Sistem (tersimpan otomatis) lewat tombol tema di header Dashboard dan Papan Tempel.
- Data tersimpan lokal di perangkat dengan kunci yang sama seperti versi web (`sketch-sticky-notes-v1`, `sketch-dashboard-v1`), ditambah preferensi tema (`sketch-theme-pref-v1`).

## 📁 Struktur Proyek

```
sketch-sticky-notes/
├── shared/
│   └── core.js                # SATU sumber logika & data untuk semua platform
├── web/
│   ├── index.html             # UI web (memuat ../shared/core.js)
│   ├── serve.pyw              # Web server lokal (127.0.0.1:8765, melayani root repo)
│   ├── host-web.ps1           # Jalankan server + buka mode aplikasi Chrome/Edge
│   └── Buka Versi Web.bat     # Pemanggil host-web.ps1 (Windows)
├── desktop/                   # Versi desktop (Electron overlay)
│   ├── main.js                # Jendela transparan always-on-top + IPC
│   ├── preload.js             # Klik-tembus, tombol minimize/restore down/keluar, data awal
│   ├── package.json
│   └── package-lock.json
├── mobile/                    # Versi mobile (Expo / Expo Go)
│   ├── App.js                 # Root: muat font, simpan data, navigasi papan <-> dashboard
│   ├── app.json               # Konfigurasi Expo (ikon, splash, dll.)
│   ├── index.js               # registerRootComponent
│   ├── metro.config.js        # watchFolders ke ../shared agar bisa import core.js
│   ├── assets/                # Ikon aplikasi & brand
│   └── src/
│       ├── components/        # Board, StickyNote, Dashboard, HomeOverview, PagesPanel, PageEditor, ThemeModal, PromptModal
│       ├── data.js            # Wrapper tipis -> shared/core.js
│       ├── storage.js         # AsyncStorage (kunci dari shared/core.js + preferensi tema)
│       ├── editorHtml.js      # Dokumen WebView editor rich-text (mengikuti tema)
│       ├── ThemeContext.js    # Context tema aktif (terang/gelap)
│       └── theme.js           # Palet tema terang & gelap, font Caveat, bayangan sketsa
├── package.json               # Skrip npm akar untuk web, desktop, dan mobile
├── app-icon.ico / app-icon*.png
├── LICENSE
└── README.md
```

## 🚀 Cara Menjalankan

Dari root repo, instal dependensi platform yang diinginkan:

```bash
npm run install:desktop
npm run install:mobile
```

### Versi Web
Cara termudah: buka langsung `web/index.html` di browser.

Atau jalankan hosting lokal (Windows) dengan klik dua kali `web/Buka Versi Web.bat`, atau dari root:

```powershell
npm run web
# atau: py -3 web\serve.pyw
```

Lalu buka `http://127.0.0.1:8765/web/index.html`. `host-web.ps1` menjalankan server tersebut lalu membuka Chrome/Edge dalam mode aplikasi.

### Versi Desktop (Electron)
```bash
npm run desktop
# atau manual: cd desktop && npm install && npm start
```

### Membuat Installer Windows (untuk dibagikan ke pihak lain)

```bash
npm run build:desktop
# atau: cd desktop && npm run dist
```

Hasil build ada di `desktop/dist/`:

- **`Sketch-Sticky-Notes-Setup-1.2.0.exe`** — installer Windows (x64). Bisa di-install per pengguna tanpa hak admin, membuat shortcut Desktop & Start Menu, dan punya uninstaller.
- **`Sketch-Sticky-Notes-Portable-1.2.0.exe`** — versi portabel, cukup dijalankan langsung tanpa install.
- `win-unpacked/` — aplikasi hasil unpack (untuk pengecekan).

Installer bersifat **self-contained** (tidak perlu Node.js, Python, atau internet). Karena belum ditandatangani dengan sertifikat code-signing berbayar, Windows SmartScreen mungkin menampilkan peringatan *"Windows protected your PC"* — pengguna cukup memilih **More info → Run anyway**. Data tetap tersimpan lokal di `%APPDATA%\SketchStickyNotes\electron-data`.

Jika binary Electron belum terunduh setelah `npm install`:

```bash
cd desktop
node .\node_modules\electron\install.js
npm start
```

### Versi Mobile (Expo Go)
Prasyarat: **Node.js** dan aplikasi **Expo Go** terbaru di ponsel (Play Store / App Store).

```bash
npm run mobile
# atau manual: cd mobile && npm install && npm start
```

Lalu pindai QR code yang muncul di terminal memakai aplikasi **Expo Go** (Android: menu *Scan QR code*; iOS: aplikasi Kamera). Pastikan ponsel dan komputer berada di jaringan Wi-Fi yang sama.

Jika jaringan berbeda / QR tidak bisa terhubung:

```bash
npm run mobile:tunnel
```

Catatan:
- Proyek memakai **Expo SDK 58**; pastikan Expo Go di ponsel sudah versi terbaru.
- Di folder `mobile/`, `npm run android` / `npm run ios` juga tersedia jika emulator/simulator terpasang.

## 🔗 Berbagi Logika (shared/core.js)

| Bagian | Isi |
|---|---|
| `STORAGE_KEYS` | `sketch-sticky-notes-v1`, `sketch-dashboard-v1`, `sketch-theme-pref-v1`, `sketch-appearance-v1` |
| `THEME_PRESETS`, `FONT_FAMILIES`, `FONT_WEIGHTS`, `defaultAppearance`, `normalizeAppearance` | Data & helper tema warna serta pengaturan font web/desktop |
| `NOTE_COLORS`, `SEC_COLORS`, `NOTE_INK` | Palet warna catatan, bagian, dan tinta |
| `HOME`, `BOARD`, `CHECKLIST_HTML` | Konstanta dashboard & snippet checklist editor |
| `uid`, `escHtml`, `htmlToText`, `fmtDate`, `wordCount`, `pagePreview`, `pageToStickyText` | Helper teks & format |
| `defaultNotes`, `defaultDashState`, `normalizeDashState`, `createPageNote`, `randomNoteColor`, `randomRotation` | Data awal & normalisasi state |

Cara pemakaian:
- **Web/desktop**: `core.js` dimuat sebagai script biasa sebelum script utama `web/index.html`, lalu tersedia di `window.SketchCore`.
- **Mobile**: `core.js` di-import lewat `metro.config.js` (`watchFolders: ['../shared']`). File `mobile/src/data.js`, `storage.js`, dan `theme.js` hanya menjadi wrapper tipis ke inti bersama.

## 💾 Penyimpanan Data

Semua data disimpan lokal di perangkat (tanpa server/internet):

| Data | Versi Web | Versi Desktop | Versi Mobile |
|---|---|---|---|
| Sticky notes (`sketch-sticky-notes-v1`) | `localStorage` browser | `%APPDATA%\SketchStickyNotes\electron-data` | `AsyncStorage` perangkat |
| Dashboard (`sketch-dashboard-v1`) | `localStorage` browser | sama seperti di atas | `AsyncStorage` perangkat |
| Tema & font (`sketch-appearance-v1`) | `localStorage` browser | `%APPDATA%\SketchStickyNotes\electron-data` | – |
| Preferensi tema (`sketch-theme-pref-v1`) | – | – | `AsyncStorage` perangkat |

> Semua platform memakai kunci & struktur data yang sama, sehingga format catatan/halaman kompatibel.

## 📝 Lisensi

MIT
