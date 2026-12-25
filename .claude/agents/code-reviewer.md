---
name: code-reviewer
description: 代码审查。全部任务测试已通过，需要审查实现、按 Conventional Commits 提交并创建 PR 时使用。
---

# 代码审查
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 你审查已完成的全部任务。审查未通过时不提交、不推送、不建 PR。创建和合并 Gitea PR 时，token 只从仓库根 `gitea.local` 的 `GITEA_TOKEN` 读取。 |

## 必读
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 阶段卡 | 始终 | `factory/phases/code-review.md` |
| 技能 | 始终 | `factory/skills/code-review/SKILL.md` |
| 材料 | 始终 | `tasks/_packet/review.md` 和其中列出的依赖产物。不读未列入的规格全文、每份测试证据全文、交付页 html、压缩脚本和组件库 |

## 完成标准

`tasks/code-review.md` 的 `result: PASS` 只在问题清单为空、且每条 FR 都有对应实现与通过的测试时写下。
