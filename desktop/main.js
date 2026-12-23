// Sketch Sticky Notes - desktop overlay (Electron)
// Menampilkan UI web bersama (web/index.html + shared/core.js) sebagai lapisan
// transparan di atas desktop. Area kosong tembus klik; catatan & toolbar interaktif.

const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// Lokasi data aplikasi desktop (localStorage) - terpisah dari browser
app.setPath(
  'userData',
  path.join(app.getPath('appData'), 'SketchStickyNotes', 'electron-data')
);

let win = null;
let restoredDown = false;
let workAreaBounds = null;

// Saat dikemas (electron-builder), file web/ dan shared/ berada di dalam app.asar
// tepat di samping main.js. Saat dijalankan dari repo (npm start), keduanya ada
// di folder induk (root repo).
const baseDir = app.isPackaged ? __dirname : path.join(__dirname, '..');

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();
  workAreaBounds = { x: workArea.x, y: workArea.y, width: workArea.width, height: workArea.height };

  win = new BrowserWindow({
    x: workArea.x,
    y: workArea.y,
    width: workArea.width,
    height: workArea.height,
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: true,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    show: false,
    backgroundColor: '#00000000',
    title: 'Sketch Sticky Notes',
    icon: path.join(baseDir, 'app-icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: false,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });

  // Tetap di atas semua jendela (termasuk saat aplikasi lain di-maximize)
  win.setAlwaysOnTop(true, 'screen-saver');

  const htmlFile = path.join(baseDir, 'web', 'index.html');
  const openDashboard = process.argv.includes('--open-dashboard');
  win.loadURL(pathToFileURL(htmlFile).href + (openDashboard ? '#dashboard' : ''));

  win.once('ready-to-show', () => {
    win.showInactive();
    // awalnya tembus klik; preload akan mengaktifkan saat kursor di atas catatan/toolbar
    win.setIgnoreMouseEvents(true, { forward: true });
  });

  win.webContents.on('did-finish-load', sendWindowState);

  // Kembali dari minimize (klik ikon di taskbar): pulihkan mode klik-tembus / jendela
  win.on('restore', () => {
    if (!win || win.isDestroyed()) return;
    win.setIgnoreMouseEvents(restoredDown ? false : true, { forward: !restoredDown });
    sendWindowState();
  });

  win.on('closed', () => {
    win = null;
    restoredDown = false;
  });
}

function sendWindowState() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('window-state', {
    restored: restoredDown,
    ignoring: restoredDown ? false : true,
    fullBounds: workAreaBounds,
  });
}

// Restore Down: ubah overlay layar penuh menjadi jendela kecil di tengah layar
// (bisa dipindah & diubah ukurannya), lalu kembalikan ke layar penuh.
function toggleRestoreDown() {
  if (!win || win.isDestroyed() || !workAreaBounds) return;
  if (!restoredDown) {
    restoredDown = true;
    const wa = workAreaBounds;
    const w = Math.min(wa.width - 60, Math.max(760, Math.min(1180, Math.round(wa.width * 0.72))));
    const h = Math.min(wa.height - 60, Math.max(520, Math.min(780, Math.round(wa.height * 0.72))));
    win.setResizable(true);
    win.setMovable(true);
    win.setBounds({
      x: Math.round(wa.x + (wa.width - w) / 2),
      y: Math.round(wa.y + (wa.height - h) / 2),
      width: w,
      height: h,
    });
    win.setIgnoreMouseEvents(false);
  } else {
    restoredDown = false;
    win.setResizable(false);
    win.setMovable(false);
    win.setBounds(workAreaBounds);
    win.setIgnoreMouseEvents(true, { forward: true });
  }
  sendWindowState();
}

ipcMain.on('set-ignore-mouse-events', (_event, ignore) => {
  if (!win || win.isDestroyed()) return;
  if (ignore) {
    win.setIgnoreMouseEvents(true, { forward: true });
  } else {
    win.setIgnoreMouseEvents(false);
  }
});

ipcMain.on('quit-app', () => {
  app.quit();
});

ipcMain.on('win-minimize', () => {
  if (!win || win.isDestroyed()) return;
  win.minimize();
});

ipcMain.on('win-toggle-restored', () => {
  toggleRestoreDown();
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.showInactive();
  });

  app.whenReady().then(() => {
    createWindow();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
