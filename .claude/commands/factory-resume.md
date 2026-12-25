---
name: factory-resume
description: 从磁盘上的指针、阶段和 resume.md 继续，不用对话记忆。
---

MUST: 先读本文件再行动。以磁盘状态为准。
LOAD: openspec/current-track.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, factory/phases/<current_phase>.md
WRITE: 仅当前阶段卡允许的路径
STOP-IF: 产物和状态文件互相矛盾

1. 指针
- `status` 不是 `active` ⇒ 停止，说明用 `/factory-start` 开始。

2. 快照
- 读阶段文件和 `resume.md`。
- 用三句话输出快照：阶段、当前任务、`next_action`。

3. 任务回退
- 索引里有 `blocked` 或未 `passed` 的任务，而 `current-task.md` 指向更后面的任务 ⇒ 改回编号最小的未通过任务。
- 上述情况 ⇒ 不要执行指向后面任务的 `next_action`。

4. 继续
- `node factory/bin/program.mjs decide --root <项目空间>` 的 mode 是 `switch-module` 或 `switch-integrate` ⇒ 运行 `node factory/bin/program.mjs hold --root <项目空间>`。不执行 code-review。
<<<<<<< HEAD
- `state/project.md` 的判定是其他栈，且当前阶段是 `design`、`implement` 或 `test` ⇒ 读 `factory/phases/<阶段>-other.md`。
=======
>>>>>>> origin/main
- 其余 ⇒ 执行修正后的 `next_action`。
- 已经 `PASS` 的阶段 ⇒ 不重跑。

用户参数：$ARGUMENTS
