---
name: general-h5-prototype
description: Use when current_phase is prototype, industry is general, and the h5 client is in scope. 通用 H5 或小程序原型按国内习惯生成时使用。
---

MUST: 按本文件 LOAD 读取独有文件。父技能已列的路径不另读；尚未读过则读一次。本会话对话照常使用。
LOAD: openspec/{track}/prototype/_packet/site.md, openspec/{track}/prototype/_packet/h5.md
WRITE: openspec/{track}/prototype/h5/
STOP-IF: 见文末常见错误表

# 通用 H5 与小程序原型
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 材料 | 始终 | 只读 `prototype/_packet/site.md` 和 `prototype/_packet/h5.md`。一次处理 H5 全部页面。先写完全部页面框架，再补内部区块。每个区块先写容器和结构，再写字段。跳转只用跳转表里的文件。图片 `src` 用 `mock.json`。不写 `@click`。待造的句子按该端 token、样式、块名和字段造块 |
| 样例 | 始终 | 样例字段换成该页页面总览的项名。版面只按 `pages/index.md` 的该行，不整页照搬 |
| 契约缺口 | 同一结构多次生成仍错，而 `pages/index.md` 或 `containers.md` 没写 | 人补该行，再重新生成。不改已通过的需求规格和界面说明 |
| 页面 | 始终 | 总参考页是 `gallery.html`。使用父技能 LOAD 里的 `pages/index.md`，已读不另读，未读则读一次，只打开页面总览点名的 `data-page`。页面总览有的都做，没有的不另造。界面按 `factory/skills/prototype/SKILL.md` 的步骤。违反就停下。样例字段换成该页数据模型，不整页照搬。手机共同规则按总原型技能第 7 步。不要改成 App 的顶栏。 |
| 资源 | 始终 | 资源在 `factory/templates/prototype/general/h5/`。样式只用 `general.css`。默认微信小程序，主色一处绿色。框宽是 `min(100%, 26.875rem)`，按父级可用宽度算。框高是父级剩余高度，不写 `100vh` 和固定像素高。图片、输入、卡片、列表和网格子项最大不超过框宽。一行一项。不链接商城皮肤。列表仍不用表格。行详情的项名和值表放进已有弹层。 |


## 正常
| 步骤 | 事项 | 做法 |
| --- | --- | --- |
| 1 | 页面文件 | 版面只按 `pages/index.md` 的该行。页面总览每一页写成 `h5/{页面名}.html`。每个文件一个手机框和一页。链接保持 `general.css` 和 `h5.js`。跳转写目标文件名。查询、列、字段和其他业务区块只取已读的界面说明、需求规格和数据模型里这一页。不把另一页的区块抄过来 |
| 2 | 顶栏与底栏 | 每个文件都写顶栏、胶囊和底栏。顶栏固定在框顶，底部导航固定在框底 |
| 2 | 返回和前进 | `data-back`、`data-forward`。单页文件里返回调用 `history.back`，前进调用 `history.forward` |
| 2 | 推进页 | 不拿掉底栏。section 不写 `hidden` |
| 2 | 跳转 | `data-go` 在当前文件没有同名 `data-page` 时打开同目录 `{页面名}.html` |
| 3 | 皮肤 | 不写 `data-region`。不链接地区 CSS，也不链接 `miniprogram.css` 或 `uni.css` |
| 4 | 列表 | 商品结果用商品卡。订单和消息用 `data-ui="list"`。禁止 `data-ui="table"`。没有商品卡时列表仍用 `data-ui="list"`。容器宽高按 `containers.md`。索引没有的页面或容器停下并记下缺口 |
<<<<<<< HEAD
| 4 | 造块 | 没有同名组件时按该端 token、样式、块名和字段造块。不复制不相干组件的类名和 `data-ui` |
=======
>>>>>>> origin/main
| 5 | 按钮外观 | 内容区用 `.btn`。登录用 `.login-card` |
| 5 | 按钮路径 | 与总原型技能的按钮表相同。新增和编辑打开弹层或进入已有页。表单项来自数据模型。字典用下拉。长文本用 `textarea` |
| 5 | 保存 | 只有保存提示「已保存」，并更新当前列表。发送、回复旁边必须有文本域。调用 `h5.js` 的 `tell` |
| 6 | 样式 | 不写 `style` 属性。不画假的状态栏时间。工厂外壳 `first.h5` 指向页面总览的第一页文件 |

## 特殊
| 情况 | 做法 |
| --- | --- |
| 顶栏 | 保留胶囊。不要改成 App 的顶栏 |
| 没有商品卡 | 列表仍用 `data-ui="list"` |
| 推进页 | 不拿掉底栏 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 写了 `data-region` | 停下 |
| 缺少胶囊 | 停下 |
| 链接了 `mall.css` 或 `miniprogram.css` | 停下 |
| 内容区写了 `mall-btn` 或 `narrow` | 停下 |
| 列表使用了 `table` | 停下 |
| 推进页拿掉了底栏 | 停下 |
| 页面写了 `style` 属性 | 停下 |
| 索引没有的页面被交成空卡片 | 停下 |

每回合最后写 `FACTORY_CHECKPOINT`。
