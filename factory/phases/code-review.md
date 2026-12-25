MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/code-review/SKILL.md
WRITE: openspec/{track}/tasks/code-review.md, git 提交与 PR
STOP-IF: 任务索引仍有 pending、in_progress、blocked，或 code-review 不是 PASS

# 代码审查

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 代码审查。派出 `code-reviewer`。 |
| 每份 `test_result_T*.md` 都是 `result: PASS` | 始终 | 继续。 |
<<<<<<< HEAD
| `tasks/journey.md` 的 `result` 是 `PASS` | 始终 | 继续。 |
| `tasks/journey.md` 不存在，或不是 `PASS` | 始终 | 停下。不进入审查 |
=======
>>>>>>> origin/main
| 有一份是 `result: BLOCKED` | 始终 | 留在测试阶段。不回到 implement，也不进入审查。 |
| 有一份是 `result: FAIL` | 始终 | 回到 implement。 |

## 1. 审查记录
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 切包 | 始终 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase code-review`。审查只读 `tasks/_packet/review.md` |
| 读入 | 始终 | 材料包已含任务索引、覆盖行、功能编号、落点、接口的角色和登录、页面说明、测试结论和依赖路径。只再打开清单里的依赖产物。不打开未列入的规格全文、每份测试证据全文、交付页 html、压缩脚本和组件库 |
| 说明 | 始终 | 对照审查材料包和 diff，写入 `tasks/code-review.md`。 |
| 需求一致性 | 始终 | 功能点表里每一条 `IN_SCOPE` 各有一行。实现位置是仓库内真实文件。不把功能点名称写进界面可见文字。带查看且对象有组成时，落点含子对象必须项。结论写「通过」。缺一条不能通过。 |
| 安全 | 始终 | 鉴权、权限、输入校验、仓库里没有密钥。 |
| 实现禁令 | 始终 | 业务代码没有 mock、样例数据、假返回或注释占位。 |
| 设计一致性 | 始终 | 接口、表、页面没有未经批准的偏离。页面与依赖清单里的原型页一致。材料包有落点时，成功落页要到达，落页看见的对象要出现。会改数据的接口，角色和登录与材料包相同。 |

## 2. 未通过
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 结果 | 有未关闭问题 | `result: FAIL`，回到开发角色。 |
| 提交 | 有未关闭问题 | 禁止提交。 |

## 3. 提交与合并
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 前提 | `result: PASS` 并且 `node factory/bin/check_gate.mjs --phase code-review` 通过 | 按顺序做 |
| 1 | 始终 | 用 Conventional Commits 提交。 |
| 2 | 始终 | 推送 `factory/{track}`。 |
| 3 | 始终 | 创建 PR，调用 Gitea API。正文含审查结论和测试证据。 |
| 4 | PR 已创建 | 用同一 token 调用 Gitea 合并接口。 |

## 4. 远程
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| token | 始终 | 只读仓库根 `gitea.local` 里的 `GITEA_TOKEN`。 |
| `gitea.local` | 始终 | 写入 `.gitignore`。 |
| 没有 token | 该文件不存在，或没有 `GITEA_TOKEN` | 写 `BLOCKED_ON_GIT` 并停止。 |
| token | 始终 | 禁止写入仓库、文档、命令回显和对话。 |
| 推送或远程失败 | 始终 | 写 `BLOCKED_ON_GIT`。 |
| 声称合并 | 推送或远程失败 | 禁止声称已合并。 |
| 审查未通过 | 始终 | 钩子拒绝 `git commit`、`git push`、`gh pr create`、`gh pr merge` 和 Gitea 的 pulls 接口。 |

## 5. 通过后
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 交付页 | 始终 | 运行 `node factory/bin/render_deliverables.mjs`。 |
| 下一步 | 始终 | `next_action` 写成 `/factory-phase release`。 |

每回合最后写 `FACTORY_CHECKPOINT`。
