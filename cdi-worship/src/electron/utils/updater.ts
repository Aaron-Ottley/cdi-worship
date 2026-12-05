import { autoUpdater } from "electron-updater"
import { isProd } from ".."
import { sendToMain } from "../IPC/main"
import { ToMain } from "../../types/IPC/ToMain"

// WHY ask-first: a church PC must never restart by itself during a service. The app only tells the interface that a newer
// version exists; the operator decides ("Update now / Later"). Nothing is downloaded or installed until they say yes.
let ready = false

function setup() {
    if (ready) return
    ready = true
    autoUpdater.autoDownload = false
    autoUpdater.autoInstallOnAppQuit = false
    autoUpdater.on("update-available", (info) => sendToMain(ToMain.UPDATE_AVAILABLE, { version: info.version }))
    autoUpdater.on("update-downloaded", () => autoUpdater.quitAndInstall())
    autoUpdater.on("error", (err) => console.error("Auto-update error:", err?.message || err))
}

export default async function checkForUpdates() {
    // Unsigned Mac apps cannot self-update (macOS requires a signature), so only Windows and Linux check.
    if (!isProd || process.platform === "darwin") return

    try {
        setup()
        await autoUpdater.checkForUpdates()
    } catch (err) {
        console.error("Update check failed (offline or no release yet):", err)
    }
}

export function downloadUpdate() {
    autoUpdater.downloadUpdate().catch((err) => console.error("Update download failed:", err))
}
