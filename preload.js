const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('launcherAPI', {
  windowControl: (action) => ipcRenderer.send('window-control', action),
  detectJava: () => ipcRenderer.invoke('detect-java'),
  loginMicrosoft: () => ipcRenderer.invoke('login-microsoft'),
  launchGame: (config) => ipcRenderer.invoke('launch-game', config),
  onLaunchProgress: (callback) => ipcRenderer.on('launch-progress', (_e, data) => callback(data))
});