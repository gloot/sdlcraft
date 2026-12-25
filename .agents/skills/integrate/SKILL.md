---
name: integrate
description: Use when a program has two or more module tracks and every module test has passed. 多模块测试齐了，要核对共用名、交接和按钮，再进入一次审查时使用。
---

MUST: 按本文件 LOAD 读取，最前是当前任务关键文件。窗口里已有该节就回看；没有，或压缩、新会话、子会话里看不到该节，则读一次。读完其余文件后回看这些关键节，不整篇再读。本会话对话照常使用。
LOAD: openspec/{track}/_packet/handoff.md, factory/phases/integrate.md
STOP-IF: 见文末常见错误表

# 模块整合

## 正常
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 范围 | 始终 | 只核对程序清单里的模块。不新写业务，不另加行业功能 |
| 切包 | 始终 | 主会话运行 `node factory/bin/phase_packet.mjs --root <项目空间> --phase integrate` |
| 读入 | 始终 | 只读 `openspec/{track}/_packet/handoff.md`。各模块状态动作和程序清单交接以材料包为准。不读各模块原话全文和发现稿全文。不用开工原话改写这些发现稿 |
| 核对 | 始终 | 运行 `node factory/bin/program.mjs check --root <项目空间>` |
| 收口 | 核对通过 | 把覆盖表和测试结果抄入整合轨道，供现有审查技能按原路径读取 |
| 下一步 | 抄完且 check --write 通过 | `/factory-phase code-review` |

## 特殊
| 情况 | 做法 |
| --- | --- |
| 清单少于两个模块 | 不走本阶段。该轨道按自己的 resume 进入审查 |
| 缺按钮、缺组成或名称不符 | 退回对应模块轨道，不在整合轨道改那一页 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 还有模块不是 tested | 停下 |
| 共用名、交接或按钮核对失败 | 停下 |
| 读了各模块原话全文或发现稿全文 | 停下 |
