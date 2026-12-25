---
name: factory-reload
description: 钩子没有注入快照时，从磁盘重新装载当前轨道。日常不需要手动执行。
---

MUST: 以磁盘为准，忽略对话里记住的阶段和任务。
LOAD: openspec/current-track.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, openspec/{track}/state/gates/stamp.yaml, factory/phases/<current_phase>.md
WRITE: 无，除非发现 current-task 指向了更后面的未通过任务
STOP-IF: 无

- 钩子正常 ⇒ 已经在会话开始、每次提交和压缩前做了这件事。
- 本命令 ⇒ 只在钩子没有运行时使用。
- 读完上述文件 ⇒ 输出快照，再执行 `next_action`。
- 更早的任务不是 `passed` ⇒ 先改回那个任务。

用户参数：$ARGUMENTS
