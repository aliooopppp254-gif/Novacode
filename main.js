const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

let mainWindow;
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360, height: 860, minWidth: 980, minHeight: 640,
    backgroundColor: '#11151d',
    title: 'NovaCode',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('file:open', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [{ name: 'Code files', extensions: ['html','htm','css','js','json','py','txt','md','cpp','c','h'] }, { name: 'All files', extensions: ['*'] }]
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const filePath = result.filePaths[0];
  return { path: filePath, name: path.basename(filePath), content: fs.readFileSync(filePath, 'utf8') };
});
ipcMain.handle('file:save', async (_event, payload) => {
  let filePath = payload.path;
  if (!filePath) {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: payload.name || 'untitled.txt',
      filters: [{ name: 'All files', extensions: ['*'] }]
    });
    if (result.canceled || !result.filePath) return null;
    filePath = result.filePath;
  }
  fs.writeFileSync(filePath, payload.content, 'utf8');
  return { path: filePath, name: path.basename(filePath) };
});
ipcMain.handle('file:new-project-file', async () => {
  const result = await dialog.showSaveDialog(mainWindow, { defaultPath: 'index.html' });
  if (result.canceled || !result.filePath) return null;
  fs.writeFileSync(result.filePath, '', 'utf8');
  return { path: result.filePath, name: path.basename(result.filePath), content: '' };
});

ipcMain.handle('folder:open', async () => {
  const result = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
  if (result.canceled || !result.filePaths[0]) return null;
  const folder = result.filePaths[0];
  function walk(dir, depth) {
    if (depth > 4) return [];
    let entries = [];
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (item.name === 'node_modules' || item.name === '.git' || item.name === 'dist' || item.name === 'build') continue;
      const full = path.join(dir, item.name);
      if (item.isDirectory()) entries.push({ type: 'folder', name: item.name, path: full, children: walk(full, depth + 1) });
      else entries.push({ type: 'file', name: item.name, path: full });
    }
    return entries;
  }
  return { name: path.basename(folder), path: folder, entries: walk(folder, 0) };
});
ipcMain.handle('file:read-path', async (_event, filePath) => {
  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return null;
  return { path: filePath, name: path.basename(filePath), content: fs.readFileSync(filePath, 'utf8') };
});

ipcMain.handle('preview:html', async (_event, html) => {
  const preview = new BrowserWindow({ width: 1050, height: 760, title: 'NovaCode Preview', webPreferences: { contextIsolation: true, nodeIntegration: false } });
  preview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  return true;
});
