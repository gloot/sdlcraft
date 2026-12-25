# PC 容器
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 落位 | 始终 | 对得上的组件落在 `library.md` 写明的父级里。对不上的按该端 token 造块。不写 `style`。 |

## 容器
| 组件 | 容器 |
| --- | --- |
| 搜索 | `data-part="search"` |
| 商品格、卡片 | `data-part="grid"`、`data-part="card"`。内部标记按 `library.md`「搜索与列表」的商品卡代码块。PC 不用 `ul.list` |
| 图册 | `data-part="gallery"`。一张大图 `data-role="hero"`，下方 `data-part="thumbs"` 横向小图，超出可滚动，点击换大图 |
| 规格、颜色 | 购买栏里的 `data-part="sku"`。单行可点，名称和库存同一行，高度低于控件，每项带库存 |
| 数量 | `.qty`。加减后重算该行价格 |
| 支付方式 | `data-part="pay"`，下拉，放在购买按钮上方 |
| 购买 | `data-part="dock"`。从左到右是立即下单、加入购物车。与数量、支付同属 `data-group="ops"`，组间用 `--gap` |
| 购物车行 | `data-part="cart-line"`。内部标记按 `library.md`「购物车、结算、支付」的 PC 代码块。数量和价格在最后一格内 |
| 订单状态 | `data-part="order-status"`。单号、方式、状态、发货、物流、时间 |
| 订单栏 | `data-part="order-board"`。左右 3:1。右栏 `data-part="order-side"` |
| 推荐商品 | `data-part="recommend"`。左图，右名称和简要描述 |
| 物流时间轴 | `data-part="track"`。上方单号和当前位置，下方竖排节点 |
| 非业务提示 | `data-float`，`title="非实现界面"`。不占布局 |
| 十个及以内的表单 | `data-part="dialog"` 的 `.form-grid`。一行两项 |
| 长输入、文本域 | `.span-2` |
| 超过十个字段的表单 | `data-part="form-page"`，不放进弹窗 |
| 工作台查询和表格 | `data-part="work"` |
| 图表 | `data-part="chart"` |
| 地图 | `data-part="map"` |
| 步骤、入驻 | `data-part="wizard"` 的 `.stepper` |
| 日历 | `data-part="calendar"` |
| 对比 | `data-part="compare"` |
| 凭证 | `data-part="upload"` |
| 客服 | `data-part="chat"`。气泡是 `data-part="bubble"`，文本域和发送在 `data-part="compose"`。不用 `ul.list` |
| 审核通过或驳回 | `data-part="audit"` |
| 短提示 | `tell`，不占布局 |

## 宽高
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 宽高 | 始终 | 宽高只看下表。商品卡仍走现有列数随父级的 `.grid`，卡内图宽随卡片、高宽相等，不是通栏横幅。通栏图、图表和地图的高随宽。 |

## 尺寸
| 名称 | 标记 | 宽 | 高 |
| --- | --- | --- | --- |
| 整行 | `.span-row` `data-span="row"` | 内容区全宽 | 随内容 |
| 通栏 | `.band` `data-span="band"` | 全宽 | 固定 56 |
| 半行 | `.pair` | 两列各半；窄于 1024 变一行 | 随内容 |
| 指标 | `.metric-grid` `.metric` `data-span="quarter"` | 桌面四列，窄屏两列 | 最低 88，不是方块 |
| 方块 | `img.block` `data-span="block"` | 固定 160 | 固定 160 |
| 缩略、凭证 | `img.block-sm`、`.upload` | 固定 64 | 固定 64 |
| 图表 | `.chart` `data-span="chart"` | 全宽 | 高随宽，16:7 |
| 地图 | `.map` `data-span="map"` | 全宽 | 高随宽，2:1 |
| 聊天 | `.chat` `data-span="chat"` | 全宽 | 不超过所在区域，内部滚动 |
| 日历 | `.calendar` | 全宽，七列 | 每格最低 40 |
| 审核条 | `.audit` `data-span="band"` | 全宽 | 最低 56 |
| 底栏 | `.dock` | 全宽贴底 | 控件高 40 |
| 登录、注册 | `.login-card` `.narrow`。每个输入项单独一行。左项名，右控件。不用 `form-grid` | 居中，最宽 400。单选和多选宽度随内容 | 最低 360。输入框高 `--ctl`，默认有边框。出错后仍一行一项 |
| 购买栏 | `.buybox` `data-part="buybox"` | 左图右信息 | 左图高 360 |
| 参数行、规格价行 | `.spec-row` `.sku-row` | 左名右值 | 行高 48 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 控件高度、圆角和地区色以 `mall.css` 与 `eu.css`、`sea.css`、`me.css`、`ea.css` 为准。生成时不另选一套密度或圆角。 |