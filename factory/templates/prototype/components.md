# 组件对照

## 原型只用下表的 `data-ui`。管理端直接使用 Element Plus 组件，资源在 `factory/templates/prototype/admin/`。PC、App、H5 的皮肤和目录读该行业 `industry.yaml`，资源在 `factory/templates/prototype/{行业码}/{端}/`。`library` 为真时，颜色只来自该目录 `tokens.md`，可组装的块只来自该目录 `library.md`。实现时 PC 换成 Ant Design 5，App 换成 Flutter Material，指定时换成 Cupertino。H5 未指定时实现为微信小程序基础组件，指定 uni-app 时换成同等组件。布局块用 `data-part`。保留字段、列、按钮意图和状态。禁止换成表外组件。
| data-ui | 原型写法 | admin · Element Plus | pc · Ant Design | app · Flutter | h5 |
| --- | --- | --- | --- | --- | --- |
| page | `section data-ui="page"` | 页面容器 | 页面容器 | Scaffold | page / view |
| query | `form data-ui="query"` | `el-form` `inline` | `Form` `layout="inline"` | 筛选区 | `form` |
| field | `label data-ui="field"` | `el-form-item` + `el-input`。字典、状态、枚举用 `el-select`。`label` 只写字段中文名 | `Form.Item` + `Input` / `Select` | TextField / Dropdown | `input` / `picker` |
| toolbar | `div data-ui="toolbar"` | `el-row` 按钮组。一个动作一个按钮 | `Space` | Row | `view` |
| button | `button data-ui="button" data-intent data-action` | `el-button`。`data-action` 只用 `filter`、`open-dialog`、`open-tab`、`transition`、`remove`、`save` | `Button` | ElevatedButton / OutlinedButton | `button` |
| table | `table data-ui="table"` | `el-table` + `el-table-column` | `Table` | 禁止。改用 list | 禁止。改用 list |
| pagination | `nav data-ui="pagination"` | `el-pagination` | `Pagination` | 滚动加载 | 上拉加载 |
| form | `form data-ui="form"` | `el-form` `label-width` | `Form` `layout="vertical"` | Form | `form` |
| list | `ul data-ui="list"` | 行列表 | `List` | ListView | `scroll-view` |
| card | `article data-ui="card"` | `el-card` | `Card` | Card | `view` |
| tabs | `nav data-ui="tabs"` | `el-tabs` | `Tabs` | TabBar | `view` 切换 |
| dialog | `dialog data-ui="dialog"` | `el-dialog` | `Modal` | `showDialog` | 页面内弹层 |
| empty | `p data-ui="empty"` | `el-empty` | `Empty` | 空状态文案 | 空状态文案 |
| message | `p data-ui="message"` | `ElMessage` | `message` | SnackBar | `showToast` |
| result | `p data-ui="result"` | `el-result` | `Result` | 整页状态 | 整页状态 |
| carousel | `section data-ui="carousel"` | `el-carousel` | `Carousel` | PageView | `swiper` |
| menu-scroll | `nav data-ui="menu-scroll"` | 横向 `el-menu` | 横向菜单 | 单行横滑 | `scroll-view` `scroll-x` |
| menu-grid | `nav data-ui="menu-grid"` | 宫格入口 | 宫格入口 | GridView | 宫格 `view` |
| menu-wrap | `nav data-ui="menu-wrap"` | 多列入口 | 多列入口 | Wrap | 多列 `view` |

`message` 固定在页面上方，一行，不占布局。只有 `data-action="save"` 可以提示「已保存」。删除、查询和状态操作提示该动作的结果。

`result` 只用于加载中、整页失败、无权限、整页成功。文案一行。

状态写在 `data-ui="page"` 的 `data-state`：`loading`、`ready`、`empty`、`none`、`error`、`denied`。块用 `data-show` 标明在哪些状态出现。`empty` 是全局空，`none` 是搜索无结果。

`html` 写 `data-client`、`data-nav`。该行业 `regions` 非空时，PC、App 与 H5 再写 `data-region`，取值来自 `regions`，默认 `region_default`，可以多选。`regions` 为空和管理端不写 `data-region`。`data-nav` 用 `replace`、`push`、`tab`。页面顺序见该端 `pages/index.md`。

h5 的运行时以 `design/modules.md` 为准。未指定时用微信小程序基础组件名。

`data-intent` 只使用 `primary`、`default`、`danger`、`text`。
