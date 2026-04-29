import { ElectronAPI } from '@electron-toolkit/preload'
import type { CDIApi } from './index'

declare global {
  interface Window {
    electron: ElectronAPI
    cdi: CDIApi
  }
}
