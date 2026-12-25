---
name: factory-gate
description: 运行当前阶段门禁。失败则阻塞，不进入下一步。
argument-hint: "[phase] [task]"
---

MUST: 以脚本退出码为准。退出码不是 0 就不得前进。
LOAD: openspec/{track}/state/current-phase.yaml, openspec/{track}/tasks/current-task.md
WRITE: openspec/{track}/state/gates/, openspec/{track}/state/current-phase.yaml, openspec/{track}/state/resume.md
STOP-IF: 脚本失败，或任务门禁时更早的任务不是 passed

- 按 `current-phase.yaml` 选择阶段。
- implement 或 test ⇒ 对当前任务运行 `node factory/bin/check_gate.mjs --phase task --task <当前任务>`。
- 其他阶段 ⇒ 运行 `node factory/bin/check_gate.mjs --phase <阶段>`。
- 没有 node ⇒ 改用 `python factory/bin/check_gate.py`，参数相同。
- 脚本 ⇒ 写入 `state/gates/stamp.yaml`。
- 退出码非 0 ⇒ 写入 `BLOCKED`，`next_action` 写成修复失败项，然后停止。
- 退出码为 0 ⇒ 把该阶段标为 `PASSED`。
- 下一步不需要用户批准，也不需要用户准备依赖 ⇒ 同一回合继续。
- 需要批准而文件里还不是 `approved` ⇒ 停在该批准。

用户参数：$ARGUMENTS
