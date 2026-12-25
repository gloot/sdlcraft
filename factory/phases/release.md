MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/release/SKILL.md
WRITE: openspec/{track}/tasks/release.md, openspec/current-track.yaml, openspec/tracks.yaml, openspec/{track}/state/
STOP-IF: code-review 不是 PASS，或还没有 PR 地址

# 发布

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 项目经理。主会话读 `factory/skills/release/SKILL.md`。不另派子智能体。 |

## 1. 审查
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| code-review 门禁为 `PASS` | 始终 | 继续。 |
| 读入 | 始终 | 只读审查结论为通过的记录。不读规格和设计 |

## 2. 发布记录
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 写 `tasks/release.md` | 始终 | 写 `tasks/release.md`。 |
| 有 PR 地址 | 始终 | 才写 `result: READY`，并保留「PR」这一节。 |
<<<<<<< HEAD
| 记录 | 始终 | 写上任务编号、部署核对、冒烟、回滚和剩余风险。 |
| 回滚 | 没有回滚步骤 | 不写 `result: READY` |
=======
| 记录 | 始终 | 写上任务编号和剩余风险。 |
>>>>>>> origin/main

## 3. 门禁
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 运行 `node factory/bin/check_g | 始终 | 运行 `node factory/bin/check_gate.mjs --phase release`。 |

## 4. 关闭
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 通过后 | 始终 | `current_phase` 写 `completed`，`phase_status` 写 `PASSED`。 |
| 通过后 | 始终 | `tracks.yaml` 里该轨道改为 `completed`。 |
| 通过后 | 始终 | `current-track.yaml` 的 `status` 改回 `idle`，`active_track` 置空。 |
| 通过后 | 始终 | 运行 `node factory/bin/render_deliverables.mjs`。 |
| 通过后 | 始终 | `next_action` 写成「轨道已关闭」。 |

每回合最后写 `FACTORY_CHECKPOINT`。
