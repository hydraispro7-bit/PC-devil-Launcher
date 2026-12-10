const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const { Client } = require('minecraft-launcher-core');
const { Auth } = require('msmc');

let mainWindow;
const launcher = new Client();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 740,
    minWidth: 1024,
    minHeight: 650,
    frame: false,
    transparent: false,
    backgroundColor: '#0A0A0D',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

// Custom Window Controls
ipcMain.on('window-control', (_event, action) => {
  if (!mainWindow) return;
  if (action === 'minimize') mainWindow.minimize();
  if (action === 'maximize') mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
  if (action === 'close') mainWindow.close();
});

// Detect Installed Windows Java Runtimes (JDK 8, 17, 21)
ipcMain.handle('detect-java', () => {
  const found = [];
  const searchDirs = [
    'C:\\Program Files\\Java',
    'C:\\Program Files\\Eclipse Adoptium',
    'C:\\Program Files\\Microsoft',
    'C:\\Program Files\\Zulu'
  ];

  searchDirs.forEach((baseDir) => {
    if (fs.existsSync(baseDir)) {
      fs.readdirSync(baseDir).forEach((folder) => {
        const javawPath = path.join(baseDir, folder, 'bin', 'javaw.exe');
        if (fs.existsSync(javawPath)) {
          found.push({ name: folder, path: javawPath });
        }
      });
    }
  });

  if (found.length === 0) {
    found.push({ name: 'System Default (javaw)', path: 'javaw' });
  }
  return found;
});

// Microsoft OAuth Login
ipcMain.handle('login-microsoft', async () => {
  try {
    const authManager = new Auth('select_account');
    const xboxManager = await authManager.launch('electron');
    const token = await xboxManager.getMinecraft();
    return { success: true, profile: token.mclc() };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Launch Minecraft Java Edition
ipcMain.handle('launch-game', async (_event, config) => {
  const rootDir = path.join(app.getPath('appData'), '.devil-launcher');
  if (!fs.existsSync(rootDir)) fs.mkdirSync(rootDir, { recursive: true });

  const authProfile = config.accountType === 'microsoft' && config.msAuth
    ? config.msAuth
    : {
        access_token: '0',
        client_token: '0',
        uuid: '00000000-0000-0000-0000-000000000000',
        name: config.username || 'TheDevilOP',
        user_properties: {}
      };

  const opts = {
    authorization: authProfile,
    root: rootDir,
    version: {
      number: config.version || '1.21.11',
      type: 'release',
      custom: config.loader !== 'Vanilla' ? `${config.loader}-${config.version}` : undefined
    },
    memory: {
      max: `${config.ram}M`,
      min: '1024M'
    },
    javaPath: config.javaPath || 'javaw'
  };

  launcher.on('progress', (e) => {
    mainWindow.webContents.send('launch-progress', {
      type: e.type,
      percent: Math.round((e.task / e.total) * 100)
    });
  });

  launcher.on('data', (e) => console.log('[MC]', e));

  try {
    await launcher.launch(opts);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});