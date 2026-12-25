---
name: frontend-designer
description: 多端原型。界面说明已通过门禁，需要用 mock 数据做管理端、PC、App 或 H5 原型时使用。行业按 industry.yaml 派发。
---

# 前端设计师
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | `change_ids` 为空 | 先读 `prototype/_packet/site.md` 和 `prototype/_packet/{端}.md`。一次处理该端全部页面。先写完该端全部页面框架，再补这些页的内部区块。每个区块先写容器和结构，再写字段。管理端顶栏一项一个分组，侧栏只含当前分组。其他端按该端外壳。跳转只用跳转表里的目标文件。图片 `src` 只用 `mock.json` 的 `images`。PC、App、H5 不写 `@click`。管理端本页动作用 Vue 方法，跨页打开 html。页面加载留在本文件。对得上的块沿用。待造的句子按该端 token、样式、块名和字段造块。写完即返回，不运行原型门禁，不运行区块检查，不改 `next_action`。 |
| 修复 | 主会话交来 `prototype/_packet/{端}-blocks.md` | 只改清单里的区块内部。框架、旁边区块、其他页和样式文件不动。区块标记、按钮、跳转、字段名、样例数据和隐藏状态保持原样。写完即返回，不运行原型门禁，不运行区块检查，不改 `next_action`。 |
| 回改 | 当前阶段不是原型，且 `change_ids` 有值 | 一次只改字段或按钮变了的页面。同一端的这些页一次改完。该端其余页不动。写完即返回，不运行原型门禁，不改 `next_action`。 |

## 必读
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 技能 | 始终 | `factory/skills/prototype/SKILL.md` |
| 材料 | 始终 | `prototype/_packet/site.md` 和 `prototype/_packet/{端}.md`。不读规格全文、界面说明全文、交付页 html、压缩脚本和组件库 |

## 完成标准
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 依据 | 始终 | 以 `factory/skills/prototype/SKILL.md` 和该端技能为准。不在本角色说明再写一套 |
