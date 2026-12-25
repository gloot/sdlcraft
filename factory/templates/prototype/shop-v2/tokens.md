# 商城 Design Token
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 颜色、字号、圆角、阴影和间距只来自本表。页面不写色值、字号或 `style`。造块用本表变量和该端已有类。地区 CSS 只改本表里的变量，不新增变量。 |
| 电脑 | 始终 | PC 的变量写在 `pc/eu.css`、`pc/sea.css`、`pc/me.css`、`pc/ea.css`，由 `pc/mall.css` 使用。疏密从松到紧是欧洲、中东、东南亚、东亚。 |
| 手机 | 始终 | App 与 H5 的变量写在各端的 `eu.css`、`sea.css`、`me.css`、`ea.css`，由 `material.css`、`cupertino.css`、`miniprogram.css`、`uni.css` 使用。 |


## 电脑变量
| 变量 | 用途 |
| --- | --- |
| `--mall-bg` `--mall-ink` | 页面底色、文字 |
| `--mall-primary` `--mall-accent` | 主按钮、强调 |
| `--mall-card` `--mall-line` `--mall-head` | 卡片底色、描边、参数名浅底 |
| `--mall-muted` `--mall-was` `--mall-danger` | 辅助文字、划线价、危险色 |
| `--mall-ok-bg` `--mall-ok-ink` `--mall-err-bg` | 成功提示底色和文字、失败提示底色 |
| `--mall-radius` `--mall-width` | 圆角、版心 |
| `--mall-space` `--mall-gap` `--mall-label` | 页边距、块间距、标签间距 |
| `--mall-font` `--mall-ui` | 正文字体、界面字体 |


## 手机变量
| 变量 | 用途 |
| --- | --- |
| `--app-bg` `--app-ink` | 页面底色、文字 |
| `--app-primary` `--app-accent` | 主按钮、强调 |
| `--app-card` `--app-line` `--app-name` | 卡片底色、描边、项名格背景 |
| `--app-muted` `--app-was` `--app-danger` | 辅助文字、划线价、危险色 |
| `--app-ok-bg` `--app-ok-ink` `--app-err-bg` | 成功提示底色和文字、失败提示底色 |
| `--app-radius` | 圆角 |
| `--app-space` `--app-gap` `--app-label` | 页边距、块间距、标签间距 |
| `--app-cell` | 表格内边距 5px |
| `--app-font` | 正文字体 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 控件高度以各端皮肤 CSS 为准，地区文件不改控件高度。 |
## 语义
| 语义 | PC | App、H5 |
| --- | --- | --- |
| 说明 | 始终 | 新行业先保持这些变量名，只改值。PC 用 `--mall-*`，App 和 H5 用 `--app-*`。页面不写色值。 |
| 页面底、文字 | `--mall-bg` `--mall-ink` | `--app-bg` `--app-ink` |
| 主按钮、强调 | `--mall-primary` `--mall-accent` | `--app-primary` `--app-accent` |
| 卡片、描边、项名浅底 | `--mall-card` `--mall-line` `--mall-head` | `--app-card` `--app-line` `--app-name` |
| 辅助文字、划线价、危险 | `--mall-muted` `--mall-was` `--mall-danger` | `--app-muted` `--app-was` `--app-danger` |
| 成功、失败 | `--mall-ok-bg` `--mall-ok-ink` `--mall-err-bg` | `--app-ok-bg` `--app-ok-ink` `--app-err-bg` |
| 圆角、版心 | `--mall-radius` `--mall-width` | `--app-radius` |
| 页边距、块间距、标签间距 | `--mall-space` `--mall-gap` `--mall-label` | `--app-space` `--app-gap` `--app-label` |
| 正文字体、界面字体 | `--mall-font` `--mall-ui` | `--app-font` |
| 表格内边距 | 参数表沿用 `--mall-head` | `--app-cell` |
