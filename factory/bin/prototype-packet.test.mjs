import assert from "node:assert/strict"
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { buildPrototype } from "./prototype_packet.mjs"

const spec = `# 规格

## 页面总览

| 端 | 页面 | 版面 | 内容 | 操作 | 功能 | 状态迁移 | 改变的数据 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 管理后台 | 会员 | 列表 | 查询项：会员号、市场。列：会员号、头像。查看用弹层 | 查看、导出 | FR-08 | 无 | 无 |
| 管理后台 | 档案 | 列表 | 查询项：会员名。列：会员名 | 查看 | FR-09 | 无 | 无 |
| pc | 商品列表 | 列表 | 页头、查询：类目下拉首项请选择类目、商品格、商品卡：商品名称、价格、筛选抽屉、分页 | 进入详情 | FR-18 | 无 | 无 |
| app | 商品列表 | 列表 | 顶栏、底部导航、查询：类目下拉首项请选择类目、商品格、商品卡：商品名称、价格、加载更多 | 进入详情 | FR-18 | 无 | 无 |
| app | 登录 | 表单 | 登录卡：账号、密码 | 登录 | FR-15 | 无 | 无 |
| app | 缺页 | 表单 | 没有这个组件 | 登录 | FR-15 | 无 | 无 |

## 主线

| 主线 | 顺序 | 步骤 | 涉及实体 | 联动 | 失败停在 | 出发页 | 成功落页 | 失败停页 | 落页看见 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 进入 | 1 | 提交 | 无 | 无 | 无 | 登录 | 商品列表 | 登录 | 商品名称 |
| 停留 | 2 | 留在本页 | 无 | 无 | 无 | 登录 | 登录 | 登录 | 账号 |
`

const ui = `# 界面说明

## 页面路由与权限

| 路径 | 页面 | 角色 | 版面 |
| --- | --- | --- | --- |
| /member | 会员 | 管理员 | 列表 |
| /archive | 档案 | 管理员 | 列表 |
| /mall/product | 商品列表 | 买家 | 列表 |
| /app/product | 商品列表 | 买家 | 列表 |
| /app/login | 登录 | 买家 | 配置 |

## 组件树

### /member

会员号

### /mall/product

商品名称

### /app/login

账号
`

const model = `# 数据模型

## 实体

### 会员

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | bigint | 是 | 主键 |
| memberNo | varchar(64) | 是 | 会员号 |
| memberName | varchar(64) | 是 | 会员名 |
| avatar | varchar(255) | 否 | 头像 |

### 商品

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | bigint | 是 | 主键 |
| productName | varchar(64) | 是 | 商品名称 |
| price | decimal | 是 | 价格 |
`

const dict = `# 字典

## 字典

| 类型 | 项名 | 值 | 色调 |
| --- | --- | --- | --- |
| 字典 | 市场 | 欧美 | 无 |
| 字典 | 市场 | 东南亚 | 无 |
| 字典 | 类目 | 家居 | 无 |
`

const api = `openapi: 3.0.3
paths:
  /commerce/member:
    get:
      summary: 查询会员。FR-08。
  /commerce/archive:
    get:
      summary: 查询档案。FR-09。
  /commerce/product/list:
    get:
      summary: 商品列表。FR-18。
`

const modules = `# 模块

## 行业

- industry: shop-v2

## 端

- id: admin
- id: pc
- id: app

## 地区

- region: 欧美
- region: 东南亚
`

const checklist = `# 必要清单

## 组成

| 项 | 状态 | 内容 | 来源 |
| --- | --- | --- | --- |
| FR-08 | IN_SCOPE | 账号与会员 | 基线 |
| FR-09 | IN_SCOPE | 档案 | 基线 |
| FR-15 | IN_SCOPE | 注册登录 | 基线 |
| FR-18 | IN_SCOPE | 浏览 | 基线 |
`

test("packet keeps each page on its own fields and client skin", () => {
  const root = mkdtempSync(join(tmpdir(), "packet-"))
  const base = join(root, "openspec", "sample")
  mkdirSync(join(base, "requirements"), { recursive: true })
  mkdirSync(join(base, "design"), { recursive: true })
  writeFileSync(join(base, "requirements", "requirement-spec.md"), spec)
  writeFileSync(join(base, "requirements", "checklist.md"), checklist)
  writeFileSync(join(base, "design", "ui-spec.md"), ui)
  writeFileSync(join(base, "design", "data-model.md"), model)
  writeFileSync(join(base, "design", "dictionaries.md"), dict)
  writeFileSync(join(base, "design", "openapi.yaml"), api)
  writeFileSync(join(base, "design", "modules.md"), modules)
  let result
  try {
  result = buildPrototype(root, "sample")
  const proto = join(base, "prototype")
  const adminPacket = readFileSync(join(proto, "_packet", "admin.md"), "utf8")
  const pcPacket = readFileSync(join(proto, "_packet", "pc.md"), "utf8")
  const appPacket = readFileSync(join(proto, "_packet", "app.md"), "utf8")
  const site = readFileSync(join(proto, "_packet", "site.md"), "utf8")
  const shell = readFileSync(join(proto, "_packet", "shell.md"), "utf8")
  assert.match(adminPacket, /当前分组/)
  assert.doesNotMatch(adminPacket, /顶栏只留当前页名/)
  assert.doesNotMatch(site, /商品详情/)
  assert.match(adminPacket, /会员号/)
  assert.match(adminPacket, /会员名/)
  assert.doesNotMatch(shell, /会员号/)
  assert.match(site, /## 跳转/)
  assert.match(site, /## 导航/)
  assert.match(site, /\| app \| 登录 \| 提交 \| 商品列表\.html \|/)
  assert.doesNotMatch(site, /\| app \| 登录 \| 提交 \| 登录\.html \|/)
  assert.doesNotMatch(site, /\| app \| 登录 \| 留在本页 \| 登录\.html \|/)
  assert.match(pcPacket, /--mall-/)
  assert.doesNotMatch(pcPacket, /--app-/)
  assert.match(appPacket, /--app-/)
  assert.doesNotMatch(appPacket, /--mall-/)
  assert.match(appPacket, /登录卡/)
  assert.match(appPacket, /没有这个组件/)
  assert.equal(existsSync(join(proto, "_packet", "admin", "会员.md")), false)
  assert.equal(existsSync(join(proto, "admin", "会员.html")), false)
  assert.equal(existsSync(join(proto, "pc", "商品列表.html")), false)
  assert.equal(existsSync(join(proto, "app", "登录.html")), false)
  assert.equal(existsSync(join(proto, "app", "缺页.html")), false)
  assert.match(readFileSync(join(proto, "index.md"), "utf8"), /缺页/)
  assert.match(readFileSync(join(proto, "index.html"), "utf8"), /data-region="eu"/)
  assert.equal(existsSync(join(proto, "pc", "mall.css")), true)
  assert.equal(existsSync(join(proto, "app", "material.css")), true)
  const mock = JSON.parse(readFileSync(join(proto, "mock.json"), "utf8"))
  assert.equal(JSON.stringify(mock).includes("images.unsplash.com"), true)
  assert.equal(result.clients.join(","), "admin,pc,app")
  assert.equal(result.gaps.some((item) => item.name === "登录"), false)
  assert.equal(result.gaps.some((item) => item.name === "会员"), false)
  assert.equal(result.gaps.some((item) => item.name === "缺页"), true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
