import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { createOperatorWindow, createAudienceWindow } from './windows'
import { ToMain, ToDisplay, QueryMain } from '../shared/ipc'
import type { DisplayState } from '../shared/ipc'

/** Window registry — kept here so IPC handlers can broadcast to them. */
let operatorWindow: BrowserWindow | null = null
let audienceWindow: BrowserWindow | null = null
let confidenceWindow: BrowserWindow | null = null

/** Authoritative display state, tracked in main. Renderer windows are pure projections. */
let currentDisplayState: DisplayState = {
  status: 'blank',
  content: null,
  background: null,
  transition: { type: 'fade', durationMs: 250 },
  ccli: null
}

function broadcastDisplay(state: DisplayState): void {
  audienceWindow?.webContents.send(ToDisplay.DISPLAY_UPDATE, state)
  confidenceWindow?.webContents.send(ToDisplay.DISPLAY_UPDATE, state)
}

function registerIpcHandlers(): void {
  // Legacy ping kept from scaffold — useful smoke test.
  ipcMain.on('ping', () => console.log('pong'))

  // Query handlers (request/response).
  ipcMain.handle(QueryMain.PING, () => 'pong')
  ipcMain.handle(QueryMain.SCREENS_LIST, () => screen.getAllDisplays())
  ipcMain.handle(QueryMain.SETTINGS_GET, () => ({}))

  // Command handlers (fire-and-forget from operator).
  ipcMain.on(ToMain.SLIDE_CHANGE, (_event, payload: DisplayState) => {
    currentDisplayState = payload
    broadcastDisplay(currentDisplayState)
  })

  ipcMain.on(ToMain.SLIDE_BLANK, () => {
    currentDisplayState = { ...currentDisplayState, status: 'blank', content: null }
    broadcastDisplay(currentDisplayState)
  })

  ipcMain.on(ToMain.SLIDE_LOGO, () => {
    currentDisplayState = { ...currentDisplayState, status: 'logo', content: null }
    broadcastDisplay(currentDisplayState)
  })

  ipcMain.on(ToMain.APP_QUIT, () => app.quit())
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('org.championdynamics.worship')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerIpcHandlers()

  operatorWindow = createOperatorWindow()
  audienceWindow = createAudienceWindow()

  operatorWindow.on('closed', () => {
    operatorWindow = null
  })
  audienceWindow.on('closed', () => {
    audienceWindow = null
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      operatorWindow = createOperatorWindow()
      audienceWindow = createAudienceWindow()
    }
  })
})

// Quit on all-windows-closed except macOS (standard convention).
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Suppress unused warning — intentionally retained for future Phase 7 wiring.
void confidenceWindow
