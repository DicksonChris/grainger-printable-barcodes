const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, 'favicon.ico'),
    title: 'Grainger Barcode Generator'
  });

  // Determine if we're in development based on environment variable or build folder existence
  const isDevMode = process.env.ELECTRON_IS_DEV === 'true';
  const buildPath = path.join(__dirname, '../build/index.html');
  const buildExists = fs.existsSync(buildPath);
  
  console.log('ELECTRON_IS_DEV:', process.env.ELECTRON_IS_DEV);
  console.log('Development mode:', isDevMode);
  console.log('Build exists:', buildExists);
  console.log('Build path:', buildPath);

  let startUrl;
  if (isDevMode && !buildExists) {
    startUrl = 'http://localhost:3000';
    console.log('Loading development server...');
  } else {
    startUrl = `file://${buildPath}`;
    console.log('Loading production build...');
  }
    
  console.log('Loading URL:', startUrl);

  mainWindow.loadURL(startUrl);

  // Remove menu bar in production
  if (!isDevMode) {
    mainWindow.setMenuBarVisibility(false);
  }

  // Open DevTools in development
  if (isDevMode) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});