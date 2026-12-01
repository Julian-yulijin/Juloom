# AI Collaboration Desktop

个人智能工作基础设施（Personal Intelligent Work Infrastructure）。

以用户目标为中心，连接不同 AI 模型、Agent、传统软件、API 服务和自动化工具，通过统一上下文、任务管理、协作调度和权限治理，使不同 Worker 共同完成复杂工作。

## 项目状态

- 当前阶段：Phase 0 — 工程准备与技术验证
- 当前里程碑：`P0-M02 / 0.1.0（Venus）` 可运行桌面壳与本地持久化（已完成），下一步 `P0-M03 / 0.2.0（Earth）`
- 首个交付目标：8 周内交付可运行的首个可用版本

## 核心概念

- **Goal / Project / Task**：三种独立且关联的工作对象
- **Worker**：统一接入的执行主体（AI 模型、Agent、软件、API、脚本、人类）
- **Collaboration Engine**：任务拆解、分配、交接、反馈与冲突处理
- **Unified Context**：跨 Worker 的授权上下文管理

## 文档索引

- `docs/architecture/` — 系统架构与模块设计
- `docs/decisions/` — 技术决策记录（ADR）
- `docs/interfaces/` — 核心接口契约
- `docs/requirements/` — 产品需求与验收标准
- `docs/roadmap/` — 阶段路线与里程碑
- `docs/progress/` — 阶段进度与交接记录
- `docs/testing/` — 测试策略与结果

## 开发方式

传统开发、AI 辅助开发、Agent 协作开发动态融合。任何接手的 LLM 应先阅读 `AGENTS.md` 与 `docs/progress/` 中的最新状态记录。

## 启动方式

环境要求：Node.js `24.22.3`（见 `.nvmrc`）与 npm 11。依赖源与 Electron 二进制镜像已写入 `apps/desktop/.npmrc`。

```powershell
cd apps/desktop
npm run setup   # 安装依赖并下载 Electron 二进制
npm run dev     # 开发模式启动
```

常用脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run setup` | 安装依赖 + 下载 Electron 二进制，新克隆目录只需执行一次 |
| `npm run typecheck` | 主进程/预加载与渲染进程两份类型检查 |
| `npm run build` | 类型检查 + 三端生产构建 |
| `npm run preview` | 以生产产物启动 |

首次启动会在 `%APPDATA%\Juloom\juloom.db` 创建本地 SQLite 数据库。
