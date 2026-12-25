MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/solution-design-other/SKILL.md
WRITE: openspec/{track}/design/, openspec/{track}/state/
STOP-IF: requirement 不是 approved、`existing/` 缺文件、或 design 门禁不是 PASS

# 其他栈方案设计

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 架构师。派出 `architect`。任务里写 `factory/skills/solution-design-other/SKILL.md` |
| 本阶段 | 始终 | 不写业务代码，不写界面代码 |
| 切包 | 始终 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase design` |
| 派发 | `change_unit` 为空 | 只派三次 `architect`，顺序是 model、ui、rest |
| 读入 | 始终 | 一次只读索引和当前这一份。材料包已含本次规格切片和 `existing/` 摘要 |

## 1. 批准
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| `requirement: approved` | 始终 | 继续 |
| 未批准 | 始终 | 回到 discovery |

## 2. 基线
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 栈和结构 | 始终 | 以材料包里的已有栈、已有结构为准 |
| 模型和接口 | 始终 | 以材料包里的已有模型、已有接口为已有事实 |
| 本次需求 | 始终 | 以已批准规格和页面说明为准。已有事实不覆盖本次纳入 |

## 3. 门禁
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 检查 | 三份都写完 | 运行 `node factory/bin/check_gate.mjs --phase design` |
| 通过后 | 始终 | `next_action` 写成 `/factory-phase prototype` |

每回合最后写 `FACTORY_CHECKPOINT`。
