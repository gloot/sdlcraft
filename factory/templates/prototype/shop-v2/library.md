# 商城组件库

## 版面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 先链接本端皮肤和 `tokens.md`，再只从本表取组件，按页面总览从上到下组装。写一个组件时，整行照用：元素标签、类与修饰、令牌、宽高都不改。本表没有的组件按该端 token、样式和字段造块。不写色值，不换另一端的皮肤。PC 竖排区块的直接子块默认有 `--gap`，含购买栏、分栏、订单栏、表单、卡片和没有类名的信息列。横向条、表格和商品图不加这层间距。 |
| 补充 | 始终 | PC 用 Tailwind 3.4.17 和 `mall.css`。App 用 `material.css`，需要 iOS 观感时改 `cupertino.css`。H5 用 `miniprogram.css`，指定 uni-app 时改 `uni.css`。不改用其他前端框架。 |
| 补充 | 始终 | 父级只写下面四种： |
| 补充 | 始终 | - 外壳：`data-shell="mall"` 内、内容槽外。默认只放页头、页脚。促销条和分类导航只在该页组件树写了同名组件时才放。 |
| 补充 | 始终 | - 版心：带 `mall-wrap` 的 `data-shell="content"`。 |
| 补充 | 始终 | - 顶栏外：`.phone` 内、`.page` 外。只放顶栏、胶囊、底部导航。 |
| 补充 | 始终 | - 手机页：`.phone` 里的 `.stage` 里的 `.page`。框宽是 `min(100%, 26.875rem)`，按父级可用宽度算。框高是父级剩余高度，不写 `100vh` 和固定像素高。通栏图、图表和地图的高随宽。控件、缩略图和方块仍用组件尺寸。 |
| 补充 | 始终 | PC 的 `.sheet` 是表格。App 和 H5 的 `.sheet` 是底部弹层。两端不要混用。App 和 H5 不用宽表，订单和消息用 `.list`。商品结果只用 `.grid` 里的 `.card`。同一页面名出现在两个及以上端时，展示项以界面说明「共同组成」为准，各端只改排版。 |
## 外壳与导航
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 促销条 | `div` | `class="promo"` `data-part="promo"` | `--mall-primary` 或 `--app-primary`，间距 `--mall-gap` 或 `--app-gap` | 通栏，高随内容 | 外壳 | 仅当该页组件树有本组件。句子来自文案表，不沿用样例里的促销句 |
| 页头 | `header` | `class="mall-header"` `data-part="header"` | `--mall-card` `--mall-line` `--mall-gap` | 通栏，高随内容 | 外壳 | 底色通栏。标志、搜索、账户、购物车放在内部的 `mall-wrap`，与主区域左右对齐。搜索框不预填商品名 |
| 分类导航 | `nav` | `class="subnav"` `data-part="nav"` | `--mall-ink` `--mall-gap` | 通栏，项高 `--ctl` | 外壳 | 项是字典里的类目。点击后筛选当前列表。不把组件名当成按钮 |
| 页脚 | `footer` | `class="mall-footer"` `data-part="footer"` | `--mall-card` `--mall-gap` | 通栏，高随内容 | 外壳 | 底色通栏。帮助、配送、售后、商家放在内部的 `mall-wrap`，与主区域左右对齐。每栏只用该栏自己的句子 |
| 顶栏 | `header` | `class="bar"` `data-part="header"` | `--app-card` `--app-line` `--app-ink` | 通栏，高 `--bar` | 顶栏外 | 标题与返回。子项是 `button` |
| 胶囊 | `span` | `class="capsule"` `data-part="capsule"` | `--app-card` `--app-line` | 宽随内容，高 28 | 顶栏外 | H5 右上角，只写一次 |
| 底部导航 | `nav`，子项 `button` | `class="tabbar"` `data-part="tabbar"`。子项 `class="btn"`，当前页只一项 `is-on`。不写 `data-intent="text"` | 未选中 `--app-ink`，选中 `--app-primary`，底 `--app-card`，线 `--app-line` | 每项 `flex:1` 平分整行，高 `--bar`，无下划线 | 顶栏外 | 首页、类目、购物车、我的 |
| 面包屑 | `nav` | `class="crumb"` `data-part="crumb"` | `--mall-muted` `--mall-gap` | 通栏，高 `--ctl` | 版心 | 列表到详情的层级。只用于 PC |
| 返回 | `button` | `class="back btn"` `data-part="back"` `data-ui="button"` `data-intent="text"` | `--app-primary` | 高 `--ctl`，宽随内容 | 顶栏外 | 放进顶栏，与系统返回同一目标 |
| 地区、币种、语言 | `aside`，子项 `button` | 原型外壳 `data-shell="region"` | `--mall-ink` 或外壳色 | 宽随外壳 | 外壳左侧 | 文案只指这里切换的句子。不放进业务页，也不做成页内按钮。多个地区由外壳一次切换全部 `data-copy`。不改商品名称和价格 |
| 非业务提示 | `p` | `data-float` `title="非实现界面"` | `--mall-card` 或 `--app-card` | 不占布局 | 对应块内绝对定位 | 不是业务功能的说明不占布局。确需在原型里指出时，浮在该块上方，可拖动。页面不写页面名或功能说明 |
| 购物车角标 | `span` | `class="cart-badge"` `data-part="cart"` | `--app-accent` 或 `--mall-accent` | 高 18，宽随数字 | 页头或底部导航内 | 数量 |
| 分享 | `button` | `class="share"` `data-part="share"` `data-ui="button"` | `--app-primary` 或 `--mall-primary` | 高 `--ctl`，宽随内容 | 版心或手机页 | 商品、店铺、活动 |
| 更多菜单 | `button` | `class="more"` `data-part="more"` | `--app-ink` | 高 `--ctl`，宽随内容 | 顶栏外 | 顶栏收起的次要动作 |

## 首页与导购
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 轮播 | `div` | `data-ui="carousel"` `data-part="hero"` | `--mall-radius` 或 `--app-radius` | 宽随父级，高按比例随宽 | 版心或手机页 | 一屏一条主广告 |
| 宫格入口 | `nav` | `data-ui="menu-grid"` | `--app-gap` `--app-ink` | 宽随父级，一行 4 或 5 个 | 手机页 | 图标在上 |
| 横滑菜单 | `nav` | `data-ui="menu-scroll"` | `--mall-gap` 或 `--app-gap` | 单行不换行，高 `--ctl` | 版心或手机页 | 分类、频道 |
| 多列入口 | `nav` | `data-ui="menu-wrap"` | `--mall-gap` | 宽随版心 | 版心 | PC 分类页 |
| 通栏 | `div` | `class="band"` `data-part="band"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容，最低 48 | 版心或手机页 | 活动条、信任条 |
| 倒计时 | `div` | `class="flash"` `data-part="flash"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 秒杀、限时。数字用 `.count` |
| 楼层标题 | `h2` | `class="floor"` `data-part="floor"` | `--mall-ink` 或 `--app-ink`，间距 `--mall-gap` 或 `--app-gap` | 通栏，高 `--ctl` | 版心或手机页 | 楼层名和一个「更多」 |
| 商品横滑 | `div` | `class="rail"` `data-part="rail"` | `--mall-gap` 或 `--app-gap` | 宽随父级，单行可滑 | 版心或手机页 | 露出下一张边缘。子项只能是商品卡 |
| 品牌墙 | `div` | `class="brands"` `data-part="brands"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随父级，项高随内容 | 版心或手机页 | 品牌标志 |
| 优惠券条 | `div` | `class="coupon-bar"` `data-part="coupon-bar"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 领取 |
| 公告 | `p` | `class="notice"` `data-part="notice"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随一行 | 版心或手机页 | 一行 |

## 搜索与列表
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 查询 | `form` | `class="query"` 或 `class="mall-search"` `data-ui="query"` | `--mall-gap` 或 `--app-gap`，控件描边 `--mall-line` 或 `--app-line` | 宽占满父级，控件高 `--ctl` | 版心、手机页或页头 | 内部标记按本节查询代码块。PC 名称搜索只在页头。手机类目用下拉槽，首项「请选择」加项名，与同一行的按钮垂直居中。不在下拉上方再写类目。搜索块下不写页面说明 |
| 商品格 | `div` | `class="grid"` `data-part="grid"` | `--mall-gap` 或 `--app-gap` | 宽占满父级，列数随父级宽度增减 | 版心或手机页 | 商品结果的唯一容器 |
| 商品卡 | `article` | `class="card"` `data-part="card"` `data-ui="card"` | `--mall-card` `--mall-line` `--mall-radius` 或 `--app-card` `--app-line` `--app-radius` | 宽随所在格，图宽随卡、高宽相等 | 商品格或商品横滑内 | 内部标记按本节商品卡代码块。根占满所在格 |
| 排序条 | `div`，子项 `button` | `class="sortbar"` `data-part="sort"` | `--mall-gap` 或 `--app-gap` | 宽占满父级，项高 `--ctl`，从左排列 | 版心或手机页 | `data-sort` 写排序字段，只重排当前商品格。名称、图和价格留在同一张卡上。不改写名称，不用 `data-copy`。没有路径的不放 |
| 筛选条 | `div` | `class="filters"` `data-part="filters"` | `--mall-gap` 或 `--app-gap` | 宽占满父级，项高 `--ctl`，从左排列 | 版心或手机页 | 已选条件可单项清除。不放功能点名称，不两端对齐 |
| 筛选抽屉 | PC：`aside`。App、H5：`div` | PC：`class="filter-side"`。App、H5：`class="sheet"` `data-part="sheet"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | PC 筛选列最宽 240，高随内容 | 版心内与商品格并列；手机页用弹层 | 类目、价格、发货地。PC 父级按本节分栏代码块，左栏放查询，右栏放商品格。不拉高到与商品格齐平。窄于 1024 时上下排列 |
| 搜索建议 | `div` | `class="suggest"` `data-part="suggest"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随父级，项高 `--ctl` | 版心或手机页 | 输入中的联想 |
| 历史与热词 | `div` | `class="hotwords"` `data-part="hotwords"` | `--mall-gap` 或 `--app-gap` | 宽随父级，项高 `--ctl` | 版心或手机页 | 未输入时 |
| 分页 | `nav` | `class="pager"` `data-ui="pagination"` | `--mall-ink` `--mall-gap` | 宽随版心，项高 `--ctl` | 版心 | 只用于 PC |
| 加载更多 | `button` | `class="more-loader btn"` `data-ui="button"` | `--app-primary` | 宽随内容，高 `--ctl` | 手机页 | 滚到底追加 |
| 空结果 | `p` | `class="empty"` `data-ui="empty"` `data-state="none"` | `--mall-muted` 或 `--app-muted` | 宽随父级，高随内容 | 版心或手机页 | 搜索无结果 |
| 价格 | `p` | `class="price"` | `--mall-accent` 或 `--app-accent`。划线价 `--mall-was` 或 `--app-was` | 宽随内容，高随文字 | 商品卡或详情内 | 现价。划线价用 `.was` |

查询代码块。字典、状态、枚举把文本槽换成下拉槽。查询和重置放在全部查询项之后。PC 按钮类把 `btn` 写成 `mall-btn`，App 和 H5 保持 `btn`。

```html
<form class="query" data-ui="query">
  <label class="mall-field" data-ui="field">项名称<input class="w-200"></label>
  <button class="btn" type="button">查询</button>
  <button class="btn ghost" type="button">重置</button>
</form>
```

下拉槽：

```html
<label class="mall-field" data-ui="field">项名称<select class="w-200"><option>请选择项名称</option></select></label>
```

商品卡代码块。按结果重复这一张。图地址取 `prototype/mock.json`。

```html
<article class="card" data-part="card" data-ui="card">
  <img data-shot="product" alt="">
  <h3>项名称</h3>
  <p class="meta">项名称</p>
  <p class="price">项名称</p>
</article>
```

分栏代码块。左栏放入查询代码块，右栏放入商品格并重复商品卡。左栏不写死整页宽度。

```html
<div class="split">
  <aside class="filter-side"></aside>
  <div class="grid" data-part="grid"></div>
</div>
```

## 商品详情
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 主图 | `img` | `class="shot"` `data-shot="product"` | 无额外色 | 宽随所在卡，高宽相等，边距 0 | 商品卡或手机页 | 商品图 |
| 图册 | `div`，大图 `img`，缩略 `button` | `data-part="gallery"`。大图 `data-role="hero"`。缩略条 `data-part="thumbs"` | `--mall-line` `--mall-radius` 或 `--app-line` `--app-radius`，间距 `--mall-gap` 或 `--app-gap` | 大图宽随所在列，高按比例随宽。手机缩略图平分或换行，不超过框 | 购买栏左侧或手机页 | 点击小图换大图。PC 小图超出可滚动。不写「多图」二字 |
| 购买栏 | `div` | `class="buybox"` `data-part="buybox"` | `--mall-gap` `--mall-space` 或 `--app-gap` `--app-space` | PC 两列随版心，窄于 1024 改一列。手机一列 | 版心或手机页 | 内部标记按本节购买栏代码块。手机组成和顺序与 PC 相同。根占满版心或手机页 |
| 规格 | `div`，子项 `button` | `data-part="sku"`。子项 `class="chip"`，`data-action="select"` `data-price` `data-stock`，选中 `is-on` | 描边 `--mall-line` 或 `--app-line`，选中 `--mall-primary` 或 `--app-primary`，间距 `--mall-gap` 或 `--app-gap` | 单行，超出横向滚动。项高 `--sku`，名称和库存同一行 | 购买栏右侧或手机页 | 内部标记按本节规格代码块。名称下的价格改为该规格价乘当前数量。行内规格已在时，不再用弹层重复同一组规格 |
| 数量步进 | `span`，内含 `button` 和 `input` | `class="qty"` `data-part="qty"` | `--app-line` 或 `--mall-line` | 控件高 `--ctl`，宽随内容 | 版心、购物车行或手机页 | 减、输入、加。改变数量后重算该行价格 |
| 支付方式 | `label`，内含 `select` | `class="pay-method"` `data-part="pay"` `data-ui="field"` | `--mall-line` `--mall-card` 或 `--app-line` `--app-card` | 宽随父级，高 `--ctl` | 购买按钮上方 | 下拉，并选中一个初始值 |
| 购买底栏 | `div`，子项 `button` | `class="dock"` `data-part="dock"` | 间距 `--mall-gap` 或 `--app-gap`，主按钮 `--mall-primary` 或 `--app-primary` | 同一行，按钮高 `--ctl`，放不下再换行 | 支付方式下方 | 从左到右是「立即下单」「加入购物车」 |
| 参数表 | `div`，行 `div` | `class="specs"` `data-part="specs"`。行 `class="spec-row"` | 线 `--app-line` 或 `--mall-line`，项名 `--app-name` 或 `--mall-head`，内边距 `--app-cell` | 全宽，行高随内容，至少 10 行 | 购买栏下面、图文详情上面 | 左是参数名，右是参数值。值用业务样例，不用序号 |
| 图文详情 | `div` | `class="rich"` `data-part="rich"` | 无额外色 | 宽随父级，图高按比例，不超过框 | 参数表下面 | 长图 |
| 服务承诺 | `ul` | `class="promise"` `data-part="promise"` | `--mall-muted` 或 `--app-muted` | 全宽，一行一条 | 版心或手机页 | 一行一条 |
| 店铺条 | `div` | `class="shop-bar"` `data-part="shop"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高 `--ctl` | 版心或手机页 | 进店、客服 |
| 评价摘要 | `div` | `class="review-sum"` `data-part="review-sum"` | `--mall-ink` 或 `--app-ink` | 全宽，高随内容 | 版心或手机页 | 分数、条数、维度 |
| 评价卡 | `article` | `class="review-card"` `data-part="review"` `data-ui="card"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 头像、正文、图、规格 |
| 问答 | `div` | `class="qa"` `data-part="qa"` | `--mall-gap` 或 `--app-gap` | 全宽，高随内容 | 版心或手机页 | 一问一答 |
| 搭配 | `div` | `class="bundle"` `data-part="bundle"` | `--mall-gap` 或 `--app-gap` | 宽随父级 | 版心或手机页 | 内部再用商品格和商品卡 |
| 收藏 | `button` | `class="fav btn"` `data-part="fav"` `data-ui="button"` | `--app-primary` 或 `--mall-primary` | 高 `--ctl`，宽随内容 | 版心或手机页 | 状态切换 |

购买栏代码块。名称用 `h3`。规格槽按规格项重复。根占满父级。PC 按钮类把 `btn` 写成 `mall-btn`。

```html
<div class="buybox" data-part="buybox">
  <div data-part="gallery">
    <img class="shot" data-role="hero" data-shot="product" alt="">
    <div data-part="thumbs">
      <button type="button" data-action="thumb" class="is-on"><img data-shot="product" alt=""></button>
    </div>
  </div>
  <div>
    <div data-group="data">
      <h3>项名称</h3>
      <p class="price">项名称</p>
      <div data-part="sku">
        <button class="chip is-on" type="button" data-action="select" data-price="" data-stock="">项名称<small>库存</small></button>
      </div>
    </div>
    <div data-group="ops">
      <div class="qty" data-part="qty"><button type="button" data-qty="minus">-</button><input value="1"><button type="button" data-qty="plus">+</button></div>
      <label class="pay-method" data-part="pay" data-ui="field">项名称<select><option>项名称</option></select></label>
      <div class="dock" data-part="dock">
        <button class="btn" type="button" data-action="buy-now">立即下单</button>
        <button class="btn ghost" type="button" data-action="add-cart">加入购物车</button>
      </div>
    </div>
  </div>
</div>
```

规格代码块。一组规格重复这一个 `button`。

```html
<div data-part="sku">
  <button class="chip is-on" type="button" data-action="select" data-price="" data-stock="">项名称<small>库存</small></button>
</div>
```

## 购物车、结算、支付
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 购物车行 | `div` | `class="cart-line"` `data-part="cart-line"` | `--mall-card` `--mall-gap` 或 `--app-card` `--app-gap` | 全宽，图 72，高随内容 | 版心、手机页或店铺分组内 | PC 按本节 PC 代码块。App 和 H5 按本节手机代码块。窄屏在图片右侧纵向排列。未勾选的行不计入合计，也不进入结算。数量加减重算该行价格。不放「修改数量」。失效加 `is-off` |
| 店铺分组 | `section` | `class="shop-group"` `data-part="shop-group"` | `--mall-gap` 或 `--app-gap` | 全宽，高随内容 | 版心或手机页 | 多店时包住购物车行 |
| 结算条 | `div` | `class="settle"` `data-part="settle"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高 `--ctl` | 版心或手机页 | 合计、去结算 |
| 地址卡 | `article` | `class="addr"` `data-part="address"` `data-ui="card"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 收货人、电话、地址 |
| 地址簿行 | `div` | `class="addr-line"` `data-part="addr-line"` | `--mall-gap` 或 `--app-gap` | 全宽，高随内容 | 版心或手机页 | 默认、编辑、删除 |
| 配送方式 | `div`，选项 `label` | `class="ship"` `data-part="ship"`。选项 `class="choice"` `data-ui="choice"` | `--mall-gap` 或 `--app-gap` | 选项宽随内容，控件默认宽高 | 版心或手机页 | 单选，不占满整行 |
| 优惠选择 | `div` | `class="offer"` `data-part="offer"` | `--mall-accent` 或 `--app-accent` | 全宽，高随内容 | 版心或手机页 | 已减金额 |
| 金额明细 | `div` | `class="amount"` `data-part="amount"` | `--mall-ink` `--mall-gap` 或 `--app-ink` `--app-gap` | 全宽，高随内容 | 版心或手机页 | 商品、运费、优惠、应付 |
| 备注 | `label` | `class="note"` `data-part="note"` `data-ui="field"` | `--mall-line` 或 `--app-line` | 宽随父级，输入高 `--ctl` | 版心或手机页 | 给商家的一行字 |
| 发票 | `div` | `class="invoice"` `data-part="invoice"` | `--mall-gap` 或 `--app-gap` | 全宽，高随内容 | 版心或手机页 | 不要或要。要则展开抬头 |
| 支付方式 | `label`，内含 `select` | `class="pay-method"` `data-part="pay"` | `--mall-line` `--mall-card` 或 `--app-line` `--app-card` | 宽随父级，高 `--ctl` | 购买按钮上方或结算页 | 下拉，并选中一个初始值。购买页放在购买底栏上方 |
| 支付结果 | `p` | `class="result"` `data-ui="result"` | 成功 `--mall-ok-bg` `--mall-ok-ink` 或 `--app-ok-bg` `--app-ok-ink` | 宽随父级，高随内容 | 版心或手机页 | 成功或未完成只显示一种。不把两种状态文案叠在一起，不插进列表 |

PC 购物车行。直接子节点七个。数量和价格只放在最后一格。

```html
<div class="cart-line" data-part="cart-line">
  <input type="checkbox">
  <img data-shot="product" alt="">
  <span>项名称</span>
  <span>项名称</span>
  <span>项名称</span>
  <span>项名称</span>
  <div>
    <div class="qty" data-part="qty"><button type="button" data-qty="minus">-</button><input value="1"><button type="button" data-qty="plus">+</button></div>
    <span class="price">项名称</span>
  </div>
</div>
```

手机购物车行。直接子节点三个。名称、商家、规格、优惠、价格和数量都写在 `.cart-main` 内。

```html
<div class="cart-line" data-part="cart-line">
  <input type="checkbox">
  <img data-shot="product" alt="">
  <div class="cart-main">
    <span>项名称</span>
    <span>项名称</span>
    <span>项名称</span>
    <span>项名称</span>
    <span class="price">项名称</span>
    <div class="qty" data-part="qty"><button type="button" data-qty="minus">-</button><input value="1"><button type="button" data-qty="plus">+</button></div>
  </div>
</div>
```

## 订单、履约、售后
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 列表 | `ul` | `class="list"` `data-ui="list"` | `--app-card` `--app-gap` `--app-radius` | 全宽，行高随内容 | 手机页 | 订单和消息。PC 不用。商品结果不用 |
| 订单栏 | `div` | `class="order-board"` `data-part="order-board"` | `--mall-gap` `--mall-card` `--mall-line` | 左右 3:1，窄于 1024 改一列 | PC 版心 | 左是订单列表，右是 `data-part="order-side"`。右侧默认是推荐商品。查看把详情放在右侧顶部。详情和物流不放在列表下方。手机不做这栏，也不放推荐。查看进入新页，该页同时有订单详情和物流。售后进入售后页 |
| 订单卡 | `article` | `class="order-card"` `data-part="order"` `data-ui="card"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 订单栏左侧或手机列表 | 用订单状态条写单号、方式、状态、发货、物流、时间，再放查看。查看打开订单详情。已发货的卡写 `data-shipped="1"` |
| 订单状态 | `div` | `class="order-status"` `data-part="order-status"` | `--mall-card` `--mall-line` `--mall-gap` 或 `--app-card` `--app-line` `--app-gap` | 全宽，高随内容 | 提交订单页或订单卡 | 同一条里写单号、方式、状态、发货、物流、时间。不用裸文字 |
| 订单详情 | `div` | `data-part="order-detail"` | `--mall-card` `--mall-line` | 全宽，高随内容 | 订单栏右侧顶部或手机详情页 | 默认隐藏。查看后显示该单的订单状态条，并列出订单行的当时商品名称、数量、当时价格 |
| 推荐商品 | `div`，条 `div` | `class="recommend"` `data-part="recommend"`。条 `class="rec"` | `--mall-card` `--mall-line` `--mall-gap` | 图 72，高随内容 | 订单栏右侧 | 默认显示。左图，右名称和简要描述 |
| 物流时间轴 | `div`，节点 `ol` | `class="track"` `data-part="track"`。头 `data-part="track-head"`。节点 `class="timeline"` | `--mall-line` `--mall-gap` 或 `--app-line` `--app-gap`，当前 `--mall-primary` 或 `--app-primary` | 全宽，节点高随内容 | 订单栏右侧、详情页或手机页 | 上方写单号和当前位置。下方竖排时间、节点、地点。已发货才在订单栏里显示。不放在订单列表下方 |
| 轨迹地图 | `div` | `class="map"` `data-part="map"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高按 2:1 随宽 | 版心或手机页 | 交接和在途 |
| 售后单 | `div` | `class="aftersale"` `data-part="refund"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 类型、原因、数量、金额 |
| 凭证上传 | `div` | `class="upload"` `data-part="upload"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | PC 64 方，手机 72 方 | 版心或手机页 | 固定方块 |
| 步骤条 | `div` | `class="stepper"` `data-part="wizard"` | `--mall-line` `--mall-primary` 或 `--app-line` `--app-primary` | 全宽，高随内容 | 版心或手机页 | 入驻、售后进度 |

## 会员、资产、消息
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 登录卡 | `form` | PC：`class="login-card narrow"`。App、H5：`class="login-card"` `data-part="login"` `data-ui="form"` | `--mall-card` `--mall-line` `--mall-radius` 或 `--app-card` `--app-line` `--app-radius`，输入描边同线色 | 每个输入项单独一行。高随内容。输入高 `--ctl`。PC、App 为项名列加控件列 | 版心或手机页 | PC、App 每一项是 `label`：左 `span` 项名，右 `input`。H5 也每个输入项单独一行。不用 `form-grid`，不把两项并到一行。提交前后都保持一行一项。校验错误写在该项控件下，不另起一列。项名不写进 placeholder。单选和多选包在 `label` 里，或放进 `data-ui="choice"`，宽度随内容。有验证码时该行在提交按钮前，验证码图 `data-part="captcha-img"` 在该行最后。次按钮打开注册页。App、H5 按钮用 `.btn`，不用 `narrow` |
| 注册卡 | `form` | PC：`class="login-card narrow"` `data-part="register"` `data-ui="form"`。App、H5：`class="login-card"` `data-part="register"` `data-ui="form"` | 同登录卡 | 每个输入项单独一行。高随内容，输入高 `--ctl`。PC、App 为项名列加控件列 | 版心或手机页 | 账号、密码、确认密码各自一行。PC、App 左项名、右控件。不用 `form-grid`。两次密码不同，错误写在确认框下，不另起一列。次按钮打开登录页。App、H5 不用 `narrow` |
| 账户头 | `div` | `class="account-head"` `data-part="account"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高随内容 | 版心或手机页 | 头像、昵称、会员等级 |
| 资产格 | `div` | `class="assets"` `data-part="assets"` | `--mall-gap` 或 `--app-gap` | 宽随父级，项高随内容 | 版心或手机页 | 券、积分、余额、收藏，只展示数字 |
| 券卡 | `article` | `class="coupon"` `data-part="coupon"` `data-ui="card"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随父级，高随内容 | 版心或手机页 | 面额、门槛、期限、去使用 |
| 设置行 | `div` | `class="setting-row"` `data-part="setting"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽，高 `--ctl` | 版心或手机页 | 左标题，右值或开关 |
| 消息行 | `ul` | `class="list"` `data-ui="list"` `data-part="inbox"` | `--app-card` `--app-gap` | 全宽，行高随内容 | 手机页 | 标题、摘要、时间 |
| 帮助折叠 | `div` | `class="help"` `data-part="help"` | `--mall-line` 或 `--app-line` | 全宽，高随内容 | 版心或手机页 | 一问展开一条答案 |
| 客服会话 | `div` | `class="chat"` `data-part="chat"`。气泡 `data-part="bubble"`。输入行 `data-part="compose"` | `--mall-card` `--mall-line` `--mall-gap` 或 `--app-card` `--app-line` `--app-gap` | 全宽，不超过所在区域，内部滚动 | 版心或手机页 | 文本域和发送同一行。发送把写下的文字加进会话。没有文本域不能放发送。不用 `ul.list` 充当会话 |
| 快捷问题 | `div` | `class="quick-ask"` `data-part="quick"` | `--mall-gap` 或 `--app-gap` | 宽随父级，项高 `--ctl` | 客服会话内 | 一组短句 |

## 表单控件
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 字段 | `label`，文本用 `input`，枚举用 `select`，长文用 `textarea` | `data-ui="field"` | 描边 `--mall-line` 或 `--app-line`，底 `--mall-card` 或 `--app-card`，圆角 `--mall-radius` 或 `--app-radius` | 文本、下拉、文本域高 `--ctl`，宽占满字段。单选和多选用控件默认宽高 | 查询、弹窗、表单页或手机页 | 一项对数据模型的一个字段。宽度不加到不带类型的 `input`。字典、状态、枚举选中一个初始值。弹出列表用令牌的底色、描边、圆角和间距，选中项用主色 |
| 按钮 | `button` | PC：`class="mall-btn"`。App、H5：`class="btn"` `data-ui="button"`。`data-intent` 只写 `primary`、`default`、`danger`、`text` | 主 `--mall-primary` 或 `--app-primary`，次用卡片底和线色，危险 `--mall-danger` 或 `--app-danger`，文字用主色且透明底 | 高 `--ctl`，文字垂直居中，宽随内容。底栏子项除外，底栏按底部导航行 | 所在块内 | 不另写库外类名。不把另一端的类写进本端。手机页出现 `mall-btn`、`mall.css`、`narrow` 即停下。底部导航不写 `data-intent="text"` |
| 弹窗 | `div` | `class="dialog"` `data-ui="dialog"` `data-part="dialog"` | `--mall-card` `--mall-line` `--mall-radius` | 宽随内容，不超过版心 | 版心 | PC 十个及以内的字段 |
| 表单页 | `form` | `data-part="form-page"` `data-ui="form"` | `--mall-gap` | 宽随版心，高随内容 | 版心 | PC 超过十个字段 |
| 底部弹层 | `div` | `class="sheet"` `data-part="sheet"` | `--app-card` `--app-radius` | 宽随框，高随内容 | 手机页外、`.phone` 内 | 打开的内容不超过 10 项时用本层。超过 10 项进入已有页面。规格、筛选和短表单放这里 |
| 工具条 | `div` | `class="toolbar"` `data-ui="toolbar"` | `--mall-gap` 或 `--app-gap` | 宽随父级，按钮高 `--ctl` | 版心或手机页 | 一组按钮 |
| 表单 | `form` | `data-ui="form"` | `--mall-gap` 或 `--app-gap` | 宽随父级。PC 弹窗内用 `.form-grid` 一行两项 | 版心或手机页 | 纵向字段组 |
| 页签 | `div`，子项 `button` | `class="tabs"` `data-ui="tabs"` | `--mall-ink` `--mall-primary` 或 `--app-ink` `--app-primary` | 通栏，项高 32 | 版心或手机页 | 同页切换 |
| 选择器 | `div` | `class="picker"` `data-part="picker"` | `--app-card` `--app-line` 或 `--mall-card` `--mall-line` | 宽随父级，项高 `--ctl` | 版心或手机页 | 单列选项。App、H5 放进底部弹层 |
| 日期 | `label`，内含 `input` | `class="date"` `data-part="date"` `data-ui="field"` | `--mall-line` 或 `--app-line` | 宽随字段，高 `--ctl` | 版心或手机页 | 一天或一段 |
| 开关 | `button` | `class="toggle"` `data-part="toggle"` | 关 `--app-line` 或 `--mall-line`，开 `--app-primary` 或 `--mall-primary` | 宽 44，高 24 | 设置行内 | 开时加 `is-on` |
| 单选、多选 | `label` | `class="choice"` `data-part="choice"` `data-ui="choice"` | 间距 `--mall-gap` 或 `--app-gap` | 宽随内容，控件默认宽高，不占满整行 | 所在块内 | 文字和控件同一行，不换行，从左排列 |
| 分组标题 | `h2` | `class="group-title"` `data-part="group"` | `--mall-ink` 或 `--app-ink` | 通栏，高 `--ctl` | 表单页或手机页 | 一段名称 |
| 校验错误 | `small` | `class="field-error"` | `--mall-accent` 或 `--app-accent` | 宽随字段，高随文字 | 字段下 | 与整页反馈分开 |

## 反馈与状态
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 反馈 | `p` | `data-ui="message"` | 成功 `--mall-ok-bg` `--mall-ok-ink` 或 `--app-ok-bg` `--app-ok-ink` | 不占布局，高随一行 | 页面外 | 保存、支付、提交后的短提示 |
| 整页结果 | `p` | `data-ui="result"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随父级，高随内容 | 版心或手机页 | 加载失败、无权限、整页成功 |
| 空状态 | `p` | `data-ui="empty"` `data-state="empty"` | `--mall-muted` 或 `--app-muted` | 宽随父级，高随内容 | 版心或手机页 | 全局没有数据。搜索无结果用空结果 |
| 确认条 | `div` | `class="confirm"` `data-part="confirm"` `data-ui="dialog"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随内容，不超过父级 | 版心或底部弹层 | 删除、取消订单前 |
| 骨架 | `div` | `class="skeleton"` `data-part="skeleton"` | `--mall-line` 或 `--app-line` | 商品用商品卡高度，列表用行高 | 版心或手机页 | 首屏占位 |
| 徽标 | `span` | `class="badge"` | `--mall-accent` 或 `--app-accent` | 高 22，宽随文字 | 商品卡内 | 推荐、库存、活动 |
| 标签 | `span` | `class="tag"` | `--mall-line` `--mall-ink` 或 `--app-line` `--app-ink` | 高 22，宽随文字 | 订单卡或列表内 | 待付款、已发货这类状态字 |

## 页面状态
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 页面状态写在 `data-ui="page"` 的 `data-state`：`loading`、`ready`、`empty`、`none`、`error`、`denied`。 |
## 经营端
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 买家页面之外，商家、仓储、物流、售后只用下表。App 和 H5 不使用宽表。 |

## 经营组件
| 组件 | 元素 | 标记 | 令牌 | 宽高 | 父级 | 用于 |
| --- | --- | --- | --- | --- | --- | --- |
| 工作台 | `section` | `data-part="work"` | `--mall-gap` | 宽随版心，高随内容 | 版心 | 查询加表格 |
| 表格 | `table` | `class="sheet"` `data-ui="table"` | `--mall-line` `--mall-head` `--mall-card` | 宽随工作台，行高随内容 | 工作台内 | 只用于 PC |
| 指标 | `div` | `class="metric-grid"` 内的 `class="metric"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | PC 四列，手机两列，块最低 72 | 版心或手机页 | 指标 |
| 图表 | `div` | `class="chart"` `data-part="chart"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 宽随父级，高按 16:7 随宽 | 版心或手机页 | 图表 |
| 日历 | `div` | `class="calendar"` `data-part="calendar"` | `--mall-card` `--mall-line` 或 `--app-card` `--app-line` | 全宽七列，格最低 32 | 版心或手机页 | 七列 |
| 对比 | `div` | `data-part="compare"` `class="pair"` | `--mall-gap` | 两列各半，窄于 1024 改一行 | 版心 | 只用于 PC |
| 审核条 | `div` | `class="audit"` `data-part="audit"` | `--mall-card` `--mall-line` | 全宽，最低 56 | 版心 | 通过或驳回。只用于 PC |
| 半行 | `div` | `class="pair"` | `--mall-gap` | 两列各半，窄于 1024 改一行 | 版心 | 只用于 PC |

## 图片
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 补充 | 始终 | 商品图放在商品卡或 `.shot` 内，边距为 0。图片、输入、卡片和网格子项不超过所在版心或手机框。商品图和广告图的地址只取轨道 `prototype/mock.json`，不用本目录的 svg。 |
## 缺口
| 组件 | 参照 | 用于 |
| --- | --- | --- |
| 说明 | 始终 | 没有现成组件时，页面按该端 token、样式和字段造块。不写色值，不换另一端的皮肤。 |

## 扩展
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 加一行 | 人工新增一种组件 | 加在组件表。元素、类、令牌、宽高和父级只写在该行 |
| 待造 | 表里还没有 | 页面按该端 token、样式和字段造块。不写色值，不换另一端的皮肤 |
| 引用 | 别处要提到同一组件 | 只写「按 `library.md` 的该行」。有代码块时写「按本节代码块」。不把元素、类、令牌和内部标记再写一遍 |
| 门禁 | 新结构要被机器核对 | 人再补 `check_gate` 的一条失败。模型不改已通过的需求规格和界面说明 |
| 反复违规 | 同一结构多次生成仍错，而表里没写 | 人补该行，再重新生成。不把原型倒写进需求规格或界面说明 |
