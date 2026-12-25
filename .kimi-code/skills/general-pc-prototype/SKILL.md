---
name: general-pc-prototype
description: Use when current_phase is prototype, industry is general, and the pc client is in scope. 通用 PC 原型按国内习惯的表单、列表和统计生成时使用。
---

MUST: 按本文件 LOAD 读取独有文件。父技能已列的路径不另读；尚未读过则读一次。本会话对话照常使用。
LOAD: openspec/{track}/prototype/_packet/site.md, openspec/{track}/prototype/_packet/pc.md
WRITE: openspec/{track}/prototype/pc/
STOP-IF: 见文末常见错误表

# 通用 PC 原型
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 材料 | 始终 | 只读 `prototype/_packet/site.md` 和 `prototype/_packet/pc.md`。一次处理 PC 全部页面。先写完全部页面框架，再补内部区块。每个区块先写容器和结构，再写字段。跳转只用跳转表里的文件。图片 `src` 用 `mock.json`。不写 `@click`。待造的句子按该端 token、样式、块名和字段造块 |
| 样例 | 始终 | 样例字段换成该页页面总览的项名。版面只按 `pages/index.md` 的该行，不整页照搬 |
| 契约缺口 | 同一结构多次生成仍错，而 `pages/index.md` 或 `containers.md` 没写 | 人补该行，再重新生成。不改已通过的需求规格和界面说明 |
| 页面 | 始终 | 总参考页是 `gallery.html`。使用父技能 LOAD 里的 `pages/index.md`，已读不另读，未读则读一次，只打开页面总览点名的 `data-page`。页面总览有的都做，没有的不另造。界面按 `factory/skills/prototype/SKILL.md` 的步骤。违反就停下。样例字段换成该页数据模型，不整页照搬。 |
| 资源 | 始终 | 资源在 `factory/templates/prototype/general/pc/`。样式只用 `general.css`。字体是苹方、微软雅黑和系统无衬线。主色一处。圆角不超过 8。不链接商城皮肤。 |


## 正常
| 步骤 | 事项 | 做法 |
| --- | --- | --- |
| 1 | 页面文件 | 版面只按 `pages/index.md` 的该行。页面总览每一页写成 `pc/{页面名}.html`。每个文件只放这一页。链接保持 `general.css` 和 `pc.js`。查询、列、字段和其他业务区块只取已读的界面说明、需求规格和数据模型里这一页。不把另一页的区块抄过来 |
| 2 | 外壳 | 每个文件自带顶栏、侧栏、页脚。跳转写目标文件名 |
| 3 | 地区 | 不写 `data-region`。不链接 `eu.css`、`sea.css`、`me.css`、`ea.css` |
| 4 | 表单 | 分组表单和弹窗只按 `pages/index.md` 的对应行 |
| 5 | 容器 | 宽高按 `containers.md`。索引没有的页面或容器停下并记下缺口 |
<<<<<<< HEAD
| 5 | 造块 | 没有同名组件时按该端 token、样式、块名和字段造块。不复制不相干组件的类名和 `data-ui` |
=======
>>>>>>> origin/main
| 6 | 保存 | 保存和提交调用 `pc.js` 的 `tell`。不把结果文案插入表格 |
| 7 | 样式 | 不写 `style` 属性。工厂外壳 `first.pc` 指向页面总览的第一页文件 |

## 特殊
| 情况 | 做法 |
| --- | --- |
| 登录页 | 单独全屏 |
| 十个及以内的字段 | 放进弹窗 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 写了 `data-region` | 停下 |
| 链接了地区 CSS | 停下 |
| 十个及以内的表单未用弹窗 | 停下 |
| 页面写了 `style` 属性 | 停下 |
| 索引没有的页面被交成空卡片 | 停下 |

每回合最后写 `FACTORY_CHECKPOINT`。
