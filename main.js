const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const dotenv = require('dotenv');

dotenv.config();

let mainWindow = null;
let splashWindow = null;

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 620,
    height: 380,
    frame: false,
    transparent: true,
    resizable: false,
    show: false,
    icon: path.join(__dirname, 'build', 'icon.png')
  });

  splashWindow.loadFile(path.join(__dirname, 'build', 'splash.html'));
  splashWindow.once('ready-to-show', () => splashWindow.show());
}

function getWindowState() {
  const statePath = path.join(app.getPath('userData'), 'window-state.json');
  if (!fs.existsSync(statePath)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(statePath, 'utf8'));
  } catch (error) {
    return null;
  }
}

function saveWindowState(window) {
  if (!window) {
    return;
  }

  const bounds = window.getBounds();
  const state = {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    isMaximized: window.isMaximized()
  };

  const statePath = path.join(app.getPath('userData'), 'window-state.json');
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

function createMainWindow() {
  const savedState = getWindowState();
  const width = savedState?.width || 1280;
  const height = savedState?.height || 900;
  const x = savedState?.x;
  const y = savedState?.y;

  mainWindow = new BrowserWindow({
    x,
    y,
    width,
    height,
    minWidth: 1024,
    minHeight: 720,
    show: false,
    title: 'Juego de Multiplicación Educativo',
    backgroundColor: '#1e88e5',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: !app.isPackaged
    }
  });

  const startUrl = pathToFileURL(path.join(__dirname, 'index.html')).toString();
  mainWindow.loadURL(startUrl);

  mainWindow.once('ready-to-show', () => {
    if (savedState?.isMaximized) {
      mainWindow.maximize();
    }

    if (splashWindow) {
      splashWindow.destroy();
      splashWindow = null;
    }

    mainWindow.show();
  });

  mainWindow.on('close', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

ipcMain.handle('open-external', (_event, url) => {
  shell.openExternal(url);
  return true;
});

app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const blocked = /fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/i.test(details.url);
    if (blocked) {
      callback({ cancel: true });
      return;
    }

    callback({ cancel: false });
  });

  createSplashWindow();
  createMainWindow();

  setTimeout(() => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.destroy();
      splashWindow = null;
    }
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  }, 1800);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
