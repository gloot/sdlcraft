---
name: implementation-other
description: Use when current_phase is implement and state/project.md is 其他栈. 按目标项目已抽出的目录、分层和命令实现当前任务。
---

MUST: 按本文件 LOAD 读取，最前是当前任务关键文件。窗口里已有该节就回看；没有，或压缩、新会话、子会话里看不到该节，则读一次。读完其余文件后回看这些关键节，不整篇再读。本会话对话照常使用。
LOAD: openspec/{track}/tasks/task_detail_{task}.md, factory/phases/implement-other.md, openspec/{track}/tasks/current-task.md, openspec/{track}/state/runtime.md, openspec/{track}/existing/stack.md, openspec/{track}/existing/structure.md
STOP-IF: 见文末常见错误表

# 其他栈实现
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 按当前详设和 `existing/stack.md`、`existing/structure.md` 写出可运行的前后端。不执行工作流栈的分层、`weis-*`、`{app}-ui` 和 `VITE_APP_*` 规则 |

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 就绪 | 始终 | 先核详设 `## 就绪`。有一项没写上就停下 |
| 读入 | 始终 | 先读当前详设、`runtime.md`、`existing/stack.md`、`existing/structure.md`，再按详设 `## 依赖产物` 打开材料包和原型页。不打开规格全文和仓库无关目录 |
| 落点 | 始终 | 代码写入 `existing/structure.md` 里的实际目录。包名和分层跟该文件，不改写成工作流包名 |
| 界面 | 详设列了原型页 | 查询项、列、表单项和操作与原型同名。把这些落到原项目界面。不把原型 HTML 拷进业务工程 |
| 接口 | 始终 | 路径和字段跟本次设计切片。已有接口能复用就复用 |
| 运行清单 | 轨道没有 `state/runtime.md` | 按 `factory/templates/tasks/runtime-other.md` 创建，命令从 `existing/stack.md` 抄 |
| 验收 | 始终 | 实现覆盖详设 `## 验收` 里的每条编号 |
| 禁止 | 始终 | 不用 mock、样例数据、假返回或注释占位 |
| 缺口 | 角色、登录或落点没写上 | 分类写 `设计缺口`。只回改对应设计单位 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 详设 `## 就绪` 有一项没写上仍开始实现 | 停下 |
| 代码写进工作流目录，而 `existing/structure.md` 不是这些目录 | 停下 |
| 使用了 `weis-*`、`VITE_APP_*` 或 `{basePackage}.modules.{module}`，而项目基线没有这些 | 停下 |
| 用 mock、样例数据、假返回或注释占位充当实现 | 停下 |
| 读了未列入依赖产物的规格全文 | 停下 |
