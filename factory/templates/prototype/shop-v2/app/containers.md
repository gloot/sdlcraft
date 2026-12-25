# App 容器
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 落位 | 始终 | 对得上的组件落在 `library.md` 写明的父级里。对不上的按该端 token 造块。不写 `style`。 |

## 容器
| 组件 | 容器 |
| --- | --- |
| 顶栏 | `data-part="header"` |
| 底部导航 | `nav.tabbar`，子项 `button.btn`。每项平分整行，高 `--bar`。未选中 `--app-ink`，`is-on` 用 `--app-primary`。无下划线，不写 `data-intent="text"` |
| 列表 | `data-part="list"` |
| 商品卡 | `data-part="card"` |
| 搜索 | `data-part="search"` |
| 图册 | `data-part="gallery"`。大图宽等于内容区，下方 `data-part="thumbs"` |
| 颜色、规格 | `data-part="sku"`。单行可点，名称和库存同一行，高度低于控件，每项带库存 |
| 数量 | `.qty`。加减后重算价格 |
| 支付方式 | `data-part="pay"`，下拉，在购买按钮上方 |
| 购买 | `data-part="dock"`。从左到右是立即下单、加入购物车 |
| 参数表 | `data-part="specs"`。在图文详情上面。项名格用 `--app-name`，内边距 `--app-cell` |
| 购物车行 | `data-part="cart-line"`。内部标记按 `library.md`「购物车、结算、支付」的手机代码块 |
| 订单状态 | `data-part="order-status"`。提交订单和订单详情都写 |
| 类目 | 查询行里的 `select`，首项「请选择类目」，与按钮对齐 |
| 弹层 | `data-part="sheet"` |
| 图表 | `data-part="chart"` |
| 地图 | `data-part="map"` |
| 客服 | `data-part="chat"`。气泡，以及同一行的文本域和发送 |
| 步骤 | `data-part="wizard"` |
| 凭证 | `data-part="upload"` |
| 通栏 | `data-part="band"` |
| 日历 | `.calendar`，七列占满手机宽 |
| 短提示 | `tell`，不占布局 |
| 登录、注册 | `.login-card`。每个输入项单独一行。左 `span` 项名，右控件。不用 `form-grid`，不用 `narrow`。出错后仍一行一项 |

## 不用半行，也不用最宽 400 的登录卡。表单一行一项，字段占满手机宽。
| 名称 | 标记 | 宽 | 高 |
| --- | --- | --- | --- |
| 整行 | `.span-row` | 手机内容全宽 | 随内容 |
| 通栏 | `.band` | 全宽 | 固定 48 |
| 指标 | `.metric-grid` `.metric` | 两列 | 最低 72，不是方块 |
| 方块 | `img.block-sm`、`.upload` | 固定 72 | 固定 72 |
| 图表 | `.chart` | 全宽 | 高随宽，16:7 |
| 地图 | `.map` | 全宽 | 高随宽，2:1 |
| 聊天 | `.chat` | 全宽 | 不超过所在区域，内部滚动 |
| 日历 | `.calendar` | 全宽，七列 | 每格最低 32 |
| 底栏 | `.dock` | 全宽贴底，按钮平分或换行 | 控件高 40 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 点击高度和圆角以 `material.css` 为准。指定 Cupertino 时只换 `cupertino.css`。地区只换 `eu.css`、`sea.css`、`me.css`、`ea.css`。 |