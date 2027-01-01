const { app, BrowserWindow, Menu, dialog, net, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_SCHEME = 'goujian';
const APP_HOST = 'app';
const START_URL = `${APP_SCHEME}://${APP_HOST}/index.html`;
const WEBSITE_URL = 'https://anluoyunxing.github.io/vsepr-diagnosis-lab/';
const RELEASES_URL = 'https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/latest';
const PRODUCT_NAME = '构见 VSEPR 诊断器';

let mainWindow = null;
let distDir = null;

app.setName(PRODUCT_NAME);
if (process.platform === 'win32') app.setAppUserModelId('com.anluoyunxing.vsepr');

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

function openExternal(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      void shell.openExternal(parsed.toString());
    }
  } catch {
    // Ignore malformed or non-web URLs.
  }
}

/**
 * Serve the built Vite bundle over a real, secure app:// origin. A file://
 * origin cannot use history.replaceState in Chromium, which the hash router
 * relies on for canonical links.
 */
function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }

      const requestUrl = new URL(request.url);
      if (requestUrl.host !== APP_HOST) {
        return new Response('Not Found', { status: 404 });
      }

      let relativePath;
      try {
        relativePath = decodeURIComponent(requestUrl.pathname);
      } catch {
        return new Response('Bad Request', { status: 400 });
      }

      if (!relativePath || relativePath === '/') relativePath = '/index.html';

      const resolvedPath = path.resolve(distDir, `.${relativePath}`);
      const distPrefix = distDir.endsWith(path.sep) ? distDir : `${distDir}${path.sep}`;
      if (resolvedPath !== distDir && !resolvedPath.startsWith(distPrefix)) {
        return new Response('Forbidden', { status: 403 });
      }
      if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
        return new Response('Not Found', { status: 404 });
      }

      return await net.fetch(pathToFileURL(resolvedPath).toString());
    } catch (error) {
      console.error('[goujian] Failed to serve a local app resource:', error);
      return new Response('Not Found', { status: 404 });
    }
  });
}

function createWindow() {
  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'icon.ico')
    : path.join(app.getAppPath(), 'build', 'icon.ico');

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 920,
    minWidth: 900,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f3f0e6',
    title: PRODUCT_NAME,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow?.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith(`${APP_SCHEME}://${APP_HOST}/`)) return;
    event.preventDefault();
    openExternal(url);
  });

  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());

  mainWindow.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      if (!isMainFrame) return;
      console.error('[goujian] Main frame failed to load:', errorCode, errorDescription, validatedURL);
      dialog.showErrorBox(
        '页面加载失败',
        `构见无法加载本地页面（${errorCode}：${errorDescription}）。\n请重新安装软件，或前往发布页下载最新版。`,
      );
    },
  );

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  void mainWindow.loadURL(START_URL);
}

function goHome() {
  if (!mainWindow) return;
  void mainWindow.webContents.executeJavaScript("window.location.hash = '#/';").catch(() => undefined);
}

function showAbout() {
  if (!mainWindow) return;
  void dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: '关于构见',
    message: '构见 · 分子结构 VSEPR 诊断器',
    detail: `桌面版 v${app.getVersion()}\n把分子转过来看。\n\n模型、3D 视图与题库均可离线使用。`,
    buttons: ['好的'],
  });
}

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        { label: '返回学习总览', accelerator: 'CmdOrCtrl+Shift+H', click: goHome },
        { type: 'separator' },
        { role: 'quit', label: '退出' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'togglefullscreen', label: '切换全屏' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
      ],
    },
    {
      label: '帮助',
      submenu: [
        { label: '访问在线版', click: () => openExternal(WEBSITE_URL) },
        { label: '查看并下载最新版', click: () => openExternal(RELEASES_URL) },
        { type: 'separator' },
        { label: '关于构见', click: showAbout },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  app
    .whenReady()
    .then(() => {
      distDir = path.join(app.getAppPath(), 'dist');
      registerAppProtocol();
      createMenu();
      createWindow();
    })
    .catch((error) => {
      console.error('[goujian] Failed to start:', error);
      dialog.showErrorBox('启动失败', `构见无法启动：${error.message ?? error}`);
      app.quit();
    });
}
