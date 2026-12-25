---
name: factory-next
description: 在当前门禁戳记为 PASS 时，只前进一步。
---

MUST: 先看 state/gates/stamp.yaml。戳记不是 PASS 时先跑 /factory-gate。
LOAD: openspec/{track}/state/gates/stamp.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/tasks/task-plan.md, factory/PROTOCOL.md
WRITE: openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, openspec/{track}/tasks/current-task.md
STOP-IF: 戳记不是 PASS、更早的任务不是 passed、或下一阶段的批准还没有写入

1. 戳记
- 戳记的 phase 对不上当前阶段 ⇒ 先执行 `/factory-gate`。

2. 前进一步
- 通过后 ⇒ 只进入 `factory/PROTOCOL.md` 里的下一阶段，或 implement 中的下一任务。
- 这一步会把模块轨道写成 `code-review` 或 `release`，且 `openspec/program.yaml` 有两个及以上模块 ⇒ 运行 `node factory/bin/program.mjs hold --root <项目空间>`。不写该模块的 code-review。

3. 任务顺序
- 编号更小的任务不是 `passed` ⇒ 禁止进入后面的任务。
- `blocked` ⇒ 不能当成跳过。

4. 写入并执行
- 更新阶段文件和 `resume.md`。
- `next_action` ⇒ 写成 `/factory-phase <下一阶段>`，然后按该阶段卡执行。
- 下一步需要用户批准 ⇒ 停住。

用户参数：$ARGUMENTS
