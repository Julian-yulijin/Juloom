import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannel, type HandshakeResult } from '../shared/ipc'

const api = {
  handshake: (): Promise<HandshakeResult> => ipcRenderer.invoke(IpcChannel.Handshake)
}

contextBridge.exposeInMainWorld('juloom', api)
