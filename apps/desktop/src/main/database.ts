import { DatabaseSync } from 'node:sqlite'

// 本版本只验证「写入 → 关闭 → 重开 → 读取」这条最小链路
export class EventStore {
  private readonly database: DatabaseSync

  constructor(filePath: string) {
    this.database = new DatabaseSync(filePath)
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS system_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `)
  }

  append(kind: string, payload: string, createdAt: string): number {
    this.database
      .prepare('INSERT INTO system_events (kind, payload, created_at) VALUES (?, ?, ?)')
      .run(kind, payload, createdAt)
    return this.count()
  }

  count(): number {
    const row = this.database.prepare('SELECT COUNT(*) AS total FROM system_events').get()
    return Number(row?.['total'] ?? 0)
  }

  close(): void {
    this.database.close()
  }
}
