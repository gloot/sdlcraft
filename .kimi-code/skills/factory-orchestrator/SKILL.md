---
name: factory-orchestrator
description: Use when a session starts, the user gives a one-line requirement, or work must resume from openspec/current-track.yaml. 主会话担任项目经理、推进或续跑工厂轨道时使用。
---

MUST: 热规则已在会话规则里，不整篇再读。读指针、阶段、resume，再读当前阶段卡正文一次。快照里的路径不是正文。然后按该阶段技能 LOAD 读一次，不预读其中的产物全文。本会话对话照常使用。
<<<<<<< HEAD
LOAD: openspec/current-track.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, openspec/{track}/state/project.md, factory/phases/<current_phase>.md
=======
LOAD: openspec/current-track.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, factory/phases/<current_phase>.md
>>>>>>> origin/main
WRITE: 仅当前阶段卡允许的路径
STOP-IF: 见文末常见错误表

# 编排

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 一句话需求 | 始终 | 派出 `product-manager`。不由主会话代写草案 |
| 名称 | 始终 | 只用 `product-manager`、`architect`、`frontend-designer`、`fullstack-developer`、`tester`、`code-reviewer` |
| 文件 | 始终 | 在 `.cursor/agents/` 或用户主目录 `.cursor/agents/` |
| `task-plan` 和 `release` | 始终 | 由主会话读技能 |

## 特殊
| 情况 | 做法 |
| --- | --- |
| 名称不在可用列表，或子会话没有启动 | 停止。不派出未命名的 SubAgent。不由主会话手写该角色的产物 |
| 进入原型 | 主会话运行 `node factory/bin/prototype_packet.mjs --root <项目空间>`。每个选中的端只派一次 `frontend-designer`，一次处理该端全部页面。先写完该端全部页面框架，再补这些页的内部区块。`phase_step` 记端名。待造不阻断 |
| 一端原型已写完 | 主会话运行 `node factory/bin/check_prototype_blocks.mjs --root <项目空间> --client <端>`。有失败清单时，先留下这些页的原文，该端再派一次 `frontend-designer`，只改清单里的区块，然后复检。旁边原先通过的区块若变成失败，把该页写回原文。同一区块修两次仍失败就停下 |
| 进入发现、任务编排、审查或整合 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase <阶段>`。任务只带本单位材料包 |
<<<<<<< HEAD
| 阶段卡 | `state/project.md` 的判定是其他栈，且阶段是 design、implement 或 test | 改读 `factory/phases/<阶段>-other.md`。新项目和工作流栈仍读原阶段卡 |
| 进入设计 | `change_unit` 为空时，主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase design`。只派三次 `architect`，顺序是 model、ui、rest。不按实体、页面或功能点再拆。派不出则停下，不代写。其他栈时任务写 `factory/skills/solution-design-other/SKILL.md`，工作流栈仍写 `factory/skills/solution-design/SKILL.md` |
| 进入实现 | 其他栈时任务写 `factory/skills/implementation-other/SKILL.md`。工作流栈仍写 `factory/skills/implementation/SKILL.md` |
| 进入测试 | 其他栈时任务写 `factory/skills/testing-other/SKILL.md`。工作流栈仍写 `factory/skills/testing/SKILL.md` |
| 设计回改 | `change_unit` 是 `model`、`ui`、`rest` 之一时，只派这一份 `architect`。另两份设计文件保持不动。不从 model 重派。不重跑设计门禁 |
| 回改后的原型 | 成功落页上的字段和按钮没变时不进入原型。当前阶段不是原型且变了时，每个涉及的端只派一次，一次只改这些页，不改该端其余页。不跑整阶段原型门禁，不把阶段改成原型 |
| 回改后的详设 | `change_ids` 有功能编号时只重写这些详设，然后回到原来的 `current_task` 做实现 |
| 进入实现或测试 | 任务带当前详设，并按详设 `## 依赖产物` 打开列出的文件。不带未列入的规格全文，不带整个原型目录。详设 `## 就绪` 有一项没写上就停下 |
| 测试失败 | 分类是实现缺陷时退回实现。分类是设计缺口时只回改对应设计单位。分类是环境问题或测试设施问题时保持 `BLOCKED`。同一根因失败两次就停下。优化建议不阻断 |
| 全部任务已通过 | 主会话按各任务材料包的落点和任务索引写出 `tasks/journey.md`。`result` 是 `PASS` 才进入审查。不打开规格全文 |
=======
| 进入设计 | `change_unit` 为空时，主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase design`。只派三次 `architect`，顺序是 model、ui、rest。不按实体、页面或功能点再拆。派不出则停下，不代写 |
| 设计回改 | `change_unit` 是 `model`、`ui`、`rest` 之一时，只派这一份 `architect`。另两份设计文件保持不动。不从 model 重派。不重跑设计门禁 |
| 回改后的原型 | 成功落页上的字段和按钮没变时不进入原型。当前阶段不是原型且变了时，每个涉及的端只派一次，一次只改这些页，不改该端其余页。不跑整阶段原型门禁，不把阶段改成原型 |
| 回改后的详设 | `change_ids` 有功能编号时只重写这些详设，然后回到原来的 `current_task` 做实现 |
| 进入实现或测试 | 任务带当前详设，并按详设 `## 依赖产物` 打开列出的文件。不带未列入的规格全文，不带整个原型目录 |
>>>>>>> origin/main
| 原型页已写完 | 全部端的区块检查都通过后，主会话运行 `node factory/bin/check_gate.mjs --phase prototype`。通过后 `next_action` 写成 `/factory-phase task-plan` |
| 原型子会话已启动，返回 `Aborted` 或没有返回 | `phase_status` 写成 `BLOCKED`，`block_reason` 记下中断。不把 Stopped 当成没启动。不跑门禁，不代写原型。`next_action` 保持 `/factory-phase prototype` |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 门禁戳记不是 PASS 就进入下一阶段 | 停下 |
| 更早任务不是 passed | 停下 |
| 派不出角色仍由主会话代写产物 | 停下 |
| 原型阶段派不出 `frontend-designer` 仍写了原型 | 停下 |
| 原型子会话中断后主会话改了原型或跑了门禁 | 停下 |
| 子会话未返回就把 `next_action` 写成空 | 停下 |
| 把上游全文放进发现、设计、任务、实现或审查的任务 | 停下 |
| 设计按实体、页面或功能点逐个派出 | 停下 |
| 原型按页面逐个派出 | 停下 |
