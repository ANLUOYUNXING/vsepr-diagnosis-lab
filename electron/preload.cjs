const { contextBridge } = require('electron');

// Read-only runtime flag for the bundled renderer. The website does not expose
// this bridge, so its download calls-to-action remain visible in normal browsers.
contextBridge.exposeInMainWorld('goujianDesktop', Object.freeze({ runtime: 'electron' }));
