MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/implementation-other/SKILL.md
WRITE: 当前任务的业务代码, openspec/{track}/state/runtime.md, openspec/{track}/tasks/current-task.md, openspec/{track}/state/resume.md
STOP-IF: 更早的任务不是 passed、本任务详设之外的改动、用 mock 充当实现、或 runtime.md 没有命令

# 其他栈实现

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 全栈开发。派出 `fullstack-developer`。任务里写 `factory/skills/implementation-other/SKILL.md` |
| 读入 | 始终 | 当前详设、`runtime.md`、`existing/stack.md`、`existing/structure.md` 和详设依赖产物 |
| 范围 | 始终 | 只做 `current-task.md` 指向的那一个任务 |

## 1. 任务顺序
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 编号更小的任务不是 `passed` | 始终 | 立即回到那个任务 |
| 后面的任务 | 始终 | 禁止写成 `in_progress` |

## 2. 运行清单
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 没有 `state/runtime.md` | 始终 | 按 `factory/templates/tasks/runtime-other.md` 创建，命令从 `existing/stack.md` 抄 |
| 已有 | 始终 | 只追加本任务新依赖 |

## 3. 交给测试
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 清单每行都有命令后 | 始终 | `next_action` 写成 `/factory-phase test` |

每回合最后写 `FACTORY_CHECKPOINT`。
