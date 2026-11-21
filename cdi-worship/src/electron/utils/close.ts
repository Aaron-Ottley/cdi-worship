import { app, ipcMain, powerSaveBlocker } from "electron"
import { mainWindow, powerSaveBlockerId, resetMainWindow } from ".."
import { Main } from "../../types/IPC/Main"
import { ToMain } from "../../types/IPC/ToMain"
import { sendMain, sendToMain } from "../IPC/main"
import { NdiReceiver } from "../ndi/NdiReceiver"
import { OutputHelper } from "../output/OutputHelper"
import { closeServers } from "../servers"
import { stopApiListener } from "./api"
import { stopMidi } from "./midi"

export let dialogClose = false // is unsaved
export function callClose(e: Electron.Event) {
    if (dialogClose) return
    e.preventDefault()

    sendMain(Main.CLOSE, false)

    // WHY: the red X only asks the interface to close. If the interface is blank, crashed or frozen it never
    // answers, so the window can't be closed. Check it is alive; if not, quit anyway so nobody has to force-quit.
    if (!mainWindow || mainWindow.isDestroyed()) {
        exitApp()
        return
    }
    const alive = Promise.race([
        mainWindow.webContents.executeJavaScript("true").then(() => true),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2500))
    ]).catch(() => false)
    alive.then((ok) => {
        if (!ok) {
            console.warn("Interface not responding, closing anyway")
            exitApp()
        }
    })
}

export function saveAndClose() {
    sendMain(Main.CLOSE, true)
}

export async function exitApp() {
    console.info("Closing app!")

    dialogClose = false

    await OutputHelper.Lifecycle.closeAllOutputs()
    NdiReceiver.stopReceiversNDI()

    closeServers()
    stopApiListener()

    stopMidi()

    // relaunch does not work very well as it launched new processes
    // if (!isProd) {
    //     console.log("Dev mode active - Relaunching...")
    //     app.relaunch()
    // } else {
    // this has to be called to actually remove the process!
    // https://stackoverflow.com/a/43520274
    mainWindow?.removeAllListeners("close")
    ipcMain.removeAllListeners()
    // }

    resetMainWindow()

    if (powerSaveBlockerId !== null) {
        powerSaveBlocker.stop(powerSaveBlockerId)
    }

    try {
        app.quit()

        // shouldn't need to use exit!
        setTimeout(() => {
            app.exit()
        }, 500)
    } catch (err) {
        console.error("Failed closing app:", err)
    }
}

export function closeMain() {
    dialogClose = true
    mainWindow?.close()
}

// not in use currently - was used when custom data location changed previously
export function forceCloseApp() {
    sendToMain(ToMain.ALERT, "actions.closing")
    // let user read message and action finish
    setTimeout(exitApp, 2000)
}
