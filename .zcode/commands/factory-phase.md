---
name: factory-phase
description: 按当前阶段卡执行一步。参数是 discovery、design、prototype、task-plan、implement、test、integrate、code-review、release。
argument-hint: "[phase]"
---

MUST: 只执行参数里的那一个阶段卡。禁止同时加载其他阶段。
<<<<<<< HEAD
LOAD: factory/phases/$ARGUMENTS.md, openspec/{track}/state/resume.md, openspec/{track}/state/project.md
WRITE: 该阶段卡 WRITE 行列出的路径
STOP-IF: 参数和 current_phase 不一致，且 stamp 还不是 PASS

# 执行阶段

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 参数 | 参数为空 | 使用 `current-phase.yaml` 的 `current_phase` |
| 阶段卡 | `state/project.md` 的判定是其他栈，且阶段是 `design`、`implement` 或 `test` | 改读 `factory/phases/<阶段>-other.md` |
| 阶段卡 | 判定是新项目或工作流栈 | 读 `factory/phases/<阶段>.md` |
| 测试步 | `implement` 的测试步，且判定是其他栈 | 读 `factory/phases/test-other.md` |
| 测试步 | `implement` 的测试步，且判定不是其他栈 | 读 `factory/phases/test.md` |
| 执行 | 始终 | 读对应阶段卡，做完它要求的当前一步 |
| 协议 | 始终 | 不要把整份协议读进上下文 |
=======
LOAD: factory/phases/$ARGUMENTS.md, openspec/{track}/state/resume.md
WRITE: 该阶段卡 WRITE 行列出的路径
STOP-IF: 参数和 current_phase 不一致，且 stamp 还不是 PASS

- 参数为空 ⇒ 使用 `current-phase.yaml` 的 `current_phase`。
- `implement` 的测试步 ⇒ 读 `factory/phases/test.md`。
- 读对应阶段卡 ⇒ 做完它要求的当前一步。
- 整份协议 ⇒ 不要读进上下文。
>>>>>>> origin/main

用户参数：$ARGUMENTS
