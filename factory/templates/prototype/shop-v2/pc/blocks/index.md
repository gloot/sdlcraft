# PC 区块
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 需求里出现这些词时，按组件列装入当前页。骨架从来源片段取，不整页复制。不因新组件另建页面。 |



## 区块
| 需求里的词 | 页面标记 | 组件 | 来源 |
| --- | --- | --- | --- |
| 首页、推荐、促销、秒杀 | `data-page="home"` | 页头点名的促销条、分类导航、商品格 | `stages/user.html` 内对应 `data-part` |
| 搜索、筛选 | `data-page="search"` | 类目、发货地、价格、商品格。主体不放第二条名称搜索。结果卡分名称、类目、价格 | `stages/user.html` 内对应 `data-part` |
| 搜索无结果 | `data-page="search-empty"` | 空结果 | `stages/user.html` |
| 详情、规格、颜色、数量、购买 | `data-page="product"` | 图册、规格、数量步进、支付方式、购买底栏、参数表、图文详情 | `stages/user.html` 内对应 `data-part` |
| 购物车 | `data-page="cart"` | 购物车行、结算条 | `stages/user.html` 内对应 `data-part` |
| 结算、支付 | `data-page="checkout"`、`pay` | 共同组成点名的组件、支付结果 | `stages/user.html` 内对应 `data-part` |
| 支付未完成 | `data-page="pay-fail"` | 支付结果 | `stages/user.html` |
| 订单、物流、评价 | `data-page="orders"` 起 | 订单栏、订单卡、推荐商品、物流时间轴 | `stages/user.html` 内对应 `data-part` |
| 评价列表、店铺 | `data-page="reviews"`、`shop` | 评价卡、店铺条 | `stages/user.html` 内对应 `data-part` |
| 地址簿、登录、账户、收藏、优惠券 | `address`、`login`、`account`、`fav`、`coupons` | 地址卡、登录卡、账户头、收藏、券卡 | `stages/user.html` 内对应 `data-part` |
| 消息、客服、帮助、通知 | `inbox`、`chat`、`help`、`notify` | 消息行、客服会话、帮助折叠 | `stages/user.html` 内对应 `data-part` |
| 地址、十个及以内的表单、弹窗 | `data-part="dialog"` | 弹窗 | `stages/dialogs.html` |
| 发布商品、超过十个字段的表单、店铺设置 | `data-part="form-page"` | 表单页 | `stages/seller.html` |
| 商品列表、活动、入驻 | `goods`、`promo`、`join` | 工作条里的对应块 | `stages/seller.html` |
| 上架、调拨 | `putaway`、`transfer` | 工作条里的对应块 | `stages/warehouse.html` |
| 交接、轨迹地图 | `handover`、`data-part="map"` | 轨迹地图 | `stages/logistics.html` |
| 商家、仓储、物流、售后 | `data-part="work"` | 工作条 | 对应阶段文件 |
| 图表、步骤、日历、对比、凭证、审核条 | `kit` 里同名 `data-part` | 同名组件 | `stages/kit.html` |
