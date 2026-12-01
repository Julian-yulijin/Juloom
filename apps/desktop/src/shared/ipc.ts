export interface HandshakeResult {
  appName: string
  electronVersion: string
  respondedAt: string
}

export const IpcChannel = {
  Handshake: 'app:handshake'
} as const
