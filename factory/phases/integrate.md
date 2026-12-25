MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/integrate/SKILL.md
WRITE: openspec/{integrate_track}/requirements/, openspec/{integrate_track}/design/coverage.md, openspec/{integrate_track}/tasks/, openspec/{integrate_track}/state/
STOP-IF: 见文末常见错误表

# 模块整合

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 主会话读 `factory/skills/integrate/SKILL.md`。不另派子智能体 |
| 新决定 | 本会话改变了已有需求点 | 写进整合轨道已有的核对记录。不回写各模块的 `raw-requirement.md`，不改各模块已写定的发现稿 |

## 1. 读入
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 清单 | 始终 | 只读 `openspec/program.yaml` 点名的模块轨道 |
| 切包 | 始终 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase integrate`。只读 `openspec/{track}/_packet/handoff.md` |
| 每个模块 | 始终 | 读材料包里的状态动作、共用名是否出现，以及交接句。不读原话全文，不读发现稿全文，不读原型目录 |
| 不读 | 始终 | 不重写各模块的发现、设计和原型 |

## 2. 核对
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 共用名 | 清单里的每个名称 | 材料包写了是否出现。未出现则退回该模块，不在整合轨道改发现稿 |
| 交接 | 每条 `sentence` | 材料包写出 from、to 和交接句。`program.mjs check` 核对两侧原话。会话不打开原话全文 |
| 按钮 | 材料包「状态动作」的每个动作 | 缺按钮退回该模块原型，不在这里新造页面，也不打开原型目录 |
| 组成 | 对象组成不是「无」 | `program.mjs check` 核对子对象名是否在该模块原型。缺了退回该模块原型。会话不打开原型目录 |

## 3. 收口
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 规格 | 核对通过 | 把各模块覆盖表收成整合轨道的 `design/coverage.md` |
| 测试 | 核对通过 | 把各模块 `test_result_*.md` 抄入整合轨道的 `tasks/`。任务索引里这些任务写 `passed` |
| 审查材料 | 核对通过 | 整合轨道的 `requirements/requirement-spec.md` 写入模块码、共用名和交接句 |

## 4. 门禁
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 命令 | 始终 | 运行 `node factory/bin/program.mjs check --root <项目空间> --write` |
| 通过后 | 始终 | `current_phase` 写成 `code-review`，`next_action` 写成 `/factory-phase code-review` |
| 未通过 | 始终 | 停在整合。`next_action` 写成要退回的模块和缺的名称、交接或按钮 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 还有模块不是 tested | 停下 |
| 共用名对不上 | 停下 |
| 交接句只在一边 | 停下 |
| 状态动作没有按钮 | 停下 |
