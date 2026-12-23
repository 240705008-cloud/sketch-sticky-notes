// Preload untuk mode desktop (Electron overlay).
// - Menyembunyikan latar grid supaya catatan tampak menempel langsung di desktop
// - Menambah tombol "Keluar" di toolbar
// - Mengatur klik-tembus: hanya area catatan & toolbar yang menangkap mouse

const fs = require('fs');
const path = require('path');
const { ipcRenderer } = require('electron');
// Saat dikemas (app.asar) core.js ada di ./shared; saat dari repo di ../shared.
const corePath = path.join(__dirname, 'shared', 'core.js');
const { STORAGE_KEYS, uid } = require(fs.existsSync(corePath) ? corePath : path.join(__dirname, '..', 'shared', 'core.js'));

const STORAGE_KEY = STORAGE_KEYS.NOTES;

// ---------- data awal (kalau belum ada): posisi di sisi kanan layar ----------
try {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const sw = (typeof screen !== 'undefined' && screen.availWidth) ? screen.availWidth : 1920;
    const initial = [
      {
        id: uid(),
        x: Math.max(40, sw - 300),
        y: 90,
        rot: -2,
        color: '#ffe066',
        text: 'Target minggu ini:\n• Selesai revisi laporan\n• Olahraga 3x',
      },
      {
        id: uid(),
        x: Math.max(40, sw - 590),
        y: 175,
        rot: 2.5,
        color: '#a0c4ff',
        text: 'Hal penting: jangan lupa deadline hari Jumat!',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  }
} catch (err) {
  // biarkan halaman memakai data default-nya sendiri
}

// ---------- state klik-tembus ----------
let ignoring = true; // main process memulai dengan ignore = true
let pointerDown = false;

function setIgnore(value) {
  if (value === ignoring) return;
  ignoring = value;
  ipcRenderer.send('set-ignore-mouse-events', value);
}

function dashboardOpen() {
  const d = document.getElementById('dashboard');
  return !!(d && !d.classList.contains('hidden'));
}

function appearanceOpen() {
  const m = document.getElementById('appearanceModal');
  return !!(m && !m.classList.contains('hidden'));
}

function dialogOpen() {
  const d = document.getElementById('sketchDialog');
  return !!(d && !d.classList.contains('hidden'));
}

function isOverUI(x, y) {
  // saat dashboard, modal pengaturan, atau dialog terbuka, seluruh jendela interaktif
  if (dashboardOpen() || appearanceOpen() || dialogOpen()) return true;
  const el = document.elementFromPoint(x, y);
  if (!el || !el.closest) return false;
  return !!el.closest('#toolbar, .note, button, input, textarea, select, a, label, [role="button"], [contenteditable="true"]');
}

function updateAt(x, y) {
  if (pointerDown) {
    setIgnore(false);
    return;
  }
  if (x < 0 || y < 0) {
    setIgnore(true);
    return;
  }
  setIgnore(!isOverUI(x, y));
}

function onMove(e) {
  setIgnore(!isOverUI(e.clientX, e.clientY));
}

window.addEventListener('DOMContentLoaded', () => {
  // 1) latar transparan (tanpa grid) supaya menyatu dengan desktop
  const style = document.createElement('style');
  style.id = 'desktop-overlay-style';
  style.textContent = `
    html, body { background: transparent !important; }
    #board { background: transparent !important; }
    #toolbar .overlay-quit { background: #ffb3b3; margin-left: 4px; }
  `;
  document.head.appendChild(style);

  // 2) tombol keluar aplikasi (di toolbar papan & di top bar dashboard)
  const quitHandler = () => ipcRenderer.send('quit-app');

  const toolbar = document.getElementById('toolbar');
  if (toolbar) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'danger overlay-quit';
    btn.textContent = '✕ Keluar';
    btn.title = 'Tutup aplikasi (catatan tetap tersimpan)';
    btn.addEventListener('click', quitHandler);
    toolbar.appendChild(btn);
  }

  const dashSlot = document.getElementById('dashOverlaySlot');
  if (dashSlot) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dash-top-btn';
    btn.textContent = '✕ Keluar';
    btn.title = 'Tutup aplikasi (catatan tetap tersimpan)';
    btn.addEventListener('click', quitHandler);
    dashSlot.appendChild(btn);
  }

  // 3) pantau posisi mouse untuk mengatur klik-tembus
  window.addEventListener('mousemove', onMove, true);
  window.addEventListener('pointermove', onMove, true);

  window.addEventListener('mousedown', () => {
    pointerDown = true;
    setIgnore(false);
  }, true);

  window.addEventListener('mouseup', (e) => {
    pointerDown = false;
    updateAt(e.clientX, e.clientY);
  }, true);

  window.addEventListener('mouseleave', () => {
    if (!pointerDown) setIgnore(true);
  });

  window.addEventListener('blur', () => {
    pointerDown = false;
    setIgnore(true);
  });

  // 4) di desktop, mulai dari papan tempel (catatan menempel di desktop).
  //    Kalau dibuka dengan #dashboard (mis. untuk pratinjau), biarkan dashboard tampil.
  if (!location.hash.includes('dashboard') && typeof window.__sketchShowBoard === 'function') {
    window.__sketchShowBoard();
  }
});
