import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

// Electron 二进制不随 npm 包分发，这里固定镜像后再单独下载
process.env.ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/'

function run(command, args, useShell) {
  console.log(`[setup] ${command} ${args.join(' ')}`)
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    env: process.env,
    shell: useShell
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

run('npm', ['install'], process.platform === 'win32')

const electronInstaller = join('node_modules', 'electron', 'install.js')
if (!existsSync(electronInstaller)) {
  console.error('[setup] 未找到 electron 安装脚本，依赖安装可能未完成')
  process.exit(1)
}

run(process.execPath, [electronInstaller], false)
console.log('[setup] 依赖与 Electron 二进制已就绪')
