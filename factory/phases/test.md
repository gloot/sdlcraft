MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/testing/SKILL.md
<<<<<<< HEAD
WRITE: openspec/{track}/tasks/test_result_{task}.md, 该详设的门禁清单, openspec/{track}/tasks/task-plan.md, openspec/{track}/tasks/journey.md, openspec/{track}/state/
=======
WRITE: openspec/{track}/tasks/test_result_{task}.md, 该详设的门禁清单, openspec/{track}/tasks/task-plan.md, openspec/{track}/state/
>>>>>>> origin/main
STOP-IF: runtime.md 不存在、缺陷未改完、更早的任务不是 passed、或任务门禁不是 PASS

# 测试

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 测试。派出 `tester`。 |
| 读入 | 始终 | 只读当前详设、`runtime.md` 和详设 `## 依赖产物` 列出的材料包与原型页。不读未列入的规格全文、交付页 html、压缩脚本和组件库 |
<<<<<<< HEAD
| 失败 | 分类是实现缺陷 | 记失败，并把每一条缺陷交回开发角色 |
| 失败 | 分类是设计缺口 | 只回改对应的 `model`、`ui` 或 `rest`。不回到发现 |
| 失败 | 分类是环境问题或测试设施问题 | 写 `BLOCKED`。不退回 implement |
| 失败 | 同一根因已失败两次 | 写 `BLOCKED` 并停下 |
=======
| 失败 | 始终 | 记失败，并把每一条缺陷交回开发角色。 |
>>>>>>> origin/main
| 失败证据 | 始终 | 禁止只写进证据后结束回合。 |

## 1. 清单
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 读 `state/runtime.md` | 始终 | 读 `state/runtime.md`。 |
| 文件不存在，或某一行没有检查或启动命令 | 始终 | 退回 implement 补清单。 |
| 启动方式 | 始终 | 禁止搜索。 |

## 2. 命令
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 只执行清单里的检查或启动命令 | 始终 | 只执行清单里的检查或启动命令。 |
| 命令原文 | 始终 | 写入测试结果。 |
| 某一项失败 | 始终 | 记这一项。 |
| 失败后 | 始终 | 禁止改试 localhost、WSL 或 Docker。 |

## 3. 通过标准
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 服务 | 始终 | 按清单命令启动，或前端按清单命令打开。 |
| 只编译通过 | 始终 | 不算通过。 |
| 样例 | 业务代码或页面用样例数据、mock、假返回或写死的演示行充当结果 | 记失败，退回 implement。不写通过 |

## 4. 四类
| 事项 | 条件 | 做法 |
| --- | --- | --- |
<<<<<<< HEAD
| 细则 | 始终 | `factory/skills/testing/SKILL.md`。验证以详设 `## 验证` 的规则、接线、界面为准 |
=======
| 细则 | 始终 | `factory/skills/testing/SKILL.md`。层级以详设 `## 验证` 为准。 |
>>>>>>> origin/main
| 落点 | 详设 `## 落点` 有成功落页 | 黑盒核对成功落页上有落页看见的对象 |
| 登录 | 详设接口表的登录是「要」 | 按 `runtime.md` 的登录行执行。登录是「不要」时，不把缺登录记失败。格子是空的记失败 |
| 安全 | 详设页面说明里通知、预警、审批、审计不是「无」 | 黑盒核对有没有到达。写成「无」的不记失败。该块缺失记失败 |
| `.env` 行不是已就绪，也不是不适用 | 始终 | `result: BLOCKED` 并停止。留在测试阶段，不退回 implement。不把 `.env` 的值写入结果。 |
| 结果词 | 始终 | 只用 `通过`、`不适用`、`失败`。`不适用` 的同一行写 `原因：`。 |
<<<<<<< HEAD
| 有 `失败` 且分类是实现缺陷，或只有编译通过 | 始终 | `result: FAIL`，退回 implement。 |
| 有 `失败` | 始终 | 未通过写分类和根因 |
=======
| 有 `失败`，或只有编译通过 | 始终 | `result: FAIL`，退回 implement。 |
>>>>>>> origin/main
| 失败 | 始终 | 禁止改断言，禁止删测试。 |

## 5. 用户准备
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 「由谁准备」为用户且状态不是已就绪 | 始终 | 按 `factory/phases/ask.md` 用分组选择器一次提交。 |
| 推荐项 | 始终 | 放第一项，并带上该行默认值。 |
| 用户未准备好 | 始终 | 写 `result: BLOCKED` 并停止。 |

## 6. 记录
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 全部通过后 | 始终 | `test_result_{task}.md` 写 `result: PASS`。 |
| 本任务的每一条功能点 | 始终 | 写入「功能点」表，结果写「通过」。缺一条不能通过。 |
| 全部通过后 | 始终 | 把详设里的四项清单改成 `- [x]`。`不适用` 也是结果。 |
| 全部通过后 | 始终 | 运行 `node factory/bin/check_gate.mjs --phase task --task <当前任务>`。 |

## 7. 下一任务
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 脚本 `PASS` 后 | 始终 | 运行 `node factory/bin/render_deliverables.mjs`。 |
| 脚本 `PASS` 后 | 始终 | 把该行改为 `passed`。 |
| 有下一行 | 始终 | 改为 `in_progress`，并立刻开始实现。 |
<<<<<<< HEAD
| 没有下一行 | 始终 | 主会话按各任务材料包的落点和任务索引核对本期主线，写出 `tasks/journey.md`。不打开规格全文 |
| 没有下一行 | `tasks/journey.md` 的 `result` 是 `PASS` | `current_phase` 写成 `code-review`，`next_action` 写成 `/factory-phase code-review` |
| 没有下一行 | `tasks/journey.md` 的 `result` 是 `FAIL` | 停下。不进入审查 |
=======
| 没有下一行 | 始终 | `current_phase` 写成 `code-review`，`next_action` 写成 `/factory-phase code-review`。 |
>>>>>>> origin/main

## 8. 失败
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 脚本失败 | 始终 | 任务保持未通过。 |
<<<<<<< HEAD
| 脚本失败 | 分类是实现缺陷 | `next_action` 写成要改的缺陷，并回到 implement |
| 脚本失败 | 分类是设计缺口 | 只回改对应设计单位。不回到发现 |
| 脚本失败 | 分类是需求缺口 | 停下并写明缺口。不在测试阶段补需求 |
| 脚本失败 | 分类是环境问题或测试设施问题 | 写 `BLOCKED`。不退回 implement |
| 脚本失败 | 同一根因已失败两次 | 写 `BLOCKED` 并停下 |
=======
| 脚本失败 | 始终 | `next_action` 写成要改的缺陷，并回到 implement。 |
>>>>>>> origin/main
| 脚本失败 | 始终 | 禁止把下一行改成 `in_progress`。 |

每回合最后写 `FACTORY_CHECKPOINT`。
