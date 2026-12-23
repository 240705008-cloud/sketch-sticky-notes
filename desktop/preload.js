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

// ---------- state klik-tembus & mode jendela ----------
let ignoring = true; // main process memulai dengan ignore = true
let pointerDown = false;
let restoredMode = false;
let latestWindowState = null;
let lastX = -1, lastY = -1;
const restoreButtons = [];

ipcRenderer.on('window-state', (_e, state) => {
  latestWindowState = state || null;
  restoredMode = !!(state && state.restored);
  if (state && typeof state.ignoring === 'boolean') ignoring = state.ignoring;
  applyWindowMode();
});

function setIgnore(value) {
  if (restoredMode) value = false;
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
  // di mode jendela (restore down) seluruh jendela interaktif
  if (restoredMode) return true;
  // saat dashboard, modal pengaturan, atau dialog terbuka, seluruh jendela interaktif
  if (dashboardOpen() || appearanceOpen() || dialogOpen()) return true;
  const el = document.elementFromPoint(x, y);
  if (!el || !el.closest) return false;
  return !!el.closest('#toolbar, .note, button, input, textarea, select, a, label, [role="button"], [contenteditable="true"]');
}

function updateAt(x, y) {
  if (restoredMode || pointerDown) {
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
  lastX = e.clientX;
  lastY = e.clientY;
  setIgnore(!isOverUI(e.clientX, e.clientY));
}

// Skala catatan di mode jendela agar semua catatan tetap terlihat
function applyBoardScale() {
  const root = document.documentElement;
  if (!root) return;
  if (!restoredMode) {
    root.style.removeProperty('--win-scale');
    root.style.removeProperty('--full-w');
    root.style.removeProperty('--full-h');
    window.__sketchBoardScale = null;
    window.__sketchFullWidth = null;
    window.__sketchFullHeight = null;
    return;
  }
  const full = (latestWindowState && latestWindowState.fullBounds) ||
    { width: (typeof screen !== 'undefined' && screen.availWidth) || window.innerWidth,
      height: (typeof screen !== 'undefined' && screen.availHeight) || window.innerHeight };
  const fw = Math.max(1, full.width);
  const fh = Math.max(1, full.height);
  const scale = Math.max(0.3, Math.min(1, window.innerWidth / fw, window.innerHeight / fh));
  root.style.setProperty('--full-w', fw + 'px');
  root.style.setProperty('--full-h', fh + 'px');
  root.style.setProperty('--win-scale', String(scale));
  window.__sketchBoardScale = scale;
  window.__sketchFullWidth = fw;
  window.__sketchFullHeight = fh;
}

function updateRestoreButtons() {
  restoreButtons.forEach(btn => {
    btn.textContent = restoredMode ? '□' : '❐';
    btn.title = restoredMode
      ? 'Maximize — kembalikan ke layar penuh'
      : 'Restore Down — perkecil jendela';
    btn.setAttribute('aria-label', restoredMode ? 'Maximize' : 'Restore Down');
  });
}

function applyWindowMode() {
  const root = document.documentElement;
  if (!root) return;
  root.classList.toggle('win-restored', restoredMode);
  applyBoardScale();
  updateRestoreButtons();
  updateAt(lastX, lastY);
}

function makeWindowButton(baseClass, text, title, ariaLabel, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = (baseClass ? baseClass + ' ' : '') + 'overlay-win';
  btn.textContent = text;
  btn.title = title;
  btn.setAttribute('aria-label', ariaLabel);
  btn.addEventListener('click', e => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function addWindowControls(container, baseClass) {
  if (!container) return;
  container.appendChild(makeWindowButton(baseClass, '—', 'Minimize — sembunyikan ke taskbar', 'Minimize', () => {
    ipcRenderer.send('win-minimize');
  }));
  const restoreBtn = makeWindowButton(baseClass, '❐', 'Restore Down — perkecil jendela', 'Restore Down', () => {
    ipcRenderer.send('win-toggle-restored');
  });
  restoreButtons.push(restoreBtn);
  container.appendChild(restoreBtn);
}

window.addEventListener('DOMContentLoaded', () => {
  // 1) latar transparan (tanpa grid) supaya menyatu dengan desktop
  const style = document.createElement('style');
  style.id = 'desktop-overlay-style';
  style.textContent = `
    html, body { background: transparent !important; }
    #board { background: transparent !important; }
    #toolbar .overlay-quit { background: #ffb3b3; margin-left: 4px; }
    #toolbar .overlay-win {
      min-width: 34px; padding: 6px 9px; margin-left: 4px;
      font-weight: 700; background: var(--surface, #fff); color: var(--ui-ink, #2b2620);
    }
    #dashOverlaySlot { display: inline-flex; gap: 8px; align-items: center; }
    .dash-top-btn.overlay-win { min-width: 36px; padding: 7px 10px; }

    /* ---- mode Restore Down: jendela biasa (bisa dipindah & diubah ukuran) ---- */
    html.win-restored, html.win-restored body { background: var(--paper, #fdf6e3) !important; }
    html.win-restored body {
      border-radius: 14px;
      box-shadow: inset 0 0 0 2px var(--border-strong, #2b2620);
    }
    html.win-restored #board {
      inset: auto; left: 0; top: 0;
      width: var(--full-w, 100vw); height: var(--full-h, 100vh);
      transform: scale(var(--win-scale, 1)); transform-origin: top left;
      background: var(--paper, #fdf6e3) !important;
    }
    html.win-restored #toolbar { -webkit-app-region: drag; top: 10px; }
    html.win-restored #toolbar button { -webkit-app-region: no-drag; }
    html.win-restored #dashTop { -webkit-app-region: drag; }
    html.win-restored #dashTop button,
    html.win-restored #dashTop input { -webkit-app-region: no-drag; }
  `;
  document.head.appendChild(style);

  // 2) tombol jendela (minimize & restore down) + tombol keluar aplikasi
  const quitHandler = () => ipcRenderer.send('quit-app');

  const toolbar = document.getElementById('toolbar');
  if (toolbar) {
    addWindowControls(toolbar, '');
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
    addWindowControls(dashSlot, 'dash-top-btn');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dash-top-btn';
    btn.textContent = '✕ Keluar';
    btn.title = 'Tutup aplikasi (catatan tetap tersimpan)';
    btn.addEventListener('click', quitHandler);
    dashSlot.appendChild(btn);
  }

  window.addEventListener('resize', applyBoardScale);
  applyWindowMode();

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
