# H5 区块
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 需求里出现这些词时，按组件列装入当前页。骨架从本端 `gallery.html` 的对应片段取，不整页复制。不要改成 App 的顶栏。不因新组件另建页面。 |



## 区块
| 需求里的词 | 页面标记 | 组件 | 来源 |
| --- | --- | --- | --- |
| 首页、推荐、促销 | `data-page="home"` | 搜索、主视觉、促销、商品卡 | 本端 `gallery.html` 内对应 `data-part` |
| 搜索、筛选 | `data-page="search"` | 类目下拉、商品格 | 本端 `gallery.html` 内对应 `data-part` |
| 无结果 | `data-page="search-empty"` | 空结果 | 本端 `gallery.html` |
| 详情、规格、颜色、数量、购买 | `data-page="product"` | 图册、规格、数量步进、支付方式、购买底栏、参数表、图文详情 | 本端 `gallery.html` 内对应 `data-part` |
| 店铺、评价列表 | `shop`、`reviews` | 店铺条、评价卡 | 本端 `gallery.html` 内对应 `data-part` |
| 购物车、结算、支付 | `cart`、`checkout`、`pay` | 购物车行、共同组成点名的组件、支付结果 | 本端 `gallery.html` 内对应 `data-part` |
| 支付未完成、地址、登录、账户 | `pay-fail`、`address`、`login`、`account` | 支付结果、地址卡、登录卡、账户头 | 本端 `gallery.html` 内对应 `data-part` |
| 收藏、优惠券、消息、客服、帮助、通知 | `fav`、`coupons`、`inbox`、`chat`、`help`、`notify` | 商品卡、券卡、消息行、客服会话、帮助折叠 | 本端 `gallery.html` 内对应 `data-part` |
| 订单、物流、售后 | `orders`、`order`、`track`、`refund` | 订单卡、物流时间轴、售后单 | 本端 `gallery.html` 内对应 `data-part` |
| 图表、地图、通栏、凭证、步骤 | `kit` 里同名 `data-part` | 同名组件 | 本端 `gallery.html` |
| 查询、日期、标签、步进、弹层 | `data-page="kit"` 与 `data-part="sheet"` | 查询、日期、标签、数量步进、底部弹层 | 本端 `gallery.html` |

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 购买区是商品页里已有的颜色、数量和底部按钮。需求有第二组规格时，按颜色那一行再加一组 chip。商品结果用 `.grid` 里的 `.card`，放在 `.phone` 的 `.page` 里。订单和消息才用 `.list`。行详情的项名和值表放进已有弹层。顶栏保留胶囊。 |