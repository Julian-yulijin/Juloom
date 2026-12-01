export interface HandshakeResult {
  appName: string
  electronVersion: string
  respondedAt: string
}

export interface SystemTick {
  sequence: number
  emittedAt: string
}

export const IpcChannel = {
  Handshake: 'app:handshake',
  SystemTick: 'system:tick'
} as const
