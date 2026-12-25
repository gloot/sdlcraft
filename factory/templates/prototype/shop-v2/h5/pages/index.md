# H5 与小程序页面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 先读本文件。页面顺序与 App 相同，只打开 `gallery.html` 里页面总览点名的 `data-page`。页面总览有的都做，没有的不另造。所有页面放进同一个手机框。顶栏、胶囊和底部导航只写一次，推进页也不拿掉。胶囊是 `data-part="capsule"`。容器宽高见 `containers.md`。 |

## 页面
| 页面 | 标记 | 顺序 |
| --- | --- | --- |
| 首页 | `data-page="home"` `data-nav="tab"` | 搜索、主视觉、促销、推荐、商品卡 |
| 搜索 | `data-page="search"` `data-nav="tab"` | 类目下拉、商品卡。下拉首项是请选择类目，与筛选按钮同一行 |
| 无结果 | `data-page="search-empty"` `data-nav="push"` | 空状态、推荐卡 |
| 商品 | `data-page="product"` `data-nav="push"` | 与 PC 相同：大图、小图、名称、价格、单行规格、数量、支付方式、立即下单、加入购物车、参数表、图文详情。规格名称和库存同一行，高度低于控件 |
| 店铺 | `data-page="shop"` `data-nav="push"` | 店头、通栏、商品卡 |
| 评价 | `data-page="reviews"` `data-nav="push"` | 评分、评价卡 |
| 购物车 | `data-page="cart"` `data-nav="tab"` | 直接子节点只有复选框、图片、`.cart-main`。名称、商家、规格、优惠、价格和数量写在 `.cart-main` 内 |
| 结算 | `data-page="checkout"` `data-nav="push"` | 展示项读界面说明「共同组成」，与同名 PC 页相同。手机纵向排列 |
| 地址 | `data-page="address"` `data-nav="push"` | 地址卡、新增 |
| 支付 | `data-page="pay"` `data-nav="push"` | 结果、订单号 |
| 支付未完成 | `data-page="pay-fail"` `data-nav="push"` | 结果、重新支付 |
| 登录 | `data-page="login"` `data-nav="push"` | 邮箱、密码，各占整行 |
| 账户 | `data-page="account"` `data-nav="tab"` | 头像行、地址、券、收藏、消息、通知 |
| 收藏 | `data-page="fav"` `data-nav="push"` | 商品卡 |
| 优惠券 | `data-page="coupons"` `data-nav="push"` | 券行 |
| 消息 | `data-page="inbox"` `data-nav="push"` | 会话行 |
| 客服 | `data-page="chat"` `data-nav="push"` | 气泡，文本域和发送同一行 |
| 帮助 | `data-page="help"` `data-nav="push"` | 说明卡 |
| 通知 | `data-page="notify"` `data-nav="push"` | 通知卡 |
| 订单 | `data-page="orders"` `data-nav="tab"` | 订单卡。不放推荐。查看进入订单详情 |
| 订单详情 | `data-page="order"` `data-nav="push"` | 订单状态和物流时间轴在同一页。售后进入售后页 |
| 物流 | `data-page="track"` `data-nav="push"` | 单号、当前位置、竖排节点 |
| 售后 | `data-page="refund"` `data-nav="push"` | 类型、原因、说明、提交 |
| 组件 | `data-page="kit"` `data-nav="tab"` | 查询、日期、标签、步进、占位、底部弹层 |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 底部导航用 `data-part="tabbar"`，每一页都在。推进页可以在内容底部再放主按钮。列表用 `data-ui="list"`。 |
| 补充 | 始终 | 索引没有该页或该容器时，停下并记下缺口。不要交顶栏加两个空区块当页面。 |
| 地区 | 始终 | 地区默认 `eu`。每个选中的地区都链接 CSS。默认显示 `eu`；未选 `eu` 时显示第一个。地区按钮不放进业务页。多个地区只写在外壳左侧地区栏。`me` 从右向左。指定 uni-app 时只换 `uni.css`，胶囊隐藏，页面结构不变。 |