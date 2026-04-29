import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { ToMain, ToDisplay, QueryMain } from '../shared/ipc'

/**
 * Typed IPC API exposed to the renderer via contextBridge.
 * Three methods only — keeps the security surface minimal.
 *
 * - send: fire-and-forget command (operator → main)
 * - invoke: request/response query (operator ↔ main)
 * - on: subscribe to broadcast (main → audience/confidence)
 */
const cdiApi = {
  send: (channel: ToMain, data?: unknown) => ipcRenderer.send(channel, data),

  invoke: <T = unknown>(channel: QueryMain, data?: unknown): Promise<T> =>
    ipcRenderer.invoke(channel, data),

  on: (channel: ToDisplay, handler: (data: unknown) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: unknown): void => handler(data)
    ipcRenderer.on(channel, listener)
    // Returns an unsubscribe function so React effects can clean up.
    return () => ipcRenderer.removeListener(channel, listener)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('cdi', cdiApi)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore — fallback for non-isolated contexts (dev only)
  window.electron = electronAPI
  // @ts-ignore
  window.cdi = cdiApi
}

export type CDIApi = typeof cdiApi
