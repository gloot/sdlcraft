---
name: factory-start
description: 用一句话需求新开一条工厂轨道。已有进行中的轨道时拒绝。
argument-hint: "[一句话需求]"
---

MUST: 先读本文件再行动。用户原话先写入 `requirements/raw-requirement.md`，本会话对话照常使用。
LOAD: factory/HOT.md, openspec/current-track.yaml, factory/phases/discovery.md
<<<<<<< HEAD
WRITE: openspec/current-track.yaml, openspec/tracks.yaml, openspec/program.yaml, openspec/{track}/state/, openspec/{track}/requirements/raw-requirement.md, openspec/{track}/existing/
STOP-IF: 已有 active 轨道，且用户没有明确说归档

# 新开轨道

## 1. 读指针
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 指针 | 始终 | 读 `openspec/current-track.yaml` |
| 已有轨道 | `status: active` | 停止，并告诉用户当前轨道 |

## 2. 归档
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 归档 | 用户明确说归档 | 把该轨道在 `openspec/tracks.yaml` 标为 archived |
| 再开 | 用户明确说归档 | 指针改回 idle，然后再开新轨道 |

## 3. 建立轨道
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 目录 | 始终 | 用用户原话建立小写短横线目录名 |
| 状态 | 始终 | 复制 `factory/templates/state/` 到 `openspec/{track}/state/` |
| 原话 | 始终 | 写入 `requirements/raw-requirement.md` |
| 判定 | 始终 | 运行 `node factory/bin/detect_project.mjs --root <项目空间>` |
| 抽取 | 判定是其他栈 | 再运行 `node factory/bin/extract_existing.mjs --root <项目空间>`。缺目录结构或启动命令就停下 |
| 抽取 | 判定是新项目或工作流栈 | 不抽 `existing/` |

## 4. 指针
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 状态 | 始终 | 指针写成 `status: active` |
| 阶段 | 始终 | `current_phase` 写成 `discovery`。`phase_status` 写成 `IN_PROGRESS`。`next_action` 写成 `/factory-phase discovery` |

## 5. 进入发现
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 阶段卡 | 始终 | 立刻按 `factory/phases/discovery.md` 执行 |
| 派出 | 始终 | 派出 `product-manager`。任务里写上 `factory/skills/requirement-discovery/SKILL.md` |
| 名称 | 该名称不在可用子智能体里 | 停止。不要派出未命名的 SubAgent，也不要由主会话代写草案 |
| 代码 | 始终 | 此时不要先写代码 |
=======
WRITE: openspec/current-track.yaml, openspec/tracks.yaml, openspec/program.yaml, openspec/{track}/state/, openspec/{track}/requirements/raw-requirement.md
STOP-IF: 已有 active 轨道，且用户没有明确说归档

1. 读指针
- 读 `openspec/current-track.yaml`。
- `status: active` ⇒ 停止，并告诉用户当前轨道。

2. 归档
- 用户明确说归档 ⇒ 把该轨道在 `openspec/tracks.yaml` 标为 archived。
- 用户明确说归档 ⇒ 指针改回 idle，然后再开新轨道。

3. 建立轨道
- 用用户原话建立小写短横线目录名。
- 复制 `factory/templates/state/` 到 `openspec/{track}/state/`。
- 原话 ⇒ 写入 `requirements/raw-requirement.md`。

4. 指针
- 指针 ⇒ `status: active`。
- `current_phase` ⇒ `discovery`。
- `phase_status` ⇒ `IN_PROGRESS`。
- `next_action` ⇒ `/factory-phase discovery`。

5. 进入发现
- 立刻按 `factory/phases/discovery.md` 执行。
- 派出 `product-manager`。任务里写上 `factory/skills/requirement-discovery/SKILL.md`。
- 该名称不在可用子智能体里 ⇒ 停止。不要派出未命名的 SubAgent，也不要由主会话代写草案。
- 此时 ⇒ 不要先写代码。
>>>>>>> origin/main

## 6. 多模块
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 判断 | 用户原话明确要求分成多条轨道 | 才写 `openspec/program.yaml`。不因行业基线拆轨。未要求分轨时按第 5 节走一条轨道，模块划分留在发现的模块分组 |
| 一个模块 | 分不出第二个模块 | 按第 5 节派出 `product-manager` |
| 停住 | 本模块下一步是 code-review，还有模块不是 tested | 运行 `node factory/bin/program.mjs hold --root <项目空间>` |

用户参数：$ARGUMENTS
