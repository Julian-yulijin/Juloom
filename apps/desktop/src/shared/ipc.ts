export interface HandshakeResult {
  appName: string
  electronVersion: string
  respondedAt: string
  databasePath: string
  storedEventCount: number
}

export interface SystemTick {
  sequence: number
  emittedAt: string
  storedEventCount: number
}

export const IpcChannel = {
  Handshake: 'app:handshake',
  SystemTick: 'system:tick'
} as const
