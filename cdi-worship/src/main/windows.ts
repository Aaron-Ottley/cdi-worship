import { BrowserWindow, screen, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

const PRELOAD_PATH = join(__dirname, '../preload/index.js')

/**
 * Loads the renderer with a window-kind hash so App.tsx knows which app to render.
 * In dev: ELECTRON_RENDERER_URL is the Vite dev server.
 * In prod: file path to the built index.html.
 */
function loadRenderer(window: BrowserWindow, hash: string): void {
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    window.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#${hash}`)
  } else {
    window.loadFile(join(__dirname, '../renderer/index.html'), { hash })
  }
}

/** Operator Window — light mode, all controls. Shown on screen 1. */
export function createOperatorWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'CDI Worship — Operator',
    backgroundColor: '#FFFFFF',
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: PRELOAD_PATH,
      sandbox: false,
      contextIsolation: true
    }
  })

  window.on('ready-to-show', () => window.show())

  // External links open in default browser, never inside the app.
  window.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  loadRenderer(window, 'operator')
  return window
}

/**
 * Audience Window — dark mode, 1920×1080, no chrome, on the projector.
 * Auto-targets the first non-primary display if available.
 */
export function createAudienceWindow(): BrowserWindow {
  const displays = screen.getAllDisplays()
  const primary = screen.getPrimaryDisplay()
  const secondary = displays.find((d) => d.id !== primary.id) ?? primary

  const window = new BrowserWindow({
    x: secondary.bounds.x,
    y: secondary.bounds.y,
    width: 1920,
    height: 1080,
    show: false,
    frame: false,
    autoHideMenuBar: true,
    title: 'CDI Worship — Display',
    backgroundColor: '#0F1020',
    fullscreen: secondary.id !== primary.id, // Only fullscreen if a real second display exists
    webPreferences: {
      preload: PRELOAD_PATH,
      sandbox: false,
      contextIsolation: true
    }
  })

  window.on('ready-to-show', () => window.show())

  loadRenderer(window, 'audience')
  return window
}

/** Confidence Window — Phase 7 placeholder; mirrors audience + adds clock/notes. */
export function createConfidenceWindow(): BrowserWindow {
  const displays = screen.getAllDisplays()
  const primary = screen.getPrimaryDisplay()
  const tertiary = displays.find((d, i) => d.id !== primary.id && i >= 2) ?? primary

  const window = new BrowserWindow({
    x: tertiary.bounds.x,
    y: tertiary.bounds.y,
    width: 1920,
    height: 1080,
    show: false,
    frame: false,
    autoHideMenuBar: true,
    title: 'CDI Worship — Confidence',
    backgroundColor: '#0F1020',
    webPreferences: {
      preload: PRELOAD_PATH,
      sandbox: false,
      contextIsolation: true
    }
  })

  window.on('ready-to-show', () => window.show())
  loadRenderer(window, 'confidence')
  return window
}
