const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nova', {
  openFile: () => ipcRenderer.invoke('file:open'),
  openFolder: () => ipcRenderer.invoke('folder:open'),
  readPath: filePath => ipcRenderer.invoke('file:read-path', filePath),
  saveFile: payload => ipcRenderer.invoke('file:save', payload),
  newFile: () => ipcRenderer.invoke('file:new-project-file'),
  previewHtml: html => ipcRenderer.invoke('preview:html', html)
});
