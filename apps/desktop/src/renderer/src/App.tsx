import { useEffect, useState } from 'react'
import type { HandshakeResult } from '../../shared/ipc'

export default function App() {
  const [handshake, setHandshake] = useState<HandshakeResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.juloom
      .handshake()
      .then(setHandshake)
      .catch((cause: unknown) => setError(String(cause)))
  }, [])

  return (
    <main className="shell">
      <h1>Juloom</h1>
      {error ? <p className="error">{error}</p> : null}
      {handshake ? (
        <dl className="facts">
          <dt>应用</dt>
          <dd>{handshake.appName}</dd>
          <dt>Electron</dt>
          <dd>{handshake.electronVersion}</dd>
          <dt>主进程响应时间</dt>
          <dd>{handshake.respondedAt}</dd>
        </dl>
      ) : (
        <p className="pending">正在向主进程握手…</p>
      )}
    </main>
  )
}
