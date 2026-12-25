# 新行业原型模板
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 新行业与 `shop`、`shop-v2`、`general` 平级。管理端不按行业拆，仍用 `factory/templates/prototype/admin/`。业务页由 `node factory/bin/prototype_packet.mjs` 按代码块拼出，不整页照搬参考页 |
| 不改 | 始终 | 不在 `factory/phases/prototype.md`、`factory/skills/prototype/SKILL.md`、`factory/phases/guide.md` 里加一行行业说明。选项来自目录里的 `industry.yaml` |

## 1. 放置
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 目录 | 始终 | 只增加 `factory/templates/prototype/{行业码}/`、其中的 `industry.yaml`、本次要的端目录，以及 `factory/skills/{行业码}-{端}-prototype/SKILL.md` |
| 行业码 | 始终 | 小写英文，与目录名相同 |
| 端 | 始终 | 只建本次要的 `pc`、`app`、`h5`，可以只有一种 |
| 默认 | 新行业 | `default: false`。全库只保留一个 `default: true`，当前是 `shop` |
| 基线 | 还没有 `baseline.md` | 由 `factory/skills/industry-baseline/SKILL.md` 生成。用户不手写槽位 |
| 有组件库 | `library: true` | 文件按 `shop-v2` 摆 |
| 无组件库 | `library: false` | 文件按 `general` 摆。不写 `--mall-`、`--app-`，也不写地区 CSS |

有组件库时按下面摆：

```
factory/templates/prototype/{行业码}/
  industry.yaml
  baseline.md
  tokens.md
  library.md
  recipes.md
  pc/
    regions.md
    pages/index.md
    blocks/index.md
    containers.md
    mall.css
    eu.css sea.css me.css ea.css
    gallery.html
    stages/shell.html
    stages/*.html
  app/
    regions.md
    pages/index.md
    blocks/index.md
    containers.md
    material.css
    cupertino.css
    eu.css sea.css me.css ea.css
    gallery.html
  h5/
    regions.md
    pages/index.md
    blocks/index.md
    containers.md
    miniprogram.css
    uni.css
    eu.css sea.css me.css ea.css
    gallery.html

factory/skills/{行业码}-pc-prototype/SKILL.md
factory/skills/{行业码}-app-prototype/SKILL.md
factory/skills/{行业码}-h5-prototype/SKILL.md
```

## 2. 行业声明
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 文件 | 始终 | `industry.yaml`。引导里的行业选项用其中的 `label`，写入澄清的选择只写 `code` |
| `clients` | 始终 | 只写本次要的 `pc`、`app`、`h5`。端不在此列且没有 `fallback` 时停下 |
| `regions` | 非空，且端含 `pc`、`app` 或 `h5` | 才问地区。码用 `eu`、`sea`、`me`、`ea`。`region_default` 是未选时的默认。`rtl` 里的码从右向左 |
| `regions` | 空，或只有管理端 | 不问地区，不写 `data-region` |
| `library` | 为真 | 买家端组件只从本行业 `library.md` 取。样式从该端目录原样复制 |
| `fallback` | 端不在 `clients` 且有值 | 转给 `{fallback}-{端}-prototype`。不套用另一行业的皮肤 |
| 未选行业 | 始终 | 用 `default: true` 的那一份 |

## 3. 组件库
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 登记 | 始终 | `library.md` 的表是登记。一行一个组件，写元素、类、令牌、宽高、父级 |
| 代码块 | 该组件要被拼进页面 | 表的后面写代码块。代码块前一行是标题，写明「查询代码块」「商品卡代码块」「分栏代码块」「购买栏代码块」「规格代码块」「PC 购物车」或「手机购物车」。下拉槽写在查询代码块旁 |
| 槽 | 始终 | 代码块里的「项名称」是槽。脚本只换成该端该页的项名和字段名 |
| 根 | 始终 | 代码块的根占满父级。左右分栏用分栏代码块，不在子块上写整页宽度 |
| 引用 | 别处要提到同一组件 | 只写「按该节代码块」。不把标签和类再抄一遍 |
| 父级 | 始终 | 组件落在 `containers.md` 写明的父级里。对不上就记下缺口 |
| 配方 | 有 `recipes.md` | 槽位只放该行写了的业务块 |
| 缺口 | 组件库没有该词 | 不在页面上现造标签。先补 `library.md` 的该行和代码块，再重新生成 |
| 识别 | 标题不在上面列出的几种里 | 脚本不会拼该块。该页记缺口。不改已通过的规格去迁就 |

## 4. 端
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 管理端 | 始终 | 继续用 `admin/regions.md` 的查询、列、分页、弹窗、详情、独立标签代码块。不按行业再写一套。不写 `data-region`。只用 `--admin-` |
| PC | 始终 | 只用本端的类和 `--mall-`。页头页脚来自 `stages/shell.html`，只装一次。内容放进带 `mall-wrap` 的 `data-shell="content"`。按钮类用 `mall-btn` |
| App | 始终 | 只用本端的类和 `--app-`。皮肤是 `material.css`，需要 iOS 外形时改 `cupertino.css`，不换页面结构。按钮类保持 `btn`。列表不用宽表 |
| H5 | 始终 | 页面与 App 相同。外壳多标题居中和 `data-part="capsule"`。皮肤是 `miniprogram.css`，指定 uni-app 时改 `uni.css`。不用 PC 的类和 `--mall-` |
| 令牌 | 有 `tokens.md` | 颜色、字号、圆角、间距只写变量。地区 CSS 只改这些变量，不新增变量，不写 `style` 和色值 |
| 参考页 | `gallery.html`、`stages/*.html` | 只作骨架来源。`regions.md`、`pages/index.md`、`blocks/index.md` 指向其中的片段。生成业务页时不整页复制 |
| 串页 | 始终 | 查询项、列和表单项只取该端页面总览的该行。不取另一页或其他端的项名 |

## 5. 技能
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 一个端一份 | 本次要该端 | `factory/skills/{行业码}-{端}-prototype/SKILL.md` |
| 读入 | 始终 | `LOAD` 只写 `openspec/{track}/prototype/_packet/{端}/{页面}.md`。不写需求规格、界面说明、数据模型、字典、组件库和令牌全文 |
| 正文 | 始终 | 版面规则写在本技能的表里。材料包有缺口则不写该页 |
| 父技能 | 始终 | 已列的路径不另读 |

```
---
name: {行业码}-pc-prototype
description: Use when current_phase is prototype and the pc client is in scope. PC {行业}原型按该行业闭环生成时使用。
---

MUST: 按本文件 LOAD 读取独有文件。父技能已列的路径不另读；尚未读过则读一次。本会话对话照常使用。
LOAD: openspec/{track}/prototype/_packet/pc/{页面}.md
WRITE: openspec/{track}/prototype/pc/
STOP-IF: 见文末常见错误表

# PC {行业}原型
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 材料 | 始终 | 只读该页 `prototype/_packet/pc/{页面}.md`。不打开需求规格、界面说明、数据模型、字典、组件库和令牌全文。材料包有缺口则不写该页 |
| 说明 | 始终 | 样例字段不照搬。区域按 `regions.md` 的对应行。组件按 `library.md` 该行和代码块照写，只换项名和字段名 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 用了另一端的类或令牌 | 停下 |
| 索引没有的页面被写成空卡片 | 停下 |
| 页面写了 `style` 或色值 | 停下 |
```

App、H5 把目录和 `LOAD` 里的端换成 `app`、`h5`。手机两端写明：顶栏和底部导航只写一次；列表不用宽表；不用 `--mall-`。

## 6. 生成
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 顺序 | 始终 | 先补行业目录、代码块和技能。确认后再跑脚本。清单阶段不改轨道里的 html |
| 命令 | 设计已通过 | `node factory/bin/prototype_packet.mjs --root <项目空间>` |
| 脚本写入 | 始终 | 材料包、外壳、该端样式、mock，以及每项都能对上代码块的页面 |
| 对上 | 始终 | 整段抄该端代码块，只换该项名和字段名。不改标签、类和父子顺序 |
| 缺口 | 材料包写了用语 | 该页不写 html。不派设计师现造标签。不跑原型门禁 |
| 门禁 | 每一页材料包都没有缺口 | 主会话跑一次 `node factory/bin/check_gate.mjs --phase prototype`。通过后下一步是任务编排 |
| 业务轨道 | 始终 | 不把参考页拷进 `openspec/{track}/prototype/` 充当业务页 |

## 常见错误
| 看见 | 判定 |
| --- | --- |
| 在原型阶段卡或总原型技能里加了行业说明 | 停下 |
| 技能读入了整份规格、界面说明或组件库 | 停下 |
| 管理端按行业又写了一套查询或表格 | 停下 |
| App 或 H5 用了 PC 的类或 `--mall-` | 停下 |
| PC 用了手机的类或 `--app-` | 停下 |
| 代码块改了标签、类或父子顺序 | 停下 |
| 组件库没有的词被写成了新标签 | 停下 |
| `regions` 为空仍写了 `data-region` | 停下 |
| 材料包有缺口仍写出了该页 html | 停下 |
