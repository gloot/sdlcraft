# 管理端 Design Token
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 引用 | 始终 | 页面不写色值，不写 `style`。`layout.css` 的 `:root` 与下表一致。间距和颜色只用这些变量 |

## 变量
| 变量 | 值 | 用途 |
| --- | --- | --- |
| --admin-navbar-h | 50px | 顶栏高度。顶栏和横向菜单、菜单项都用这个高度，不溢出 |
| --admin-block-gap | 5px | 同级区块间距。查询、工具栏、表格之间用它 |
| --admin-drawer-gap | 5px | 抽屉内表格与相邻文字的间距 |
| --admin-row-on | #eef3f8 | 列表选中行的温和背景 |
| --admin-parent-gap | 12px | 父子间距。主区内边距、抽屉内边距、卡片与子表 |
| --admin-drawer-line | #e5e6e7 | 抽屉表格浅实线 |
| --admin-drawer-head | #f5f7fa | 项名列和表头浅底 |
| --admin-drawer-bg | #fafafa | 抽屉正文底色 |
| --admin-text | #303133 | 正文。默认色调和无色调用它 |
| --admin-danger | #f56c6c | 色调「危险」。异常、失败、驳回 |
| --admin-success | #67c23a | 色调「成功」。完成、成功 |
| --admin-warning | #e6a23c | 色调「警告」。待处理、提醒 |
