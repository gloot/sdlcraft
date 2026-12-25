# PC 页面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 外壳 | 始终 | 外壳只装一次：顶栏 `data-part="header"`、侧栏 `data-part="sidebar"`、页脚 `data-part="footer"`。登录页单独全屏，不套这套外壳。 |
| 范围 | 始终 | 行业是 `general` 时先读本文件。只打开 `gallery.html` 里页面总览点名的 `data-page`。页面总览有的都做，没有的不另造。预览是 `gallery.html`。颜色以 `general.css` 为准。不写 `data-region`，不链接地区 CSS。 |
## 页面
| 页面 | 标记 | 内容 |
| --- | --- | --- |
| 登录 | `data-page="login"` | 手机号、验证码，整卡宽不超过 400 |
| 分组表单 | `data-page="form"` `data-part="form-page"` | 一行两项，长输入和文本域用 `.span-2` |
| 记录列表 | `data-page="list"` | 筛选 `data-part="filter"`、表格 `data-part="table"`、新增弹窗 |
| 空态 | `data-page="empty"` | `data-part="empty"` |
| 统计 | `data-page="stats"` | 四格指标、整行进度 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 表单 | 始终 | 十个及以内的字段用 `data-part="dialog"`，一行两项。超过十个字段写 `data-part="form-page"`。索引没有的页面或容器停下并记下缺口。 |
## 扩展
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 加一行 | 人工新增一种页面 | 加在「页面」表。标记和内容写在该行。宽高只写在 `containers.md` |
| 引用 | 技能要提到同一页面 | 只写「按 `pages/index.md` 的该行」。不把版面再写一遍 |
| 项名 | 始终 | 样例字段换成该页页面总览的项名。不把样例页的字段抄进业务页 |
| 门禁 | 新结构要被机器核对 | 人再补 `check_gate` 的一条失败。模型不改已通过的需求规格和界面说明 |
| 反复违规 | 同一结构多次生成仍错，而表里没写 | 人补该行，再重新生成。不把原型倒写进需求规格或界面说明 |
