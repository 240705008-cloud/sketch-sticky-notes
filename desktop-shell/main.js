// Sketch Sticky Notes - desktop overlay (Electron)
// Menampilkan file HTML yang SAMA dengan versi web, sebagai lapisan transparan
// di atas desktop. Area kosong tembus klik; catatan & toolbar tetap interaktif.

const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// Lokasi data aplikasi desktop (localStorage) - terpisah dari browser
app.setPath(
  'userData',
  path.join(app.getPath('appData'), 'SketchStickyNotes', 'electron-data')
);

let win = null;

function createWindow() {
  const { workArea } = screen.getPrimaryDisplay();

  win = new BrowserWindow({
    x: workArea.x,
    y: workArea.y,
    width: workArea.width,
    height: workArea.height,
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#00000000',
    title: 'Sketch Sticky Notes',
    icon: path.join(__dirname, '..', 'app-icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'overlay-preload.js'),
      contextIsolation: false,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });

  // Tetap di atas semua jendela (termasuk saat aplikasi lain di-maximize)
  win.setAlwaysOnTop(true, 'screen-saver');

  const htmlFile = path.join(__dirname, '..', 'sticky-notes-target.html');
  const openDashboard = process.argv.includes('--open-dashboard');
  win.loadURL(pathToFileURL(htmlFile).href + (openDashboard ? '#dashboard' : ''));

  win.once('ready-to-show', () => {
    win.showInactive();
    // awalnya tembus klik; preload akan mengaktifkan saat kursor di atas catatan/toolbar
    win.setIgnoreMouseEvents(true, { forward: true });
  });

  win.on('closed', () => {
    win = null;
  });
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

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) win.showInactive();
  });

  app.whenReady().then(() => {
    createWindow();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
