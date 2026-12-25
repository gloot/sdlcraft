# SDLCraft (Agentic Software Factory)

把一句话需求推进到可合并的实现。主会话是项目经理，阶段产物写在目标项目的 `openspec/{track}/`。同一时间只有一条进行中的轨道。

Agentic software factory for end-to-end software development. Orchestrates AI coding agents across requirements discovery, architecture, prototyping, implementation, testing, code review, and release — with persistent workflows, quality gates, and cross-platform support.

## 阶段

<<<<<<< HEAD
`discovery → design → prototype → task-plan → implement → test → code-review → release`

开工时先判定新项目、工作流栈或其他栈。工作流栈沿用本仓库的设计、实现和测试文档。其他栈把目标项目的栈、目录、已有能力、规格摘要、数据模型和接口抽到 `openspec/{track}/existing/`，后续设计和开发按这些材料走。

需求阶段对照公开同类产品和行业基线。发现到的能力都留下。基础项、特殊要求和闭环必需项纳入本期，其余推荐项写以后。只有用户明确不做的才排除。引导项和排除确认不把分析收成问卷。缺口问题数量不超过 `factory/workflow.yaml` 的 `gap_question_limit`。然后写出规格和用户故事。设计阶段给出模块名、包名、数据模型、OpenAPI 3、表、迁移和界面说明。原型按端用 mock 页面表达。新增行业只增加目录、`industry.yaml`、需要的端目录和对应端技能，不改原型阶段卡和原型总技能。任务按功能闭环串行，任务内前后端一起完成。每个任务测试通过后才进入下一个。全部任务通过后才审查、按 Conventional Commits 提交、推送并创建 PR。
=======
`discovery → design → prototype → task-plan → implement → code-review → release`

需求阶段对照公开同类产品和行业基线，把基础项和特殊要求一并纳入。只有用户明确不做的才排除。引导项和排除确认不把分析收成问卷。缺口问题数量不超过 `factory/workflow.yaml` 的 `gap_question_limit`。然后写出规格和用户故事。设计阶段给出模块名、包名、数据模型、OpenAPI 3、表、迁移和界面说明。原型按端用 mock 页面表达。新增行业只增加目录、`industry.yaml`、需要的端目录和对应端技能，不改原型阶段卡和原型总技能。任务按功能闭环串行，任务内前后端一起完成。每个任务测试通过后才进入下一个。全部任务通过后才审查、按 Conventional Commits 提交、推送并创建 PR。
>>>>>>> origin/main

门禁脚本：

```bash
python factory/bin/check_gate.py --phase discovery
node factory/bin/check_gate.mjs --phase task --task T1
```

两份脚本读同一份 `factory/gates.md`。本机没有 Python 时用 Node 那条。未通过不得进入下一步。

## 全局安装

在本机执行一次后，任意项目都能用同一套命令。产物仍写在当前项目的 `openspec/`。

```powershell
<<<<<<< HEAD
powershell -File <工厂根目录>\scripts\install-global.ps1
=======
powershell -File D:\projects\ai-projects\claudes\ai-framework\scripts\install-global.ps1
>>>>>>> origin/main
```

## 安装位置
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 脚本把工厂根目录记到用户主目录 `.ai-factory/source.txt`，并安装下表各工具 |

## 工具
| 工具 | 全局命令位置 | 调用 |
| --- | --- | --- |
| Claude Code | `%USERPROFILE%\.claude\commands` | `/factory-start` |
| Cursor | `%USERPROFILE%\.cursor\commands` | `/factory-start` |
| ZCode | `%USERPROFILE%\.zcode\commands` | `/factory-start` |
| Kimi Code | `%USERPROFILE%\.kimi-code\skills` | `/skill:factory-start` |
| Codex 等 | `%USERPROFILE%\.agents\skills` | 技能名 `factory-start` |
| DeepSeek Harness | `.ai-factory/cordis.example.yml` | `/factory-start` |

同时安装的还有 `factory-resume`、`factory-status`、`factory-gate`、`factory-next`。安装后新开一个会话再调用。工厂仓库换位置时，重新执行上面的脚本。

## 安装到单个项目

在目标项目执行：

```powershell
<<<<<<< HEAD
powershell -File <工厂根目录>\scripts\install.ps1 -Target <目标项目>
=======
powershell -File D:\projects\ai-projects\claudes\ai-framework\scripts\install.ps1 -Target D:\path\to\app
>>>>>>> origin/main
```

## 复制范围
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 脚本会复制 `factory/`、空的 `openspec/current-track.yaml`，以及各工具的命令、技能和角色 |

## 入口
| 工具 | 入口 |
| --- | --- |
| Claude Code | `CLAUDE.md`、`.claude/commands`、`.claude/skills`、`.claude/agents` |
| Cursor | `AGENTS.md`、`.cursor/commands`、`.cursor/agents` |
| Kimi Code | `AGENTS.md`、`.kimi-code/skills`、`.agents/skills` |
| ZCode | `AGENTS.md`、`.zcode/commands`、`.zcode/skills`、`.zcode/agents` |
| Codex 及其他读取 Agent Skills 的工具 | `.agents/skills` |
| DeepSeek Harness | `plugins/deepseek-harness`，见该目录 README |

命令：`/factory-start`、`/factory-resume`、`/factory-status`、`/factory-gate`、`/factory-next`、`/factory-phase`、`/factory-reload`。Kimi 里对应 `/skill:factory-start`。

Cursor 会在会话开始、每次提交和压缩前自动注入磁盘快照，并拦住跳任务和未审查就提交。用户级钩子：

```powershell
<<<<<<< HEAD
node <工厂根目录>\scripts\sync-cursor.mjs
=======
node D:\projects\ai-projects\claudes\ai-framework\scripts\sync-cursor.mjs
>>>>>>> origin/main
```

`/factory-reload` 只在钩子没有运行时手动补救。各工具差异见 `factory/adapters.md`。

## 续跑

会话开始时读取 `openspec/current-track.yaml`。进行中则再读 `openspec/{track}/state/current-phase.yaml` 和 `resume.md`，从 `next_action` 继续。

## 默认工程基线

<<<<<<< HEAD
前后端和界面风格参考工厂旁的 `ruoyi-base`，说明在 `factory/stacks/ruoyi-base.yaml`。管理后台默认使用其中的 `RuoYi-Vue3`（Vue 3 + Vite + Element Plus + Pinia）。目标仓库已有工程时沿用目标仓库。
=======
前后端和界面风格参考 `D:\projects\ai-projects\claudes\ruoyi-base`，说明在 `factory/stacks/ruoyi-base.yaml`。管理后台默认使用其中的 `RuoYi-Vue3`（Vue 3 + Vite + Element Plus + Pinia）。目标仓库已有工程时沿用目标仓库。
>>>>>>> origin/main
