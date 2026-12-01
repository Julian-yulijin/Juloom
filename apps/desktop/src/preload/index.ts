import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { IpcChannel, type HandshakeResult, type SystemTick } from '../shared/ipc'

const api = {
  handshake: (): Promise<HandshakeResult> => ipcRenderer.invoke(IpcChannel.Handshake),
  onSystemTick: (listener: (tick: SystemTick) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, tick: SystemTick): void => listener(tick)
    ipcRenderer.on(IpcChannel.SystemTick, handler)
    return () => {
      ipcRenderer.removeListener(IpcChannel.SystemTick, handler)
    }
  }
}

contextBridge.exposeInMainWorld('juloom', api)
