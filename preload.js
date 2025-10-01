const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('native', {
  ping: () => 'pong'
});