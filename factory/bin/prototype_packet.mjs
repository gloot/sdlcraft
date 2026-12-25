#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const regionCode = { eu: "eu", sea: "sea", me: "me", ea: "ea", 欧洲: "eu", 欧美: "eu", 东南亚: "sea", 中东: "me", 东亚: "ea" }
const regionLabel = { eu: "欧洲", sea: "东南亚", me: "中东", ea: "东亚" }
const toolbarOps = new Set(["新增", "修改", "删除", "导入", "导出"])
const adminPhrases = new Set(["查看用弹层", "新增和修改用弹层", "弹层", "抽屉", "独立标签", "查看"])
const insideBuybox = new Set(["图册", "规格", "数量步进", "支付方式", "购买底栏", "主图"])

function readText(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : ""
}

function section(text, heading) {
  const match = String(text || "").match(new RegExp("^" + heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$", "m"))
  if (!match) return ""
  const rest = text.slice(match.index + match[0].length)
  const next = rest.search(/\n## /)
  return next >= 0 ? rest.slice(0, next) : rest
}

function markdownRows(text) {
  const rows = []
  for (const line of String(text || "").split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("|")) continue
    const cells = trimmed.split("|").slice(1, -1).map((cell) => cell.trim())
    if (!cells.length || cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
    rows.push(cells)
  }
  return rows
}

function dataRows(text, heading) {
  return markdownRows(section(text, heading)).slice(1)
}

function asClient(token) {
  if (token === "管理后台") return "admin"
  if (token === "pc" || token === "app" || token === "h5") return token
  return ""
}

function clientLabel(client) {
  if (client === "admin") return "管理后台"
  return client
}

function slicePage(text, client, name) {
  if (!String(text || "").trim()) return "无"
  const labels = client === "admin" ? ["管理后台", "管理端"] : [client]
  const parts = String(text).split(/\n(?=## )/)
  const hit = parts.filter((part) => {
    const title = (part.split("\n")[0] || "")
    return labels.some((label) => title.includes(label)) && title.includes(name)
  })
  return hit.length ? hit.join("\n").trim() : "无"
}

function linesOf(text, key) {
  const values = []
  const re = new RegExp("^- " + key + ":\\s*(.+)$", "gm")
  for (const match of String(text || "").matchAll(re)) values.push(match[1].trim())
  return values
}

function subsection(text, heading, title) {
  const body = section(text, heading)
  const match = body.match(new RegExp("^###\\s+" + title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$", "m"))
  if (!match) return ""
  const rest = body.slice(match.index + match[0].length)
  const next = rest.search(/\n### /)
  return (next >= 0 ? rest.slice(0, next) : rest).trim()
}

function parseBlocks(markdown) {
  const blocks = []
  let heading = ""
  let caption = ""
  let buf = null
  for (const line of String(markdown || "").split(/\r?\n/)) {
    if (line.startsWith("## ")) {
      heading = line.slice(3).trim()
      caption = ""
      continue
    }
    if (line.startsWith("```")) {
      if (!buf && line.startsWith("```html")) {
        buf = []
        continue
      }
      if (buf) {
        blocks.push({ heading, caption, html: buf.join("\n").trim() })
        buf = null
        caption = ""
        continue
      }
    }
    if (buf) buf.push(line)
    else if (line.trim() && !line.trim().startsWith("|")) caption = line.trim()
  }
  return blocks
}

function libraryCatalog(markdown) {
  const components = new Map()
  let header = []
  for (const row of markdownRows(markdown)) {
    if (row[0] === "组件") {
      header = row
      continue
    }
    if (!header.length || header[0] !== "组件" || !row[0]) continue
    components.set(row[0], { tag: row[1] || "div", marks: row[2] || "", tokens: row[3] || "" })
  }
  const blocks = new Map()
  for (const block of parseBlocks(markdown)) {
    const caption = block.caption
    if (caption.includes("分栏")) blocks.set("分栏", block.html)
    else if (caption.includes("商品卡代码块")) blocks.set("商品卡", block.html)
    else if (caption.includes("查询代码块")) blocks.set("查询", block.html)
    else if (caption.includes("下拉槽")) blocks.set("下拉", block.html)
    else if (caption.includes("购买栏代码块")) blocks.set("购买栏", block.html)
    else if (caption.includes("规格代码块")) blocks.set("规格", block.html)
    else if (caption.includes("PC 购物车")) blocks.set("购物车行:pc", block.html)
    else if (caption.includes("手机购物车")) blocks.set("购物车行:phone", block.html)
  }
  return { components, blocks }
}

function adminCatalog(markdown) {
  const blocks = new Map()
  for (const block of parseBlocks(markdown)) {
    const caption = block.caption
    if (block.heading === "查询" && caption.includes("单行")) blocks.set("查询:one", block.html)
    else if (block.heading === "查询" && caption.includes("多行")) blocks.set("查询:many", block.html)
    else if (block.heading === "工具栏") blocks.set("工具栏", block.html)
    else if (caption.includes("普通列")) blocks.set("列", block.html)
    else if (caption.includes("状态列")) blocks.set("状态列", block.html)
    else if (caption.includes("操作列")) blocks.set("操作列", block.html)
    else if (caption.includes("分页")) blocks.set("分页", block.html)
    else if (block.heading === "弹窗表单") blocks.set("弹窗", block.html)
    else if (block.heading === "详情") blocks.set("详情", block.html)
    else if (block.heading === "独立标签") blocks.set("独立标签", block.html)
  }
  return blocks
}

function markedList(content, mark) {
  const found = String(content || "").match(new RegExp(mark + "[:：]\\s*([^。]+)"))
  if (!found) return []
  return found[1].split(/[、，,]/).map((item) => item.trim()).filter((item) => item && item !== "无")
}

function instruction(text) {
  return /请选择|筛选改变|下拉首项|不改|改变商品|改变结果/.test(text)
}

function fieldFromSlot(slot) {
  const picked = String(slot || "").match(/请选择(\S{1,16})/)
  if (picked) return { name: picked[1], select: true, empty: "请选择" + picked[1] }
  if (!slot || instruction(slot) || slot.length > 16) return null
  return { name: slot, select: false, empty: "" }
}

function parseMall(content, names) {
  const items = []
  const gaps = []
  for (const sentence of String(content || "").split("。").map((item) => item.trim()).filter(Boolean)) {
    if (/^(查询项|列|表单项)[:：]/.test(sentence)) continue
    let current = null
    for (const part of sentence.split("、").map((item) => item.trim()).filter(Boolean)) {
      const bits = part.split(/[:：]/)
      const head = bits[0].trim()
      const rest = bits.slice(1).join("：").trim()
      if (names.has(head)) {
        current = { name: head, slots: [] }
        items.push(current)
        const field = fieldFromSlot(rest)
        if (field) current.slots.push(field)
        else if (rest && !instruction(rest)) gaps.push(rest)
      } else if (current) {
        const field = fieldFromSlot(head)
        if (field) current.slots.push(field)
        else if (!instruction(head)) gaps.push(head)
      } else if (!instruction(part)) gaps.push(head)
    }
  }
  return { items, gaps }
}

function exclusive(component, client) {
  const tokens = component.tokens || ""
  const mall = tokens.includes("--mall-")
  const phone = tokens.includes("--app-")
  if (mall && !phone && (client === "app" || client === "h5")) return component.name + " 在库里只有 --mall-，本页按 --app- 造块"
  if (phone && !mall && client === "pc") return component.name + " 在库里只有 --app-，本页按 --mall- 造块"
  return ""
}

function clientAttrs(marks, client) {
  let text = String(marks || "").replace(/`/g, "").trim()
  if (/PC：/.test(text) && /App/.test(text)) {
    const pc = (text.match(/PC：([^。]+)/) || [])[1] || ""
    const phone = (text.match(/App、H5：([\s\S]+)/) || [])[1] || ""
    text = client === "pc" ? pc : phone
  }
  text = text.replace(/。/g, " ").trim()
  if (/[\u4e00-\u9fff]/.test(text)) return ""
  return text
}

function tagOf(component, client) {
  const tag = String(component.tag || "div").replace(/`/g, "").split(/[，,。]/)[0].replace(/^PC：/, "").trim()
  const attrs = clientAttrs(component.marks, client)
  const safe = /^[A-Za-z][\w-]*$/.test(tag) ? tag : "div"
  return "<" + safe + (attrs ? " " + attrs : "") + "></" + safe + ">"
}

function fieldForm(client, component, slots, action) {
  const shell = tagOf(component, client)
  const open = shell.replace(/><\/[\w-]+>$/, ">")
  const close = shell.slice(shell.lastIndexOf("</"))
  const rows = slots.map((slot) => '<label data-ui="field"><span>' + slot.name + "</span><input></label>")
  if (action) rows.push('<button class="' + buttonClass(client) + '" type="button" data-action="save">' + action + "</button>")
  return open + "\n" + rows.join("\n") + "\n" + close
}

function adapt(html, client) {
  if (client === "pc") {
    return html.replace(/class="btn ghost"/g, 'class="mall-btn ghost"').replace(/class="btn"/g, 'class="mall-btn"')
  }
  if (client === "app" || client === "h5") return html.replaceAll("mall-field", "field")
  return html
}

function fillNames(html, names) {
  let index = 0
  return html.replaceAll("项名称", () => {
    if (index < names.length) return names[index++]
    return names.length ? names[names.length - 1] : ""
  })
}

function propOf(label, fields) {
  const found = fields.find((field) => field.note === label || field.note.startsWith(label + "。") || field.note.startsWith(label + "，"))
  return found ? found.name : "f" + Math.abs(hashCode(label))
}

function hashCode(text) {
  let hash = 0
  for (const char of text) hash = (hash * 33 + char.charCodeAt(0)) >>> 0
  return hash
}

function dictValues(dicts, label) {
  return dicts.filter((row) => row[1] === label).map((row) => row[2]).filter(Boolean)
}

function mallQuery(client, fields, dicts) {
  const controls = fields.map((field) => {
    const values = dictValues(dicts, field.name)
    const select = field.select || values.length > 0
    if (select) {
      const first = field.empty || (values[0] ? "请选择" + field.name : "请选择")
      const options = values.map((value) => "<option>" + value + "</option>").join("")
      return '<label class="mall-field" data-ui="field">' + field.name + '<select class="w-200"><option>' + first + "</option>" + options + "</select></label>"
    }
    return '<label class="mall-field" data-ui="field">' + field.name + '<input class="w-200"></label>'
  })
  const button = client === "pc" ? "mall-btn" : "btn"
  controls.push('<button class="' + button + '" type="button" data-action="filter">查询</button>')
  controls.push('<button class="' + button + ' ghost" type="button" data-action="filter">重置</button>')
  return adapt('<form class="query" data-ui="query">\n  ' + controls.join("\n  ") + "\n</form>", client)
}

function mallCard(client, item, block) {
  const names = item.slots.filter((slot) => slot.name !== "多图").map((slot) => slot.name)
  if (!names.length) return ""
  return adapt(fillNames(block, names), client)
}

function mallGrid(cards) {
  return '<div class="grid" data-part="grid">\n' + cards + "\n" + cards + "\n</div>"
}

function buttonClass(client) {
  return client === "pc" ? "mall-btn" : "btn"
}

function renderMallItem(client, item, lib, dicts) {
  const component = lib.components.get(item.name)
  if (component) {
    const banned = exclusive({ ...component, name: item.name }, client)
    if (banned) return { html: "", gap: banned }
  }
  if (item.name === "查询") return { html: mallQuery(client, item.slots, dicts), gap: "" }
  if (item.name === "商品卡") return { html: mallCard(client, item, lib.blocks.get("商品卡") || ""), gap: lib.blocks.has("商品卡") ? "" : "缺少商品卡代码块" }
  if (item.name === "购买栏" || item.name === "规格") {
    const block = lib.blocks.get(item.name) || ""
    if (!block) return { html: "", gap: "缺少" + item.name + "代码块" }
    return { html: adapt(fillNames(block, item.slots.map((slot) => slot.name)), client), gap: "" }
  }
  if (item.name === "购物车行") {
    const key = client === "pc" ? "购物车行:pc" : "购物车行:phone"
    const block = lib.blocks.get(key) || ""
    if (!block) return { html: "", gap: "缺少购物车行代码块" }
    return { html: adapt(fillNames(block, item.slots.map((slot) => slot.name)), client), gap: "" }
  }
  if (item.name === "分页") return { html: '<nav class="pager" data-ui="pagination"></nav>', gap: "" }
  if (item.name === "加载更多") return { html: '<button class="' + buttonClass(client) + ' more-loader" type="button" data-ui="button" data-action="more">加载更多</button>', gap: "" }
  if (item.name === "空结果") return { html: '<p class="empty" data-ui="empty" data-state="none">无结果</p>', gap: "" }
  if (item.name === "排序条") return { html: '<div class="sortbar" data-part="sort"><button class="' + buttonClass(client) + '" type="button" data-action="sort">排序</button></div>', gap: "" }
  if (item.name === "筛选条") return { html: '<div class="filters" data-part="filters"><button class="' + buttonClass(client) + '" type="button" data-action="filter">筛选</button></div>', gap: "" }
  if (item.name === "底部导航") {
    const labels = ["首页", "类目", "购物车", "我的"]
    const buttons = labels.map((label, index) => '<button class="btn' + (index === 0 ? " is-on" : "") + '" type="button" data-action="tab">' + label + "</button>").join("")
    return { html: '<nav class="tabbar" data-part="tabbar">' + buttons + "</nav>", gap: "" }
  }
  if (!component) return { html: "", gap: item.name }
  if (item.slots.length) {
    const action = item.name === "登录卡" ? "登录" : (item.name === "注册卡" ? "注册" : "")
    return { html: adapt(fieldForm(client, component, item.slots, action), client), gap: "" }
  }
  return { html: adapt(tagOf(component, client), client), gap: "" }
}

function mallHtml(client, items, lib, dicts) {
  const have = new Set(items.map((item) => item.name))
  const gaps = []
  const chunks = []
  const used = new Set()
  for (const item of items) {
    if (used.has(item.name)) continue
    if (item.name === "商品卡" && (have.has("商品格") || have.has("筛选抽屉"))) continue
    if ((item.name === "查询" || item.name === "商品格") && have.has("筛选抽屉")) continue
    if (have.has("购买栏") && insideBuybox.has(item.name)) continue
    if (item.name === "数量步进" && have.has("购物车行")) continue
    used.add(item.name)
    if (item.name === "筛选抽屉") {
      used.add("查询")
      used.add("商品格")
      used.add("商品卡")
      const query = items.find((part) => part.name === "查询")
      const card = items.find((part) => part.name === "商品卡")
      const queryHtml = query ? mallQuery(client, query.slots, dicts) : ""
      const cardHtml = card ? mallCard(client, card, lib.blocks.get("商品卡") || "") : ""
      if (!lib.blocks.has("分栏")) gaps.push("缺少分栏代码块")
      else chunks.push('<div class="split">\n  <aside class="filter-side">\n' + queryHtml + '\n  </aside>\n  <div class="grid" data-part="grid">\n' + cardHtml + "\n" + cardHtml + "\n  </div>\n</div>")
      continue
    }
    if (item.name === "商品格") {
      used.add("商品卡")
      const card = items.find((part) => part.name === "商品卡")
      const cardHtml = card ? mallCard(client, card, lib.blocks.get("商品卡") || "") : ""
      chunks.push(mallGrid(cardHtml))
      continue
    }
    const rendered = renderMallItem(client, item, lib, dicts)
    if (rendered.gap) gaps.push(rendered.gap)
    else if (rendered.html) chunks.push(rendered.html)
  }
  return { html: chunks.join("\n"), gaps }
}

function adminField(label, prop, selectValues, disabled) {
  const flag = disabled ? " disabled" : ""
  if (selectValues.length) {
    const options = selectValues.map((value) => '<el-option label="' + value + '" value="' + value + '"></el-option>').join("")
    return '<el-form-item label="' + label + '" prop="' + prop + '"><el-select v-model="form.' + prop + '" class="w-200">' + options + "</el-select></el-form-item>"
  }
  if (label === "富文本") return '<el-form-item label="' + label + '" prop="' + prop + '"><el-input v-model="form.' + prop + '" type="textarea" data-editor="tinymce"></el-input></el-form-item>'
  return '<el-form-item label="' + label + '" prop="' + prop + '"><el-input v-model="form.' + prop + '" class="w-200" clearable' + flag + "></el-input></el-form-item>"
}

function adminQuery(names, dicts, fields) {
  const items = names.map((name) => {
    const prop = propOf(name, fields)
    const values = dictValues(dicts, name)
    const control = values.length
      ? '<el-select v-model="queryParams.' + prop + '" class="w-200">' + values.map((value) => '<el-option label="' + value + '" value="' + value + '"></el-option>').join("") + "</el-select>"
      : '<el-input v-model="queryParams.' + prop + '" class="w-200" clearable></el-input>'
    return '<el-form-item label="' + name + '" prop="' + prop + '">' + control + "</el-form-item>"
  })
  const buttons = '<el-form-item><el-button type="primary" data-action="filter">查询</el-button><el-button data-action="filter">重置</el-button></el-form-item>'
  if (items.length <= 3) {
    return '<el-form data-part="query" :model="queryParams" ref="queryForm" :inline="true" label-width="70px">\n  ' + items.join("\n  ") + "\n  " + buttons + "\n</el-form>"
  }
  const cols = items.map((item) => '<el-col :span="6">' + item + "</el-col>")
  cols.push('<el-col :span="6">' + buttons + "</el-col>")
  return '<el-form data-part="query" :model="queryParams" ref="queryForm" :inline="true" label-width="70px"><el-row :gutter="10">' + cols.join("") + "</el-row></el-form>"
}

function adminToolbar(ops) {
  const cols = ops.map((op) => '<el-col :span="1.5"><el-button type="primary" plain data-action="open-dialog">' + op + "</el-button></el-col>")
  return '<el-row data-part="toolbar" class="mb8" :gutter="10">' + cols.join("") + "</el-row>"
}

function adminTable(columns, ops, dicts, fields) {
  const head = '<el-table :data="rows" data-part="table" @row-click="selectRow" :row-class-name="rowClass">'
  const selection = ops.includes("删除") ? '<el-table-column type="selection" align="center"></el-table-column>' : ""
  const cols = columns.map((name) => {
    const prop = propOf(name, fields)
    if (name.includes("状态") || dictValues(dicts, name).length) {
      return '<el-table-column label="' + name + '" align="center"><template #default="scope"><el-tag>' + name + "</el-tag></template></el-table-column>"
    }
    return '<el-table-column label="' + name + '" prop="' + prop + '" align="center"></el-table-column>'
  })
  const rowOps = ops.filter((op) => !toolbarOps.has(op))
  const links = rowOps.map((op) => '<el-link type="primary" :data-when="scope.row.status" data-action="open-dialog">' + op + "</el-link>")
  const opsCol = links.length ? '<el-table-column label="操作" align="center"><template #default="scope">' + links.join("") + "</template></el-table-column>" : ""
  return head + selection + cols.join("") + opsCol + "</el-table>"
}

function adminDialog(names, dicts, fields) {
  const cols = names.map((name) => '<el-col :span="12">' + adminField(name, propOf(name, fields), dictValues(dicts, name), false) + "</el-col>")
  return '<el-dialog v-model="open" width="680px" data-part="dialog"><el-form label-width="80px"><el-row :gutter="16">' + cols.join("") + '</el-row></el-form><template #footer><el-button type="primary" data-action="save">确定</el-button><el-button data-action="close">取消</el-button></template></el-dialog>'
}

function adminForm(names, dicts, fields, title) {
  const cols = names.map((name) => '<el-col :span="12">' + adminField(name, propOf(name, fields), dictValues(dicts, name), false) + "</el-col>")
  return '<section data-layout="config" data-part="form-page" data-form="tab"><el-card shadow="never"><template #header>' + title + '</template><el-form label-width="80px"><el-row :gutter="16">' + cols.join("") + '</el-row></el-form></el-card><div class="form-actions"><el-button type="primary" data-action="save">保存</el-button></div></section>'
}

function adminSentences(content) {
  const phrases = []
  const fields = []
  const gaps = []
  for (const sentence of String(content || "").split("。").map((item) => item.trim()).filter(Boolean)) {
    if (/^(查询项|列|表单项)[:：]/.test(sentence)) continue
    if (instruction(sentence) && !sentence.includes("、")) continue
    for (const part of sentence.split("、").map((item) => item.trim()).filter(Boolean)) {
      if (adminPhrases.has(part) || /用弹层$|用抽屉$/.test(part)) phrases.push(part)
      else if (instruction(part) || part.startsWith("请选择")) continue
      else if (part.length > 16) gaps.push(part)
      else fields.push(part)
    }
  }
  return { phrases, fields, gaps }
}

function frIds(cell) {
  return String(cell || "").split(/[、，,\s]/).map((item) => item.trim()).filter((item) => /^FR-\d+$/.test(item))
}

function pageFrame(client, page, inner, region, skins) {
  const fr = frIds(page.fn).join(" ")
  if (client === "admin") {
    return '<!DOCTYPE html>\n<html lang="zh-CN" data-client="admin" data-nav="replace">\n<head>\n  <meta charset="utf-8">\n  <title>' + page.name + '</title>\n  <link rel="stylesheet" href="element-plus.2.7.6.css">\n  <link rel="stylesheet" href="font-awesome.4.7.0.min.css">\n  <link rel="stylesheet" href="layout.css">\n  <script src="tailwindcss.3.4.17.js"></script>\n</head>\n<body>\n  <aside class="sidebar" data-part="sidebar"><el-menu default-active="' + page.name + '.html"><el-menu-item index="' + page.name + '.html">' + page.name + '</el-menu-item></el-menu></aside>\n  <header class="navbar" data-part="navbar"><el-menu mode="horizontal" default-active="' + page.name + '.html"><el-menu-item index="' + page.name + '.html">' + page.name + '</el-menu-item></el-menu></header>\n  <div class="app-main">\n    <section data-ui="page" data-layout="' + (page.layout || "list") + '" data-fr="' + fr + '">\n' + inner + '\n    </section>\n  </div>\n</body>\n</html>\n'
  }
  if (client === "pc") {
    const links = ['<link rel="stylesheet" href="mall.css">'].concat((region.codes || []).map((code) => '<link rel="stylesheet" href="' + code + '.css">'))
    return '<!DOCTYPE html>\n<html lang="zh-CN" data-client="pc" data-region="' + region.current + '" data-nav="replace">\n<head>\n  <meta charset="utf-8">\n  <title>' + page.name + '</title>\n  <script src="tailwindcss.3.4.17.js"></script>\n  ' + links.join("\n  ") + '\n</head>\n<body>\n  <div data-shell="mall">\n    <header class="mall-header" data-part="header"><div class="mall-wrap"><form class="mall-search" data-part="search" data-ui="query"><input class="w-200"><button class="mall-btn" type="button" data-action="filter">查询</button></form></div></header>\n    <div class="mall-wrap" data-shell="content">\n      <section class="page" data-ui="page" data-fr="' + fr + '">\n' + inner + '\n      </section>\n    </div>\n    <footer class="mall-footer" data-part="footer"></footer>\n  </div>\n</body>\n</html>\n'
  }
<<<<<<< HEAD
  const skin = skins[0]
  if (!skin) throw new Error("prototype skin missing: " + client)
=======
  const skin = skins[0] || "material.css"
>>>>>>> origin/main
  return '<!DOCTYPE html>\n<html lang="zh-CN" data-client="' + client + '" data-region="' + region.current + '" data-nav="replace">\n<head>\n  <meta charset="utf-8">\n  <title>' + page.name + '</title>\n  <link rel="stylesheet" href="' + skin + '">\n  ' + (region.codes || []).map((code) => '<link rel="stylesheet" href="' + code + '.css">').join("\n  ") + '\n</head>\n<body>\n  <div class="phone">\n    <div class="stage">\n      <section class="page" data-ui="page" data-fr="' + fr + '">\n' + inner + '\n      </section>\n    </div>\n  </div>\n</body>\n</html>\n'
}

function entityFields(model) {
  const fields = []
  for (const part of String(model || "").split(/\n(?=###\s+)/)) {
    const title = ((part.match(/^###\s+(\S+)/) || [])[1] || "").trim()
    if (!title) continue
    for (const row of markdownRows(part)) {
      if (!row[0] || row[0] === "字段" || row[0] === "id") continue
      fields.push({ entity: title, name: row[0], note: row[3] || "" })
    }
  }
  return fields
}

function namesOf(page) {
  return new Set([...page.query, ...page.columns, ...page.formItems, ...page.changed, ...page.mallSlots])
}

function relatedFields(page, fields) {
  const names = namesOf(page)
  return fields.filter((field) => {
    const note = field.note
    for (const name of names) {
      if (note === name || note.startsWith(name + "。") || note.startsWith(name + "，")) return true
    }
    return false
  })
}

function relatedDicts(page, rows) {
  const names = namesOf(page)
  const states = new Set(String(page.flow || "").split(/[→、，,]/).map((item) => item.trim()).filter(Boolean))
  return rows.filter((row) => names.has(row[1]) || states.has(row[2]) || names.has(row[2]))
}

function relatedApis(text, ids) {
  if (!ids.length) return []
  const found = []
  const chunks = String(text || "").split(/\n(?= {2}\/)/)
  for (const chunk of chunks) {
    const path = (chunk.match(/^ {2}(\/\S+):/) || [])[1]
    const summary = (chunk.match(/summary:\s*(.+)/) || [])[1] || ""
    if (path && ids.some((id) => summary.includes(id))) found.push({ path, summary: summary.trim() })
  }
  return found
}

function routeOf(ui, client, pageName) {
  const rows = dataRows(ui, "## 页面路由与权限")
  const hits = rows.filter((row) => row[1] === pageName)
  if (client === "pc") return hits.find((row) => String(row[0] || "").startsWith("/mall")) || hits[0] || []
  if (client === "app" || client === "h5") return hits.find((row) => String(row[0] || "").startsWith("/" + client)) || hits[0] || []
  return hits.find((row) => !/^\/(mall|app|h5)\b/.test(row[0] || "")) || hits[0] || []
}

function uiExcerpt(ui, route, pageName) {
  const parts = []
  const path = route[0] || ""
  for (const heading of ["## 共同组成", "## 组件树", "## 核心交互流", "## 状态处理", "## 页面区块"]) {
    const key = heading === "## 共同组成" ? pageName : path
    const body = key ? subsection(ui, heading, key) : ""
    if (body) parts.push("### " + (key || pageName) + "\n" + body)
  }
  return parts.join("\n\n")
}

function table(headers, rows) {
  const head = "| " + headers.join(" | ") + " |\n| " + headers.map(() => "---").join(" | ") + " |"
  if (!rows.length) return head + "\n| " + headers.map(() => "无").join(" | ") + " |"
  return head + "\n" + rows.map((row) => "| " + row.join(" | ") + " |").join("\n")
}

function paletteLine(client) {
  if (client === "admin") return "管理端用 `--admin-` 和该端样式。"
  if (client === "pc") return "PC 用 `--mall-` 和该端样式。"
  return "本端用 `--app-` 和该端样式。"
}

const shots = [
  ["shot-1", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"],
  ["shot-2", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"],
  ["shot-3", "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80"],
  ["shot-4", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"],
  ["shot-5", "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80"],
  ["shot-6", "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=800&q=80"],
  ["shot-7", "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80"],
  ["shot-8", "https://images.unsplash.com/photo-1525904097878-94fb15835963?auto=format&fit=crop&w=800&q=80"],
]

function menuGroups(spec, heading) {
  const body = (spec.match(new RegExp("(?:^|\\n)### " + heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\n([\\s\\S]*?)(?=\\n### |$)")) || [])[1] || ""
  const groups = []
  let current = null
  for (const line of body.split("\n")) {
    const mod = line.match(/^- (.+)$/)
    if (mod) {
      current = { name: mod[1].trim(), pages: [] }
      groups.push(current)
      continue
    }
    const page = line.match(/^ {2}- ([^ ].+)$/)
    if (page && current) current.pages.push(page[1].trim())
  }
  return groups.filter((group) => group.pages.length)
}

function landingJumps(spec, pages) {
  const parsed = markdownRows(section(spec, "## 主线"))
  if (parsed.length < 2) return []
  const header = parsed[0]
  const from = header.indexOf("出发页")
  const to = header.indexOf("成功落页")
  const step = header.indexOf("步骤")
  if (from < 0 || to < 0) return []
  const byClient = new Map()
  for (const page of pages) {
    if (!byClient.has(page.client)) byClient.set(page.client, new Set())
    byClient.get(page.client).add(page.name)
  }
  const out = []
  for (const [client, names] of byClient) {
    for (const row of parsed.slice(1)) {
      const start = row[from]
      const land = row[to]
      if (!start || !land || land === "无" || land === start) continue
      if (!names.has(start) || !names.has(land)) continue
      out.push([clientLabel(client), start, (step >= 0 && row[step]) || "成功", land + ".html"])
    }
  }
  return out
}

function linkRows(pages, spec) {
  const names = new Map()
  for (const page of pages) {
    if (!names.has(page.client)) names.set(page.client, [])
    names.get(page.client).push(page.name)
  }
  const rows = []
  for (const page of pages) {
    const have = names.get(page.client) || []
    const want = new Map()
    const add = (label, target) => {
      if (!target || target === page.name || !have.includes(target)) return
      want.set(label, target + ".html")
    }
    const others = have.filter((name) => name !== page.name).sort((left, right) => right.length - left.length)
    const mentions = (text, name) => {
      if (!text || !name) return false
      const edge = /[\s、，,。；;：:|]/
      let from = 0
      while (from <= text.length - name.length) {
        const at = text.indexOf(name, from)
        if (at < 0) return false
        const before = at === 0 ? "" : text[at - 1]
        const after = text[at + name.length] || ""
        if ((at === 0 || edge.test(before)) && (after === "" || edge.test(after))) return true
        from = at + name.length
      }
      return false
    }
    const mentioned = (text) => others.find((name) => mentions(text, name))
    const named = mentioned(page.content)
    if (named) add(named, named)
    for (const op of page.ops) {
      if (have.includes(op)) add(op, op)
      else {
        const hit = mentioned(op)
        if (hit) add(op, hit)
      }
    }
    for (const [label, file] of want) rows.push([clientLabel(page.client), page.name, label, file])
  }
  const jumps = landingJumps(spec, pages)
  const prefer = new Set(jumps.map((row) => row[0] + "\t" + row[1] + "\t" + row[2]))
  const kept = rows.filter((row) => !prefer.has(row[0] + "\t" + row[1] + "\t" + row[2]))
  return kept.concat(jumps)
}

function navRows(spec, pages) {
  const rows = []
  const clients = []
  for (const page of pages) if (!clients.includes(page.client)) clients.push(page.client)
  for (const client of clients) {
    const heading = client === "admin" ? "管理后台" : client
    const groups = menuGroups(spec, heading)
    const mine = pages.filter((page) => page.client === client)
    const listed = new Set()
    for (const group of groups) {
      for (const name of group.pages) {
        if (!mine.some((page) => page.name === name)) continue
        listed.add(name)
        rows.push([clientLabel(client), group.name, name, name + ".html"])
      }
    }
    for (const page of mine) {
      if (!listed.has(page.name)) rows.push([clientLabel(client), "业务", page.name, page.name + ".html"])
    }
  }
  return rows
}

function siteText(spec, pages, images) {
  return [
    "# 站点骨架",
    "",
    "每个选中的端一次处理。先写完该端全部页面框架，再补内部区块。页面只使用本表的导航和跳转。不另造总览没有的页面。成功操作打开跳转表的目标文件。成功落页不是本页时，不指回本页。",
    "",
    "## 导航",
    "",
    table(["端", "分组", "页面", "文件"], navRows(spec, pages)),
    "",
    "## 跳转",
    "",
    table(["端", "页面", "操作", "目标文件"], linkRows(pages, spec)),
    "",
    "## 图片",
    "",
    "商品图和广告图的 src 只用下列地址。各端同一键用同一地址。",
    "",
    table(["键", "地址"], Object.entries(images)),
    "",
  ].join("\n")
}

function clientFile(client, pages, ui, fields, dictRows, openapi, pagesText) {
  const mine = pages.filter((page) => page.client === client)
  const parts = [
    "# " + clientLabel(client),
    "",
    paletteLine(client) + "一次处理本端全部页面。先写完本端全部页面框架，再补这些页的内部区块。每个区块先写容器和结构，再写字段。每页使用站点骨架里该端的同一套导航。跳转只用跳转表的目标文件。图片 src 只用 mock.json 的 images。" + (client === "admin" ? "本页动作用 Vue 方法，跨页打开 html。" : "不写 @click。") + "待造的句子按该端 token、样式、块名和字段造块。",
    "",
  ]
  if (client === "admin") parts.push("顶栏用横向 `el-menu`，一项是导航表里的一个分组。侧栏只放当前分组的页面，不把其他分组放进侧栏，也不写 `default-openeds` 展开全部分组。点另一个顶栏项打开该组第一页。页标签只显示当前页名。", "")
  for (const page of mine) {
    const route = routeOf(ui, page.client, page.name)
    parts.push(packetText(page, uiExcerpt(ui, route, page.name), relatedFields(page, fields), relatedDicts(page, dictRows), relatedApis(openapi, frIds(page.fn)), slicePage(pagesText, page.client, page.name)))
  }
  return parts.join("\n")
}

function packetText(page, excerpt, fields, dicts, apis, pageBody) {
  const gapRows = page.gaps.length ? page.gaps.map((item) => [item]) : []
  return [
    "# 材料包",
    "",
    table(["事项", "内容"], [["端", clientLabel(page.client)], ["页面", page.name], ["版面", page.layout || "无"]]),
    "",
    "## 调色板",
    "",
    paletteLine(page.client) + "对得上的代码块沿用标签和类。待造的句子用该端 token、样式、块名和下面的字段造块。每个区块先写容器和结构，再写字段。",
    "",
    "## 页面总览",
    "",
    table(["端", "页面", "版面", "内容", "操作", "功能", "状态迁移", "改变的数据"], [page.cells]),
    "",
    "## 页面说明",
    "",
    pageBody || "无",
    "",
    "## 查询项",
    "",
    page.query.join("、") || "无",
    "",
    "## 列",
    "",
    page.columns.join("、") || "无",
    "",
    "## 表单项",
    "",
    page.formItems.join("、") || "无",
    "",
    "## 界面说明",
    "",
    excerpt || "无",
    "",
    "## 实体",
    "",
    table(["实体", "字段", "说明"], fields.map((field) => [field.entity, field.name, field.note])),
    "",
    "## 字典",
    "",
    table(["项名", "值", "色调"], dicts.map((row) => [row[1] || "", row[2] || "", row[3] || ""])),
    "",
    "## 接口",
    "",
    table(["路径", "摘要"], apis.map((api) => [api.path, api.summary])),
    "",
    "## 代码块",
    "",
    page.blocks.join("、") || "无",
    "",
    "## 待造",
    "",
    page.gaps.length ? table(["用语"], gapRows) : "无",
    "",
  ].join("\n")
}

function copyTree(src, dest, accept) {
<<<<<<< HEAD
  if (!existsSync(src)) {
    throw new Error("prototype resource missing: " + src)
  }
=======
  if (!existsSync(src)) return
>>>>>>> origin/main
  mkdirSync(dest, { recursive: true })
  for (const name of readdirSync(src)) {
    if (!accept(name)) continue
    cpSync(join(src, name), join(dest, name))
  }
}

<<<<<<< HEAD
function clientSkins(industryText, client, clientDir) {
  const block = String(industryText || "").match(new RegExp("^  " + client + ":\\s*\\n((?:    - .+\\n?)+)", "m"))
  if (block) {
    return block[1].split(/\r?\n/).map((line) => line.replace(/^[ \t]+- /, "").trim()).filter(Boolean)
  }
  if (!existsSync(clientDir)) return []
  return readdirSync(clientDir).filter((name) => name.endsWith(".css") && !/^(eu|sea|me|ea)\.css$/.test(name))
}

=======
>>>>>>> origin/main
function shellHtml(template, first, regions) {
  let html = template.replace(/const first = \{[^}]*\}/, 'const first = { admin: "' + (first.admin || "") + '", pc: "' + (first.pc || "") + '", app: "' + (first.app || "") + '", h5: "' + (first.h5 || "") + '" }')
  if (regions.length > 1) {
    const buttons = regions.map((region, index) => '<button type="button" data-region="' + region.code + '"' + (index === 0 ? ' class="is-on"' : "") + ">" + region.label + "</button>").join("")
    html = html.replace('<aside data-shell="region" hidden></aside>', '<aside data-shell="region">' + buttons + "</aside>")
  }
  return html
}

function indexText(pages, first) {
  const clients = ["admin", "pc", "app", "h5"]
  const paths = pages.map((page) => page.client + "/" + page.name + ".html")
  const cover = []
  const functions = []
  for (const page of pages) {
    const ids = frIds(page.fn)
    cover.push([ids.join("、") || "无", clientLabel(page.client), page.name, page.client + "/" + page.name + ".html"])
    for (const id of ids) functions.push([id, clientLabel(page.client), page.name, page.titleOf(id)])
  }
  return [
    "# 原型索引",
    "",
    "外壳：prototype/index.html",
    "",
    "## 端",
    "",
    table(["id", "入口", "风格"], clients.map((client) => [client, first[client] || "", client === "admin" ? "element-plus" : "library"])),
    "",
    "## 路径",
    "",
    paths.join("\n") || "无",
    "",
    "## 覆盖",
    "",
    table(["编号", "端", "页面", "文件"], cover),
    "",
    "## 功能点",
    "",
    table(["编号", "端", "菜单页面", "功能点"], functions),
    "",
  ].join("\n")
}

function shellPacket(pages) {
  return "# 外壳\n\n" + table(["端", "页面"], pages.map((page) => [clientLabel(page.client), page.name])) + "\n"
}

export function buildPrototype(projectRoot, trackName) {
  const track = join(projectRoot, "openspec", trackName)
  const spec = readText(join(track, "requirements", "requirement-spec.md"))
  const modules = readText(join(track, "design", "modules.md"))
  const ui = readText(join(track, "design", "ui-spec.md"))
  const model = readText(join(track, "design", "data-model.md"))
  const openapi = readText(join(track, "design", "openapi.yaml"))
  const checklist = readText(join(track, "requirements", "checklist.md"))
  const pagesText = readText(join(track, "requirements", "pages.md"))
  const industryCode = (modules.match(/^- industry:\s*(\S+)/m) || [])[1] || "shop"
  const industryPath = join(factoryRoot, "factory", "templates", "prototype", industryCode, "industry.yaml")
<<<<<<< HEAD
  if (!existsSync(industryPath)) {
    throw new Error("prototype resource missing: " + industryPath)
  }
  const industryText = readText(industryPath)
=======
>>>>>>> origin/main
  const selected = linesOf(modules, "id")
  const writtenRegions = linesOf(modules, "region")
  const titles = new Map(dataRows(checklist, "## 组成").map((row) => [row[0], row[2] || row[0]]))
  const fields = entityFields(model)
  const dictRows = dataRows(readText(join(track, "design", "dictionaries.md")), "## 字典")
  const lib = libraryCatalog(readText(join(factoryRoot, "factory", "templates", "prototype", industryCode, "library.md")))
  const adminBlocks = adminCatalog(readText(join(factoryRoot, "factory", "templates", "prototype", "admin", "regions.md")))
  const codes = []
  for (const name of writtenRegions) {
    const code = regionCode[name]
    if (code && !codes.includes(code)) codes.push(code)
  }
  const current = codes.includes("eu") ? "eu" : (codes[0] || "eu")
  const region = { codes, current }
<<<<<<< HEAD
  const skins = {
    app: clientSkins(industryText, "app", join(factoryRoot, "factory", "templates", "prototype", industryCode, "app")),
    h5: clientSkins(industryText, "h5", join(factoryRoot, "factory", "templates", "prototype", industryCode, "h5")),
  }
=======
  const skins = { app: ["material.css"], h5: ["miniprogram.css"] }
>>>>>>> origin/main
  const pages = []
  for (const cells of dataRows(spec, "## 页面总览")) {
    const client = asClient(cells[0] || "")
    const name = cells[1] || ""
    if (!client || !name || (selected.length && client !== "admin" && !selected.includes(client))) continue
    const page = {
      client,
      name,
      layout: cells[2] || "",
      content: cells[3] || "",
      ops: String(cells[4] || "").split(/[、，,]/).map((item) => item.trim()).filter((item) => item && item !== "无"),
      fn: cells[5] || "",
      flow: cells[6] || "",
      changed: markedList(cells[7] || "", "改变的数据").length ? markedList(cells[7] || "", "") : String(cells[7] || "").split(/[、，,]/).map((item) => item.trim()).filter((item) => item && item !== "无"),
      cells,
      query: markedList(cells[3] || "", "查询项"),
      columns: markedList(cells[3] || "", "列"),
      formItems: markedList(cells[3] || "", "表单项"),
      mallSlots: [],
      blocks: [],
      gaps: [],
      titleOf: (id) => titles.get(id) || id,
    }
    if (client === "admin") {
      const parsed = adminSentences(page.content)
      page.gaps.push(...parsed.gaps)
      const formNames = page.formItems.length ? page.formItems : (page.layout === "配置" || parsed.phrases.includes("独立标签") ? parsed.fields : [])
      page.formItems = formNames
      const mine = relatedFields(page, fields)
      if (page.query.length) {
        page.blocks.push("查询")
      }
      if (page.layout === "列表" || page.columns.length) page.blocks.push("列", "分页")
      if (parsed.phrases.some((item) => item.includes("弹层"))) page.blocks.push("弹窗")
      if (page.layout === "配置" || parsed.phrases.includes("独立标签")) page.blocks.push("独立标签")
      pages.push(page)
      page.html = ""
      if (!page.gaps.length) {
        const chunks = []
        if (page.query.length) chunks.push(adminQuery(page.query, dictRows, mine))
        const tools = page.ops.filter((op) => toolbarOps.has(op))
        if (tools.length) chunks.push(adminToolbar(tools))
        if (page.columns.length) {
          chunks.push(adminTable(page.columns, page.ops, dictRows, mine))
          chunks.push(adminBlocks.get("分页") || '<div data-part="pagination"><el-pagination background layout="total, sizes, prev, pager, next, jumper" :total="0"></el-pagination></div>')
        }
        if (parsed.phrases.some((item) => item.includes("弹层"))) chunks.push(adminDialog(page.columns.length ? page.columns : formNames, dictRows, mine))
        if (page.layout === "配置" || parsed.phrases.includes("独立标签")) chunks.push(adminForm(formNames, dictRows, mine, page.name))
        page.html = pageFrame(client, page, chunks.join("\n"), region, skins[client] || [])
      }
    } else {
      const parsed = parseMall(page.content, new Set(lib.components.keys()))
      page.gaps.push(...parsed.gaps)
      page.mallSlots = parsed.items.flatMap((item) => item.slots.map((slot) => slot.name))
      const built = mallHtml(client, parsed.items, lib, dictRows)
      page.gaps.push(...built.gaps.filter((item) => !page.gaps.includes(item)))
      page.blocks = parsed.items.map((item) => item.name)
      page.html = page.gaps.length ? "" : pageFrame(client, page, built.html, region, skins[client] || [])
      pages.push(page)
    }
  }
  const prototype = join(track, "prototype")
  mkdirSync(prototype, { recursive: true })
  copyTree(join(factoryRoot, "factory", "templates", "prototype"), prototype, (name) => name === "ui.css" || name === "copy.js")
  copyTree(join(factoryRoot, "factory", "templates", "prototype", "admin"), join(prototype, "admin"), (name) => name.endsWith(".css") || name === "admin.js" || name === "tailwindcss.3.4.17.js")
  for (const client of ["pc", "app", "h5"]) {
    if (selected.length && !selected.includes(client)) continue
    copyTree(join(factoryRoot, "factory", "templates", "prototype", industryCode, client), join(prototype, client), (name) => name.endsWith(".css") || name === client + ".js" || name === "tailwindcss.3.4.17.js")
  }
  const records = []
  const seenEntity = new Set()
  for (const page of pages) {
    for (const field of relatedFields(page, fields)) {
      if (seenEntity.has(field.entity)) continue
      seenEntity.add(field.entity)
      records.push({ id: "p" + (records.length + 1), name: field.note, entity: field.entity })
    }
  }
  if (!records.length) records.push({ id: "MOCK-1001", name: "样例", entity: "无" })
  else records[0].id = "MOCK-1001"
  const images = Object.fromEntries(shots)
  writeFileSync(join(prototype, "mock.json"), JSON.stringify({ records, images }, null, 2) + "\n")
  const first = { admin: "", pc: "", app: "", h5: "" }
  const clients = []
  for (const page of pages) {
    if (!clients.includes(page.client)) clients.push(page.client)
    if (!first[page.client]) first[page.client] = page.client + "/" + page.name + ".html"
  }
  const packetRoot = join(prototype, "_packet")
  rmSync(packetRoot, { recursive: true, force: true })
  mkdirSync(packetRoot, { recursive: true })
  writeFileSync(join(packetRoot, "site.md"), siteText(spec, pages, images))
  for (const client of clients) {
    writeFileSync(join(packetRoot, client + ".md"), clientFile(client, pages, ui, fields, dictRows, openapi, pagesText))
  }
  const shellRegions = codes.map((code) => ({ code, label: writtenRegions.find((name) => regionCode[name] === code) || regionLabel[code] || code }))
  writeFileSync(join(prototype, "index.html"), shellHtml(readText(join(factoryRoot, "factory", "templates", "prototype", "shell.html")), first, shellRegions))
  writeFileSync(join(prototype, "index.md"), indexText(pages, first))
  writeFileSync(join(packetRoot, "shell.md"), shellPacket(pages))
  return { pages, first, clients, gaps: pages.filter((page) => page.gaps.length).map((page) => ({ client: page.client, name: page.name, gaps: page.gaps })) }
}

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (isDirect) {
  const root = resolve(arg("--root", factoryRoot))
  const pointer = readText(join(root, "openspec", "current-track.yaml"))
  const active = (pointer.match(/^active_track:\s*(\S+)\s*$/m) || [])[1] || ""
  const track = arg("--track") || (active && !["null", '""', "''"].includes(active) ? active : "")
  if (!track) {
    console.log("FAIL no track")
    process.exit(1)
  }
  const result = buildPrototype(root, track)
  for (const gap of result.gaps) console.log("待造 " + gap.client + "/" + gap.name + " " + gap.gaps.join("、"))
  console.log("BATCH " + result.clients.join(" "))
  console.log("PAGES " + result.pages.length)
}
