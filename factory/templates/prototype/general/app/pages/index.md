# App 页面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 行业是 `general` 时先读本文件。只打开 `gallery.html` 里页面总览点名的 `data-page`。页面总览有的都做，没有的不另造。所有页面放进同一个 390 宽的手机框。顶栏和底栏只写一次，推进页也不拿掉底栏。不写 `data-region`。一行一项。 |

## 页面
| 页面 | 标记 | 内容 |
| --- | --- | --- |
| 登录 | `data-page="login"` `data-nav="push"` | 手机号、验证码，各占整行 |
| 类目 | `data-page="home"` `data-nav="tab"` | `data-part="list"` 进入各页 |
| 分组表单 | `data-page="form"` `data-nav="push"` | 一列字段，底部主按钮 |
| 记录 | `data-page="records"` `data-nav="push"` | `data-ui="list"` |
| 空态 | `data-page="empty"` `data-nav="push"` | `data-part="empty"` |
| 统计 | `data-page="stats"` `data-nav="tab"` | 两列指标、整行进度 |
| 我的 | `data-page="mine"` `data-nav="tab"` | 当前人、退出 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 索引没有的页面或容器停下并记下缺口。禁止 `data-ui="table"`。 |
## 扩展
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 加一行 | 人工新增一种页面 | 加在「页面」表。标记和内容写在该行。宽高只写在 `containers.md` |
| 引用 | 技能要提到同一页面 | 只写「按 `pages/index.md` 的该行」。不把版面再写一遍 |
| 项名 | 始终 | 样例字段换成该页页面总览的项名。不把样例页的字段抄进业务页 |
| 门禁 | 新结构要被机器核对 | 人再补 `check_gate` 的一条失败。模型不改已通过的需求规格和界面说明 |
| 反复违规 | 同一结构多次生成仍错，而表里没写 | 人补该行，再重新生成。不把原型倒写进需求规格或界面说明 |
