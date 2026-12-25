---
name: factory-status
description: 只查看当前轨道、阶段、任务和下一步，不改文件。
---

MUST: 只读，不写。
LOAD: openspec/current-track.yaml, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md, openspec/{track}/state/gates/stamp.yaml
WRITE: 无
STOP-IF: 无

- `status` 为 idle ⇒ 说明用 `/factory-start` 开始。
- `status` 为 active ⇒ 输出轨道、阶段、步骤、当前任务、戳记结果、`next_action`。
- 本命令 ⇒ 不要修改文件。

用户参数：$ARGUMENTS
