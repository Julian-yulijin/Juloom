import { useEffect, useState } from 'react'
import type { HandshakeResult, SystemTick } from '../../shared/ipc'

export default function App() {
  const [handshake, setHandshake] = useState<HandshakeResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState<SystemTick | null>(null)

  useEffect(() => {
    window.juloom
      .handshake()
      .then(setHandshake)
      .catch((cause: unknown) => setError(String(cause)))
  }, [])

  useEffect(() => {
    return window.juloom.onSystemTick((next) => {
      console.log(`[renderer] tick received #${next.sequence} at ${next.emittedAt}`)
      setTick(next)
    })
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
          <dt>数据库</dt>
          <dd>{handshake.databasePath}</dd>
          <dt>启动时已存事件</dt>
          <dd>{handshake.storedEventCount}</dd>
        </dl>
      ) : (
        <p className="pending">正在向主进程握手…</p>
      )}

      <section className="live">
        <h2>实时事件流</h2>
        {tick ? (
          <dl className="facts">
            <dt>事件序号</dt>
            <dd>{tick.sequence}</dd>
            <dt>事件时间</dt>
            <dd>{tick.emittedAt}</dd>
            <dt>库内事件总数</dt>
            <dd>{tick.storedEventCount}</dd>
          </dl>
        ) : (
          <p className="pending">等待主进程推送…</p>
        )}
      </section>
    </main>
  )
}
