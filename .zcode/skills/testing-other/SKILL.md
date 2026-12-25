---
name: testing-other
description: Use when current_phase is test and state/project.md is 其他栈. 按 runtime.md 里从原项目抄来的命令验证当前任务。
---

MUST: 按本文件 LOAD 读取，最前是当前任务关键文件。窗口里已有该节就回看；没有，或压缩、新会话、子会话里看不到该节，则读一次。读完其余文件后回看这些关键节，不整篇再读。本会话对话照常使用。
LOAD: openspec/{track}/tasks/task_detail_{task}.md, factory/phases/test-other.md, openspec/{track}/tasks/current-task.md, factory/templates/tasks/test-result.md, openspec/{track}/state/runtime.md
WRITE: openspec/{track}/tasks/test_result_{task}.md
STOP-IF: 见文末常见错误表

# 其他栈测试
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 只执行 `runtime.md` 里的命令。不改用工作流的 Maven `*Test` / `*IT` 或 8080/8081，除非清单里本来就是这些命令 |

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 读入 | 始终 | 只读当前详设、`runtime.md` 和详设依赖产物 |
| 验证 | 始终 | 按详设规则、接线、界面里写成「要」的项执行 |
| 验收 | 始终 | 每条验收编号写通过或失败 |
| 命令 | 始终 | 命令原文写入测试结果。失败后不改试其他地址 |
| 结果词 | 始终 | 只用 `通过`、`不适用`、`失败` |
| 分类 | 有失败 | 写分类、根因和说明。分类只用既有六类 |
| 通过 | 没有失败 | `result: PASS` |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 执行了清单以外的工作流默认测试命令 | 停下 |
| 失败后仍写通过 | 停下 |
| 本任务有验收编号没有逐条写结果 | 停下 |
| `runtime.md` 仍有占位符 | 停下 |
