/// <reference types="vite/client" />
import type { HandshakeResult, SystemTick } from '../../shared/ipc'

declare global {
  interface Window {
    juloom: {
      handshake: () => Promise<HandshakeResult>
      onSystemTick: (listener: (tick: SystemTick) => void) => () => void
    }
  }
}
