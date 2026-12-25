---
name: solution-design-other
description: Use when current_phase is design and state/project.md is 其他栈. 按目标项目已抽出的栈、结构、模型和接口写本次设计。
---

MUST: 按本文件 LOAD 读取，最前是当前任务关键文件。窗口里已有该节就回看；没有，或压缩、新会话、子会话里看不到该节，则读一次。读完其余文件后回看这些关键节，不整篇再读。本会话对话照常使用。
LOAD: openspec/{track}/design/_packet/index.md, openspec/{track}/design/_packet/{单位}.md, factory/phases/design-other.md
STOP-IF: 见文末常见错误表

# 其他栈方案设计
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 只读已批准的本次规格和材料包里的已有基线。不改规格，不写业务代码。不执行工作流栈的包名、`weis-*` 和 `{app}-ui` 规则 |

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 切包 | 始终 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase design` |
| 读入 | 始终 | 一次只读索引和当前这一份。不打开规格全文、发现稿全文、原话、仓库源码全文、交付页 html、压缩脚本和组件库 |
| 写入 | model | 只写 `data-model.md`、`dictionaries.md`、`database.md`、`migration.md`。已有实体和表能复用就复用，缺的按本次规格补 |
| 写入 | ui | 只写 `ui-spec.md`。界面落点跟本次页面，实现目录跟材料包「已有结构」 |
| 写入 | rest | 只写 `modules.md`、`openapi.yaml`、`coverage.md`。模块目录、包名、运行时和验证命令抄材料包「已有结构」与「已有栈」 |
| 接口 | 始终 | 已有路径能复用就复用。本次新增的路径写进本次 `openapi.yaml`。格式仍是 OpenAPI 3 |
| 验收 | 材料包有验收编号 | 覆盖和核心交互能对上这些编号。不改验收句子 |
| 进度 | `change_unit` 为空 | 写完把 `phase_step` 写成该材料包路径。三份都写完才进入确认 |
| 回改 | `change_unit` 是 `model`、`ui` 或 `rest` | 只写这一份。另两份保持不动 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 规格未批准 | 停下 |
| 材料包没有已有栈或目录 | 停下 |
| 把包名或目录改写成工作流的 `{basePackage}.modules.{模块码}`，而材料包「已有结构」不是这种包名 | 停下 |
| 打开了仓库源码全文或规格全文 | 停下 |
| 已有表或接口能复用却另起一套同名能力 | 停下 |
