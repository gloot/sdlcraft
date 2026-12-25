import assert from "node:assert/strict"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { buildPhase } from "./phase_packet.mjs"

function exists(root, path) {
  return existsSync(join(root, path))
}

function write(root, path, text) {
  const full = join(root, path)
  mkdirSync(join(full, ".."), { recursive: true })
  writeFileSync(full, text)
}

test("phase packets keep one slice and drop answered questions", () => {
  const root = mkdtempSync(join(tmpdir(), "phase-packet-"))
  try {
    write(root, "openspec/demo/requirements/raw-requirement.md", "独特原话标记\n")
    write(root, "openspec/demo/requirements/clarification.md", `# 澄清

## 引导

### 行业模板

- 选择：shop
- 原话：商城

### 端

- 选择：
- 原话：

## 缺口

### 已答缺口

- 选择：按原话
- 原话：地区保留

## 扩展确认

### 不做的功能

- 选择：没有明确不做
- 原话：没有明确不做
`)
    write(root, "openspec/demo/requirements/checklist.md", `# 必要清单

## 组成

| 项 | 状态 | 内容 | 来源 |
| --- | --- | --- | --- |
| FR-08 | IN_SCOPE | 会员 | 澄清 |
| FR-10 | IN_SCOPE | 交易 | 基线 |
`)
    write(root, "openspec/demo/requirements/discovery.md", `# 发现

## 领域对象

| 对象 | 归属 | 关系 | 基数 | 来源 | 不变量 | 领域事件 | 生命周期 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 会员 | 会员自己 | 地址 | 一对多 | 基线 | 无 | 无 | 有 |
| 地址 | 会员 | 订单 | 一对多 | 基线 | 无 | 无 | 无 |
| 余额 | 会员 | 会员 | 一对多 | 基线 | 不能为负 | 扣减 | 无 |

## 对象组成

| 对象 | 格 | 项 | 级别 | 来源 | 选择 |
| --- | --- | --- | --- | --- | --- |
| 会员 | 标识 | 会员号 | 必须 | 基线 | 不选择 |
| 地址 | 标识 | 收货人 | 必须 | 基线 | 不选择 |

## 页面总览

| 端 | 页面 | 版面 | 内容 | 操作 | 功能 | 状态迁移 | 改变的数据 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 管理后台 | 会员 | 列表 | 只在发现页 | 查看 | FR-08 | 无 | 无 |

## 字典

| 类型 | 项名 | 值 | 色调 |
| --- | --- | --- | --- |
| 状态 | 会员状态 | 启用 | 默认 |

## 模块分组

| 模块 | 实现包 | 功能 |
| --- | --- | --- |
| 会员 | com.weis.shop.modules.member | FR-08 |
| 交易 | com.weis.shop.modules.trade | FR-10 |
`)
    write(root, "openspec/demo/requirements/requirement-spec.md", `# 规格

## 页面总览

| 端 | 页面 | 版面 | 内容 | 操作 | 功能 | 状态迁移 | 改变的数据 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 管理后台 | 会员 | 列表 | 查询项：会员号。列：会员号 | 查看、停用 | FR-08 | 启用→停用 | 无 |
| pc | 购物车 | 列表 | 查询项：价格 | 结算 | FR-10 | 无 | 无 |

## 状态动作

| 实体 | 状态 | 动作 | 位置 | 醒目 |
| --- | --- | --- | --- | --- |
| 会员 | 启用 | 停用 | 行内 | 是 |

## 功能需求

### FR-08 账号与会员

会员可以停用。

### FR-10 交易

购物车结算。

问题陈述句子不进审查材料。

## 角色

| 角色 | 说明 | 权限 |
| --- | --- | --- |
| 办理人 | 办理会员 | 停用 |

## 主线

| 主线 | 顺序 | 步骤 | 涉及实体 | 联动 | 失败停在 | 出发页 | 成功落页 | 失败停页 | 落页看见 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 办理 | 1 | 停用 | 会员 | 无 | 启用 | 会员 | 会员 | 会员 | 会员号 |
| 交易 | 1 | 结算 | 无 | 无 | 无 | 购物车 | 购物车 | 购物车 | 价格 |
`)
    write(root, "openspec/demo/design/openapi.yaml", `paths:
  /commerce/member/status:
    post:
      summary: 启用或停用。FR-08。
      x-role: 办理人
      x-login: 要
  /commerce/cart/checkout:
    post:
      summary: 结算。FR-10。
  /commerce/members:
    x-fr: FR-08
    get:
      summary: 查询会员
`)
    write(root, "openspec/demo/design/coverage.md", `# 设计覆盖

| 编号 | 类型 | 数据实体 | 表 | 接口 | 页面 | 状态迁移 | 字段 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FR-08 | FR | 会员 | member | /commerce/member/status | /member | 启用→停用 | 无 |
`)
    write(root, "openspec/demo/tasks/task-plan.md", `# 任务编排

## 任务索引

| ID | 名称 | 状态 | 详设 |
| --- | --- | --- | --- |
| T1 | 会员 | pending | task_detail_T1.md |
`)
    write(root, "openspec/demo/tasks/test_result_T1.md", "result: PASS\n\n这里是长证据，不应进入审查材料。\n")
    write(root, "openspec/member-track/requirements/raw-requirement.md", "开工原话不应出现\n")
    write(root, "openspec/member-track/requirements/discovery.md", `# 发现

## 状态动作

| 实体 | 状态 | 动作 | 位置 | 醒目 |
| --- | --- | --- | --- | --- |
| 会员 | 启用 | 停用 | 行内 | 是 |
`)
    write(root, "openspec/program.yaml", `version: "1.0"
program: shop
status: active
integrate_track: bundle
modules:
  - code: member
    track: member-track
    status: tested
glossary:
  - 会员
flows:
  - from: member
    to: trade
    sentence: 交接句甲
`)
    const specBefore = readFileSync(join(root, "openspec/demo/requirements/requirement-spec.md"), "utf8")

    const discovery = buildPhase(root, "demo", "discovery")
    assert.equal(discovery.files.length, 1)
    const specPacket = readFileSync(discovery.files[0].path, "utf8")
    assert.equal(specPacket.includes("独特原话标记"), false)
    assert.match(specPacket, /已有澄清/)
    const pending = specPacket.split("## 未答")[1].split("## 草案")[0]
    assert.match(pending, /### 端/)
    assert.equal(pending.includes("已答缺口"), false)
    const listed = specPacket.split("## 清单")[1].split("## 未答")[0]
    assert.match(listed, /FR-08/)
    assert.equal(listed.includes("FR-10"), false)
    const draft = specPacket.split("## 草案")[1].split("## 规格")[0]
    assert.match(draft, /会员号/)
    assert.equal(draft.includes("只在发现页"), false)
    assert.equal(readFileSync(join(root, "openspec/demo/requirements/requirement-spec.md"), "utf8"), specBefore)

    write(root, "openspec/demo/design/_packet/entity/会员.md", "旧的按实体材料包\n")
    const design = buildPhase(root, "demo", "design")
    const model = readFileSync(join(root, "openspec/demo/design/_packet/model.md"), "utf8")
    const ui = readFileSync(join(root, "openspec/demo/design/_packet/ui.md"), "utf8")
    const rest = readFileSync(join(root, "openspec/demo/design/_packet/rest.md"), "utf8")
    const index = readFileSync(join(root, "openspec/demo/design/_packet/index.md"), "utf8")
    assert.match(model, /会员号/)
    assert.match(model, /收货人/)
    assert.match(model, /shop/)
    assert.equal(model.includes("独特原话标记"), false)
    assert.match(ui, /购物车/)
    assert.match(ui, /停用/)
    assert.match(ui, /## 角色/)
    assert.match(ui, /办理人/)
    assert.match(rest, /办理人/)
    const happen = rest.split("\n## 发生\n")[1].split("\n## ")[0]
    assert.match(happen, /\| 会员 \| 无 \| 无 \| 有 \| 停用 \|/)
    assert.match(happen, /\| 余额 \| 不能为负 \| 扣减 \| 无 \|  \|/)
    assert.equal(happen.includes("地址"), false)
    const dropped = rest.split("\n## 本次不做\n")[1].split("\n## ")[0]
    assert.match(dropped, /无/)
    const uiLanding = ui.split("\n## 落点\n")[1].split("\n## 状态动作\n")[0]
    assert.match(uiLanding, /成功落页/)
    assert.match(uiLanding, /会员号/)
    assert.match(uiLanding, /价格/)
    assert.match(rest, /FR-08/)
    assert.match(rest, /FR-10/)
    assert.equal(rest.includes("独特原话标记"), false)
    assert.match(index, /design\/_packet\/model\.md/)
    assert.match(index, /design\/_packet\/ui\.md/)
    assert.match(index, /design\/_packet\/rest\.md/)
    assert.equal(index.includes("entity/"), false)
    assert.equal(exists(root, "openspec/demo/design/_packet/entity/会员.md"), false)
    assert.equal(design.files.length, 4)
    write(root, "openspec/demo/state/current-phase.yaml", "change_unit: rest\nchange_ids: FR-10\n")
    buildPhase(root, "demo", "design")
    const narrowed = readFileSync(join(root, "openspec/demo/design/_packet/index.md"), "utf8")
    assert.match(narrowed, /design\/_packet\/rest\.md/)
    assert.equal(narrowed.includes("design/_packet/model.md"), false)
    assert.equal(narrowed.includes("从 model 重新派"), false)

    const tasks = buildPhase(root, "demo", "task-plan")
    const fr08 = readFileSync(join(root, "openspec/demo/tasks/_packet/member.md"), "utf8")
    const fr10 = readFileSync(join(root, "openspec/demo/tasks/_packet/trade.md"), "utf8")
    assert.equal(exists(root, "openspec/demo/tasks/_packet/FR-08.md"), false)
    assert.match(fr08, /\/commerce\/member\/status/)
    assert.match(fr08, /\/commerce\/members/)
    assert.equal(fr08.includes("/commerce/cart/checkout"), false)
    assert.match(fr08, /prototype\/admin\/会员\.html/)
    assert.match(fr08, /## 设计覆盖/)
    const api08 = fr08.split("\n## 接口\n")[1].split("\n## 表\n")[0]
    assert.match(api08, /办理人/)
    assert.match(api08, /\| 要 \|/)
    assert.match(api08, /\| get \| \/commerce\/members \| 查询会员 \| 无 \| 无 \|/)
    const land08 = fr08.split("\n## 落点\n")[1].split("\n## 原型\n")[0]
    assert.match(land08, /会员号/)
    assert.equal(land08.includes("价格"), false)
    assert.match(fr08, /member/)
    assert.match(fr10, /prototype\/pc\/购物车\.html/)
    assert.match(fr10, /## 接口/)
    assert.equal(fr10.includes("会员号"), false)
    const api10 = fr10.split("\n## 接口\n")[1].split("\n## 表\n")[0]
    assert.match(api10, /\| post \| \/commerce\/cart\/checkout \| 结算。FR-10。 \|  \|  \|/)
    assert.equal(api10.includes("不要"), false)
    const land10 = fr10.split("\n## 落点\n")[1].split("\n## 原型\n")[0]
    assert.match(land10, /价格/)
    assert.equal(land10.includes("会员号"), false)
    assert.ok(tasks.files.some((file) => file.path.endsWith("index.md")))

    const review = buildPhase(root, "demo", "code-review")
    const reviewText = readFileSync(review.files[0].path, "utf8")
    assert.match(reviewText, /PASS/)
    assert.match(reviewText, /FR-08/)
    assert.equal(reviewText.includes("这里是长证据"), false)
    assert.equal(reviewText.includes("问题陈述句子不进审查材料"), false)
    assert.match(reviewText, /## 落点/)
    assert.match(reviewText, /## 契约/)

    const integrate = buildPhase(root, "demo", "integrate")
    const handoff = readFileSync(integrate.files[0].path, "utf8")
    assert.match(handoff, /交接句甲/)
    assert.match(handoff, /停用/)
    assert.match(handoff, /会员：出现/)
    assert.equal(handoff.includes("开工原话不应出现"), false)
    assert.equal(integrate.files[0].path.endsWith(join("openspec", "bundle", "_packet", "handoff.md")), true)

    write(root, "openspec/demo/requirements/discovery.md", readFileSync(join(root, "openspec/demo/requirements/discovery.md"), "utf8") + "\ndrill_status: open\n\n## 当前枝\n\n正在拆的一枝\n")
    const drilling = buildPhase(root, "demo", "discovery")
    const drillPacket = readFileSync(drilling.files[0].path, "utf8")
    assert.match(drillPacket, /当前枝/)
    assert.match(drillPacket, /正在拆的一枝/)
    assert.equal(drillPacket.includes("会员号"), false)
    assert.equal(drillPacket.includes("## 规格"), false)
    const skipped = buildPhase(root, "demo", "prototype")
    assert.equal(skipped.files.length, 0)
    const implement = buildPhase(root, "demo", "implement")
    assert.equal(implement.files.length, 0)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("discovery packet without clarification embeds the raw text", () => {
  const root = mkdtempSync(join(tmpdir(), "phase-packet-raw-"))
  try {
    write(root, "openspec/demo/requirements/raw-requirement.md", "只有原话\n")
    const result = buildPhase(root, "demo", "discovery")
    const text = readFileSync(result.files[0].path, "utf8")
    assert.match(text, /还没有澄清结果/)
    assert.match(text, /只有原话/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
