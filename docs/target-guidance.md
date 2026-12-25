# 目标项目中的 AI 工厂指引流程

工厂文件从工厂根读取。`openspec/` 只写在目标项目。本图只描述指引顺序，不改其他文档。

```mermaid
flowchart TD
  subgraph entry [入口文件]
    hot["热规则<br/>目标项目 AGENTS.md 或 CLAUDE.md<br/>正文来自 factory/HOT.md"]
    root{"工厂根"}
    localRoot["本项目已有<br/>factory/HOT.md"]
    sourceTxt["否则读用户目录<br/>.ai-factory/source.txt 第一行"]
    hook["自动快照<br/>.cursor/hooks.json<br/>factory/hooks/cursor-hook.mjs<br/>会话开始、提交前、压缩前"]
    commands["命令入口<br/>factory/commands/factory-start.md<br/>factory-resume.md / factory-status.md<br/>factory-gate.md / factory-next.md<br/>factory-phase.md / factory-reload.md"]
  end

  hot --> root
  root -->|有| localRoot
  root -->|没有| sourceTxt
  localRoot --> pointer
  sourceTxt --> pointer
  hook --> pointer
  commands --> pointer

  pointer["读指针<br/>openspec/current-track.yaml<br/>openspec/tracks.yaml"]
  pointer --> idleOrActive{"status"}

  idleOrActive -->|idle| waitStart["停下，等待新需求<br/>命令 factory/commands/factory-start.md"]
  idleOrActive -->|active| resumeRead["读阶段与续跑<br/>openspec/{track}/state/current-phase.yaml<br/>openspec/{track}/state/resume.md<br/>执行其中 next_action"]

  waitStart --> startWrite["开轨道<br/>复制 factory/templates/state/<br/>写 openspec/{track}/requirements/raw-requirement.md<br/>current_phase = discovery"]
  startWrite --> phaseDiscovery

  resumeRead --> reload{"钩子已注入快照?"}
  reload -->|否| manualReload["补救<br/>factory/commands/factory-reload.md<br/>再读指针、阶段、resume、stamp"]
  reload -->|是| nextAction
  manualReload --> nextAction

  nextAction{"next_action"}
  nextAction -->|/factory-status| statusOnly["只读<br/>factory/commands/factory-status.md<br/>current-track.yaml / current-phase.yaml<br/>resume.md / state/gates/stamp.yaml"]
  nextAction -->|/factory-phase 当前阶段| phaseCard
  nextAction -->|/factory-gate| gate
  nextAction -->|/factory-next| nextStep
  nextAction -->|/factory-resume| resumeRead

  phaseCard["只加载当前阶段卡<br/>factory/commands/factory-phase.md<br/>factory/phases/当前阶段.md<br/>factory/router.yaml 当前阶段"]
  phaseCard --> whichPhase{"阶段卡"}

  subgraph phases [阶段节点]
    phaseDiscovery["discovery 需求发现<br/>factory/phases/discovery.md<br/>factory/phases/guide.md<br/>factory/phases/ask.md<br/>factory/skills/requirement-discovery/SKILL.md<br/>factory/agents/product-manager.md<br/>写 requirements/discovery.md<br/>clarification.md / requirement-spec.md<br/>user-stories.md"]
    phaseDesign["design 方案设计<br/>factory/phases/design.md<br/>factory/skills/solution-design/SKILL.md<br/>factory/agents/architect.md<br/>factory/stacks/ruoyi-base.yaml<br/>写 design/modules.md / data-model.md<br/>database.md / migration.md<br/>openapi.yaml / ui-spec.md / coverage.md"]
    phasePrototype["prototype 原型<br/>factory/phases/prototype.md<br/>factory/skills/prototype/SKILL.md<br/>admin-prototype 与 shop-pc/app/h5-prototype<br/>写 prototype/index.md 及各端页面"]
    phaseTask["task-plan 任务编排<br/>factory/phases/task-plan.md<br/>factory/skills/task-planning/SKILL.md<br/>写 tasks/task-plan.md<br/>current-task.md / task_detail_T*.md"]
    phaseImplement["implement 实现当前任务<br/>factory/phases/implement.md<br/>factory/skills/implementation/SKILL.md<br/>factory/agents/fullstack-developer.md<br/>读 current-task.md 与 task_detail<br/>写业务代码与 state/runtime.md"]
    phaseTest["test 当前任务<br/>factory/phases/test.md<br/>factory/skills/testing/SKILL.md<br/>factory/agents/tester.md<br/>写 tasks/test_result_T*.md"]
    phaseReview["code-review 审查<br/>factory/phases/code-review.md<br/>factory/skills/code-review/SKILL.md<br/>factory/agents/code-reviewer.md<br/>写 tasks/code-review.md<br/>通过后提交、推送、创建 PR"]
    phaseRelease["release 收口<br/>factory/phases/release.md<br/>factory/skills/release/SKILL.md<br/>写 tasks/release.md<br/>tracks.yaml 改为 completed<br/>current-track.yaml 回到 idle"]
  end

  whichPhase -->|discovery| phaseDiscovery
  whichPhase -->|design| phaseDesign
  whichPhase -->|prototype| phasePrototype
  whichPhase -->|task-plan| phaseTask
  whichPhase -->|implement| phaseImplement
  whichPhase -->|test| phaseTest
  whichPhase -->|code-review| phaseReview
  whichPhase -->|release| phaseRelease

  phaseDiscovery --> askUser
  phaseDesign --> askUser
  phaseTask --> askUser
  askUser["向用户确认，一次一组<br/>factory/phases/ask.md<br/>写入 state/approval.yaml<br/>requirement / design / task_plan = approved"]

  askUser --> gate
  phasePrototype --> gate
  phaseImplement --> phaseTest
  phaseTest --> gate
  phaseReview --> gate
  phaseRelease --> gate

  gate["门禁<br/>factory/commands/factory-gate.md<br/>factory/bin/check_gate.mjs<br/>无 node 时 factory/bin/check_gate.py<br/>规则 factory/gates.md<br/>写 state/gates/stamp.yaml"]
  gate --> gateResult{"退出码"}
  gateResult -->|非 0| blocked["BLOCKED，停下不跳过<br/>改 current-phase.yaml 与 resume.md<br/>next_action 写成修复失败项"]
  gateResult -->|0 且还需批准| waitApproval["停在 approval.yaml<br/>对应项还不是 approved"]
  gateResult -->|0| passed["阶段或任务 PASSED<br/>改 current-phase.yaml 与 resume.md"]

  passed --> nextStep
  nextStep["只前进一步<br/>factory/commands/factory-next.md<br/>对照 factory/PROTOCOL.md<br/>先看 state/gates/stamp.yaml"]
  nextStep --> whichNext{"当前阶段"}
  whichNext -->|discovery 通过| phaseDesign
  whichNext -->|design 通过| phasePrototype
  whichNext -->|prototype 通过| phaseTask
  whichNext -->|task-plan 通过| phaseImplement
  whichNext -->|implement 写完| phaseTest
  whichNext -->|当前任务 PASS 且还有任务| phaseImplement
  whichNext -->|全部任务 passed| phaseReview
  whichNext -->|code-review 通过| phaseRelease
  whichNext -->|release 通过| closed["轨道关闭<br/>openspec/current-track.yaml status=idle<br/>next_action = 轨道已关闭"]

  blocked --> phaseCard
```
