import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'node:path'
import { IpcChannel, type HandshakeResult, type SystemTick } from '../shared/ipc'

const APP_NAME = 'Juloom'
const TICK_INTERVAL_MS = 1000

app.setName(APP_NAME)

let mainWindow: BrowserWindow | null = null
let tickTimer: NodeJS.Timeout | null = null
let tickSequence = 0

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1100,
    height: 720,
    show: false,
    title: APP_NAME,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow = window
  window.on('closed', () => {
    if (mainWindow === window) {
      mainWindow = null
    }
  })

  window.on('ready-to-show', () => {
    window.show()
  })

  // 渲染进程的 console 默认只在 DevTools 可见，这里转发到主进程输出，便于自动化取证
  window.webContents.on('console-message', (event) => {
    console.log(`[renderer] ${event.message}`)
  })

  const devServerUrl = process.env['ELECTRON_RENDERER_URL']
  if (devServerUrl) {
    void window.loadURL(devServerUrl)
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function publishTick(): void {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return
  }

  tickSequence += 1
  const tick: SystemTick = {
    sequence: tickSequence,
    emittedAt: new Date().toISOString()
  }
  mainWindow.webContents.send(IpcChannel.SystemTick, tick)
  console.log(`[main] tick #${tick.sequence} at ${tick.emittedAt}`)
}

function startTicking(): void {
  tickTimer = setInterval(publishTick, TICK_INTERVAL_MS)
}

function stopTicking(): void {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
    console.log('[main] tick timer stopped')
  }
}

app.whenReady().then(() => {
  ipcMain.handle(IpcChannel.Handshake, (): HandshakeResult => {
    const respondedAt = new Date().toISOString()
    console.log(`[main] handshake responded at ${respondedAt}`)
    return {
      appName: APP_NAME,
      electronVersion: process.versions.electron,
      respondedAt
    }
  })

  createWindow()
  startTicking()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('before-quit', () => {
  stopTicking()
  console.log('[main] shutting down')
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
