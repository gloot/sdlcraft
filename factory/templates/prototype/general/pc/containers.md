# PC 容器
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 对不上、且本文件没有该容器时，停下并记下缺口。不要新造容器，也不要写 `style`。 |



## 容器
| 名称 | 标记 | 宽 | 高 |
| --- | --- | --- | --- |
| 顶栏、页脚 | `data-part="header"` `data-part="footer"` | 全宽 | 顶栏 56，页脚 48 |
| 侧栏 | `data-part="sidebar"` | 固定 200 | 随页面 |
| 内容 | `.wrap` | 最宽 1200 | 随内容 |
| 登录卡 | `data-page="login"` | 最宽 400 | 随内容 |
| 短字段 | `.form-grid` 里的 `.field` | 半行 | 输入高 36 |
| 长输入、文本域 | `.span-2` `data-span="row"` | 整行 | 文本域高 88 |
| 筛选 | `data-part="filter"` | 控件宽 200 | 高 36 |
| 表格 | `data-part="table"` | 整行 | 行高随内容 |
| 弹窗 | `data-part="dialog"` | 最宽 680 | 随内容 |
| 指标 | `.metric` `data-span="quarter"` | 四列 | 最低 88 |
| 进度 | `data-span="row"` | 整行 | 条高 8 |
| 空态 | `data-part="empty"` | 整行 | 内边距 48 |
