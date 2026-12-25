MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/testing-other/SKILL.md
WRITE: openspec/{track}/tasks/test_result_{task}.md, 该详设的门禁清单, openspec/{track}/tasks/task-plan.md, openspec/{track}/tasks/journey.md, openspec/{track}/state/
STOP-IF: runtime.md 不存在、缺陷未改完、更早的任务不是 passed、或任务门禁不是 PASS

# 其他栈测试

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 测试。派出 `tester`。任务里写 `factory/skills/testing-other/SKILL.md` |
| 读入 | 始终 | 当前详设、`runtime.md` 和详设依赖产物 |
| 命令 | 始终 | 只执行清单里的命令 |

## 1. 通过后
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 全部通过 | 始终 | 写 `result: PASS`，跑任务门禁 |
| 有下一任务 | 始终 | 下一行改 `in_progress`，进入实现 |
| 没有下一行 | 始终 | 主会话写 `tasks/journey.md`。`result` 是 `PASS` 才进入审查 |

## 2. 失败
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 实现缺陷 | 始终 | 退回 implement |
| 设计缺口 | 始终 | 只回改对应设计单位 |
| 环境问题或测试设施问题 | 始终 | 写 `BLOCKED` |

每回合最后写 `FACTORY_CHECKPOINT`。
