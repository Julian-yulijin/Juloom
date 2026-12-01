/// <reference types="vite/client" />
import type { HandshakeResult } from '../../shared/ipc'

declare global {
  interface Window {
    juloom: {
      handshake: () => Promise<HandshakeResult>
    }
  }
}
