# 开发日志

本文件是 AI Collaboration Desktop 项目的权威工作记录。任何接手的 LLM 或开发者应先阅读顶部「当前状态」，再按需查阅历史条目。

## 维护规则

- 每次阶段性工作结束后追加一条日志，最新条目放在最上方。
- 每次追加日志时同步更新顶部「当前状态」。
- 记录必须基于实际命令输出、修改和测试结果，不得使用「应该可以」「理论上完成」「预计没有问题」。
- 必须按**执行发生的先后顺序**记录每一个步骤，包括只改一行的代码改动、失败的尝试和事后被撤销的操作。
- 代码全文由 Git 保存并以提交哈希索引；本文件记录「改了什么文件、为什么改、结果如何」，不重复粘贴源码全文，避免日志与代码形成两份互相矛盾的真相。
- 不在本文件粘贴密钥、令牌或敏感信息。
- 详细技术决策写入 `docs/decisions/` 的 ADR，本文件只记录摘要和链接。

### 2026-12-01 规则修订说明

P0-T02 条目曾把 `README.md` 与 `.gitignore` 全文内联进编号列表，导致 Markdown 结构损坏（代码块被当作列表项、编号重置）。本次已改为摘要形式。被移除的全文内容与提交 `5ffa824` 中的文件内容完全一致，无信息丢失。

---

## 当前状态

| 项目 | 内容 |
| --- | --- |
| 当前 Phase | Phase 0 — 工程准备与技术验证 |
| 阶段状态 | IN_PROGRESS |
| 最近一次有效交付 | `4644d8f` feat(desktop)：最小桌面壳，可开窗并通过 IPC 从主进程取数 |
| 可运行版本 | `apps/desktop` 在 dev 模式下可运行（需在命令沙箱外执行 `npm run dev`） |
| 已完成验证 | 桌面端启动、进程间通信、类型检查、生产构建 |
| 未开始验证 | 数据持久化、Worker 接入、本地执行、协作闭环 |
| 已知阻断问题 | 无 |
| 已知环境注意事项 | 见 P0-T03「环境与工具链结论」 |

---

## 日志条目

### 2026-12-01 · P0-T03 · 最小桌面壳与 IPC 握手验证

**阶段**：Phase 0 — 工程准备与技术验证
**本轮目标**：一个自建的 Electron 窗口能打开，并证明界面能通过 IPC 从主进程取到数据。
**本轮明确不做**：数据库、Worker、路由、样式体系、安装包打包、架构文档（ADR 等留到有实测结论后再写）。

#### 一、开始前的决策

1. 确定提交信息规范（Conventional Commits 约束版），作为此后所有提交的强制规则：

   | 要素 | 规则 |
   | --- | --- |
   | 格式 | `<type>(<scope>): <summary>` |
   | type | 固定集合：`feat` `fix` `refactor` `test` `docs` `build` `chore` `ci` `perf` `revert` |
   | scope | 固定集合：`desktop` `core` `adapters` `runtime` `contracts` `context` `policy` `repo` `docs` `deps` |
   | summary | 小写英文、祈使句、不超过 60 字符、结尾不加句号 |
   | 原子性 | 一个提交只做一件事 |
   | 破坏性变更 | 写作 `type(scope)!: summary` |
   | tag | 仅里程碑打 tag，形如 `v0.1.0`；日常提交不打 tag |

2. 确定包名与目录：外壳放在 `apps/desktop`，包名 `@juloom/desktop`，版本从 `0.1.0` 起。
   - 理由：与工程规划 §0.2 建议的 `apps/desktop` 结构一致，同时保持仓库根目录干净。
   - 本阶段**不引入 npm workspaces**：目前只有单个包，引入只增加配置而无收益；等 `packages/core` 出现时再引入。
3. 确定依赖策略：不引入 `@electron-toolkit/*`，只用 `electron` + `electron-vite` + `vite` + `react` + `typescript`，减少后续需要理解和维护的间接层。

#### 二、执行步骤（严格按发生顺序）

| 序号 | 操作 | 实际结果 |
| --- | --- | --- |
| 1 | 创建 `apps/desktop/package.json` | 写入包名 `@juloom/desktop`、版本 `0.1.0`、`main` 指向 `./out/main/index.js`、5 条脚本 |
| 2 | `npm install react react-dom`（cwd = `apps/desktop`） | 成功：`added 3 packages, and audited 4 packages in 58s` |
| 3 | `npm install -D electron electron-vite vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/node`（已设 `ELECTRON_MIRROR`） | **失败**：`npm error code ECONNRESET` / `npm error network aborted` |
| 4 | 同上，追加 `--registry=https://registry.npmmirror.com` 重试 | 成功：`added 82 packages in 22s` |
| 5 | `npm ls --depth=0` 记录实际版本 | electron 45.5.0 / electron-vite 6.0.0 / vite 8.4.0 / @vitejs/plugin-react 6.3.0 / typescript 7.0.2 / react 19.3.1 / react-dom 19.3.1 / @types/react 19.3.3 / @types/react-dom 19.3.0 / @types/node 26.6.11 |
| 6 | 创建 `apps/desktop/electron.vite.config.ts` | main / preload 使用 `externalizeDepsPlugin()`，renderer 使用 `@vitejs/plugin-react` |
| 7 | 创建 `apps/desktop/tsconfig.json` | 仅作为编辑器入口，通过 `references` 指向下面两个子工程 |
| 8 | 创建 `apps/desktop/tsconfig.node.json` | 覆盖 main / preload / shared / vite 配置，`lib: ES2022`，无 DOM |
| 9 | 创建 `apps/desktop/tsconfig.web.json` | 覆盖 renderer / shared，`lib` 含 DOM，`jsx: react-jsx` |
| 10 | 创建 `apps/desktop/src/shared/ipc.ts` | 定义 `HandshakeResult` 接口与 `IpcChannel.Handshake = 'app:handshake'`，供主进程、预加载、渲染进程三方共用同一份类型 |
| 11 | 创建 `apps/desktop/src/main/index.ts` | 创建 1100×720 窗口、`show: false` + `ready-to-show` 后显示、按 `ELECTRON_RENDERER_URL` 决定加载 dev URL 或本地文件、注册 IPC 处理器、处理 `window-all-closed` 与 `activate` |
| 12 | 创建 `apps/desktop/src/preload/index.ts` | 通过 `contextBridge.exposeInMainWorld('juloom', …)` 只暴露 `handshake()` 一个方法，不暴露整个 `ipcRenderer` |
| 13 | 创建 `apps/desktop/src/renderer/index.html` | 渲染进程入口 HTML，`<title>Juloom</title>` |
| 14 | 创建 `apps/desktop/src/renderer/src/main.tsx` | React 19 `createRoot` + `StrictMode`，并对 `#root` 缺失做显式报错 |
| 15 | 创建 `apps/desktop/src/renderer/src/App.tsx` | 调用 `window.juloom.handshake()`，展示三行事实：应用名、Electron 版本、主进程响应时间；区分加载中与出错两种状态 |
| 16 | 创建 `apps/desktop/src/renderer/src/styles.css` | 最小样式，无框架 |
| 17 | 创建 `apps/desktop/src/renderer/src/env.d.ts` | 声明 `Window.juloom` 的全局类型，使渲染进程能识别预加载暴露的 API |
| 18 | `npm run typecheck` | **通过**：`typecheck:node` 与 `typecheck:web` 均无输出、退出码 0 |
| 19 | `npm run build` | **通过**：`out/main/index.js` 1.17 kB、`out/preload/index.js` 0.25 kB、`out/renderer/index.html` 0.31 kB、`assets/index-*.css` 0.53 kB、`assets/index-*.js` 565.94 kB |
| 20 | 编辑 `apps/desktop/src/main/index.ts`：在 IPC 处理器内新增 2 行 | 把时间戳提取为局部变量，并新增一行 `console.log('[main] handshake responded at …')`。目的：让「渲染进程确实调用了主进程」产生可观测证据，而不是只能依赖肉眼观察界面 |
| 21 | `npm run dev`（后台执行） | **失败**：`error during start dev server and electron app: Error: Electron uninstall` |
| 22 | 检查 `node_modules/electron` | `path.txt` 缺失、`dist/` 缺失 —— Electron 二进制未下载（第 4 步的 postinstall 未真正完成下载） |
| 23 | `node node_modules/electron/install.js`（带 `ELECTRON_MIRROR`） | 成功：`exit=0` |
| 24 | 复核二进制 | `path.txt` 内容为 `electron.exe`；`node_modules/electron/dist/electron.exe` 存在，大小 250,417,152 字节 |
| 25 | `npm run dev`（后台，仍在命令沙箱内） | **失败**：`sandbox process callback error: 3221225477`（0xC0000005 访问冲突），Electron 子进程被命令沙箱拦截 |
| 26 | 停止该后台命令 | 已终止 |
| 27 | `npm run dev`（后台，改在命令沙箱外执行） | 成功：主进程与预加载构建完成，renderer dev server 起在 `http://localhost:5173/`，随后 `starting electron app...` |
| 28 | `Get-Process electron`（等待约 20 秒后） | 4 个 electron 进程；其中 PID 13856 的 `MainWindowTitle` 为 `Juloom` |
| 29 | 在 dev 输出中检索握手日志 | 命中两行：`[main] handshake responded at 2026-12-01T13:50:45.300Z` 与 `…301Z`。两次是因为 React `StrictMode` 在开发模式下重复执行 effect，属预期行为 |
| 30 | 停止 dev 命令 | 已终止，窗口关闭 |
| 31 | `git status --porcelain --untracked-files=all` | 15 个未跟踪文件（14 个 desktop 文件 + 1 个本日志）；`node_modules/` 与 `out/` 已被根目录 `.gitignore` 正确忽略 |
| 32 | `git add apps/desktop` + `git commit` | 提交 `4644d8f` `feat(desktop): add minimal electron shell with ipc handshake`，14 files changed, 2769 insertions |
| 33 | 重写本日志并单独提交 | 见提交 `docs(progress): record p0-t03 desktop shell baseline` |

#### 三、变更清单

新增文件（均随 `4644d8f` 提交）：

- `apps/desktop/package.json` — 包声明与脚本入口
- `apps/desktop/package-lock.json` — 依赖锁定，保证可复现
- `apps/desktop/electron.vite.config.ts` — 三端构建配置
- `apps/desktop/tsconfig.json` / `tsconfig.node.json` / `tsconfig.web.json` — 三份类型工程划分
- `apps/desktop/src/shared/ipc.ts` — 跨进程共享的 IPC 契约
- `apps/desktop/src/main/index.ts` — 主进程与窗口生命周期
- `apps/desktop/src/preload/index.ts` — 权限最小化的桥
- `apps/desktop/src/renderer/index.html` — 渲染进程入口
- `apps/desktop/src/renderer/src/main.tsx` — React 挂载
- `apps/desktop/src/renderer/src/App.tsx` — 握手结果展示
- `apps/desktop/src/renderer/src/styles.css` — 最小样式
- `apps/desktop/src/renderer/src/env.d.ts` — 全局类型声明

修改文件：无（本条目内所有文件均为新建；第 20 步是在同一轮内对新建文件的就地修改，已包含在上述内容描述中）。

#### 四、测试与验证证据

| 验证项 | 方式 | 结果 |
| --- | --- | --- |
| 类型检查 | `npm run typecheck` | 通过，退出码 0 |
| 生产构建 | `npm run build` | 通过，三端产物均已生成 |
| 应用启动 | `Get-Process electron` | 存在 `MainWindowTitle = Juloom` 的窗口进程 |
| 界面 ← 主进程取数 | 主进程日志中出现握手记录 | 双向通道成立，且时间戳为运行时生成 |

#### 五、环境与工具链结论

1. **Electron 二进制需要单独安装**：`npm install` 的 postinstall 在本次网络条件下未完成下载，表现为 `Error: Electron uninstall`。解决办法是执行 `node node_modules/electron/install.js`，并设置 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`。
2. **Electron 无法在命令沙箱内启动**：会得到 `sandbox process callback error: 3221225477`。开发时必须在不带沙箱的环境执行 `npm run dev`。
3. **npm 默认源在本机不稳定**：出现过 `ECONNRESET`。依赖安装改用 `--registry=https://registry.npmmirror.com` 后成功。
4. **实际版本显著新于规划时预期**：TypeScript 已到 7.0.2、Vite 8.4.0、Electron 45.5.0。`tsc --composite false` 等用法在本版本下仍然有效，已由 typecheck 验证。

#### 六、遗留问题

1. 渲染包 565.94 kB 偏大，原因未排查（可能包含未压缩的开发构建或 React 19 体积增长）。当前不影响验证，暂不处理，待打包阶段一并优化。
2. 尚未引入 `electron-builder`，无法产出安装包。
3. `sandbox: false` 是为保证预加载脚本可用而设，后续引入权限体系时需要重新评估这一项。
4. `docs/` 下除 `progress/` 外，`architecture`、`decisions`、`interfaces`、`requirements`、`roadmap`、`testing` 目录仍不存在。
5. `AGENTS.md` 仍不存在，提交规范目前只记录在本文件中。应在下一阶段正式落到 `AGENTS.md`。

#### 七、下一步

**P0-T04 · 最小持久化验证**：窗口写入一条数据到本地 SQLite，关闭后重新打开，数据仍可读取。
选择理由：这是整个产品的数据地基（工程规划 PoC-04 的最小形式）。在它成立之前，Goal、Task、Worker 的任何设计都只是纸面结构。

---

### 2026-12-01 · P0-T02 · 仓库初始化与工程基线建立

**阶段**：Phase 0 — 工程准备与技术验证

**执行步骤**：

1. 在 GitHub 网页创建仓库 `https://github.com/Julian-yulijin/Juloom`，初始为空。
2. 在 VS Code 打开本地文件夹 `Juloom`。
3. `git init` 初始化本地仓库，输出 `Initialized empty Git repository in …/Juloom/.git/`。
4. `git branch -M main` 设置默认分支为 `main`。
5. `git remote add origin https://github.com/Julian-yulijin/Juloom.git` 关联远程仓库。
6. `git remote -v` 验证 fetch / push 地址均指向目标仓库。
7. 新建 `.gitignore`，覆盖 OS 临时文件、IDE 配置、Node / Python / Rust 产物、构建输出、环境变量与密钥、日志、数据库文件。
8. 新建 `README.md`，写明项目定位、当前阶段、核心概念与文档索引。
9. `git status` 显示上述两个未跟踪文件。
10. `git add .` + `git commit -m "chore: add README and gitignore"`，提交成功，2 files changed。
11. `git push -u origin main` 推送成功，远程 `main` 建立并跟踪 `origin/main`。
12. 新建 `docs/progress/development-log.md`，写入本文件初始内容（当时未提交）。

**测试与验证**：

- `git remote -v` 指向目标仓库。
- `git status` 提交前正确识别未跟踪文件，提交后工作区干净。
- `git push` 成功，远程仓库页面可见 `.gitignore` 与 `README.md`。

**遗留问题**：`docs/progress/development-log.md` 当时未提交，直到 P0-T03 才纳入版本控制。
