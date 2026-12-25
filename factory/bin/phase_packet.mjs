#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseProgram } from "./program.mjs"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const duplicatedDraft = ["页面总览", "状态动作", "状态机", "主线", "问题陈述", "角色"]

function readText(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : ""
}

function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text.endsWith("\n") ? text : text + "\n")
}

function escapeReg(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function section(text, heading) {
  const match = String(text || "").match(new RegExp("^## " + escapeReg(heading) + "\\s*$", "m"))
  if (!match) return ""
  const rest = text.slice(match.index + match[0].length)
  const next = rest.search(/\n## /)
  return (next >= 0 ? rest.slice(0, next) : rest).trim()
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

function dataTable(text, heading) {
  const rows = markdownRows(section(text, heading))
  if (!rows.length) return { header: [], data: [] }
  const data = rows.slice(1).filter((row) => row.some((cell) => cell && cell !== "无"))
  return { header: rows[0], data }
}

function table(headers, rows) {
  const head = headers.length ? headers : ["事项", "内容"]
  const body = rows.length ? rows : [head.map(() => "无")]
  const lines = [
    "| " + head.join(" | ") + " |",
    "| " + head.map(() => "---").join(" | ") + " |",
    ...body.map((row) => "| " + head.map((_, index) => row[index] || "无").join(" | ") + " |"),
  ]
  return lines.join("\n")
}

function tableKeep(headers, rows) {
  const head = headers.length ? headers : ["事项", "内容"]
  const body = rows.length ? rows : [head.map(() => "无")]
  const lines = [
    "| " + head.join(" | ") + " |",
    "| " + head.map(() => "---").join(" | ") + " |",
    ...body.map((row) => "| " + head.map((_, index) => (row[index] == null ? "" : row[index])).join(" | ") + " |"),
  ]
  return lines.join("\n")
}

function pointerValue(dir, key) {
  const text = readText(join(dir, "state", "current-phase.yaml"))
  const match = text.match(new RegExp("^" + key + ":\\s*(.*)$", "m"))
  return match ? match[1].trim().replace(/^["']|["']$/g, "") : ""
}

function h3blocks(text) {
  const source = String(text || "")
  const matches = [...source.matchAll(/^###\s+(.+)$/gm)]
  return matches.map((match, index) => {
    const end = index + 1 < matches.length ? matches[index + 1].index : source.length
    return { title: match[1].trim(), body: source.slice(match.index, end).trim() }
  })
}

function choice(body) {
  const match = String(body || "").match(/^- 选择：[ \t]*(.*)$/m)
  return match ? match[1].trim() : null
}

function unanswered(text) {
  for (const block of h3blocks(text)) {
    const value = choice(block.body)
    if (value == null || value === "") {
      const cut = block.body.search(/\n## /)
      return (cut >= 0 ? block.body.slice(0, cut) : block.body).trim()
    }
  }
  return ""
}

function hasAnswer(text) {
  return h3blocks(text).some((block) => {
    const value = choice(block.body)
    return value != null && value !== ""
  })
}

function substantial(text) {
  const headers = new Set(["事项", "端", "对象", "项", "模块", "谁", "编号", "实体", "条件", "种类", "ID", "角色", "从", "说明", "内容"])
  return markdownRows(text).some((cells) => cells[0] && !headers.has(cells[0]))
}

function withoutSections(text, headings) {
  const drop = new Set(headings)
  const lines = []
  let skipping = false
  for (const line of String(text || "").split(/\r?\n/)) {
    if (line.startsWith("## ")) skipping = drop.has(line.slice(3).trim())
    if (!skipping) lines.push(line)
  }
  return lines.join("\n").trim()
}

function asClient(token) {
  if (token === "管理后台") return "admin"
  if (token === "pc" || token === "app" || token === "h5") return token
  return ""
}

function safeName(value) {
  const name = String(value || "").replace(/[\\/:*?"<>|]/g, "-").trim()
  return name || "未命名"
}

function hasId(cell, id) {
  return String(cell || "").split(/[、，,\s]+/).filter(Boolean).includes(id)
}

function frTable(checklist) {
  const feature = dataTable(checklist, "功能点")
  if (feature.data.some((row) => /FR-\d+/.test(row.join(" ")))) return feature
  return dataTable(checklist, "组成")
}

function frId(row) {
  return row.find((cell) => /^FR-\d+$/.test(cell)) || ""
}

<<<<<<< HEAD
function acceptanceSlice(spec, stories, ids) {
  const wanted = new Set(ids)
  const rows = []
  const specText = String(spec || "")
  const blocks = specText.split(/\n(?=###\s+FR-)/)
  for (const block of blocks) {
    const id = ((block.match(/^###\s+(FR-\d+)/) || [])[1] || "").trim()
    if (!wanted.has(id)) continue
    for (const match of block.matchAll(/^- 验收：\s*(.+)$/gm)) {
      const line = match[1].trim()
      if (line) rows.push([id, line])
    }
  }
  const storyText = String(stories || "")
  const storyBlocks = storyText.split(/\n(?=##\s+US-)/)
  for (const block of storyBlocks) {
    const us = ((block.match(/^##\s+(US-\d+)/) || [])[1] || "").trim()
    if (!us) continue
    const related = [...wanted].some((id) => block.includes(id))
    if (!related) continue
    for (const match of block.matchAll(/^- US-\d+：\s*(.+)$/gm)) {
      const line = match[1].trim()
      if (line) rows.push([us, line])
    }
  }
  return rows.length ? table(["编号", "验收"], rows) : "无"
}

=======
>>>>>>> origin/main
function pagesOf(spec, discovery) {
  const fromSpec = dataTable(spec, "页面总览")
  if (fromSpec.data.length) return fromSpec
  return dataTable(discovery, "页面总览")
}

function actionsOf(spec, discovery) {
  const fromSpec = dataTable(spec, "状态动作")
  if (fromSpec.data.length) return fromSpec
  return dataTable(discovery, "状态动作")
}

function frBlock(spec, id) {
  const match = String(spec || "").match(new RegExp("^###\\s+" + escapeReg(id) + "\\b.*$", "m"))
  if (!match) return ""
  const rest = spec.slice(match.index + match[0].length)
  const next = rest.search(/\n### |\n## /)
  return (match[0] + (next >= 0 ? rest.slice(0, next) : rest)).trim()
}

function yamlScalar(value) {
  return String(value || "").trim().replace(/^["']|["']$/g, "")
}

function apiHits(openapi, id) {
  const hits = []
  const boundary = new RegExp("(^|[^A-Za-z0-9-])" + escapeReg(id) + "(?!\\d)")
  const changing = new Set(["post", "put", "patch", "delete"])
  let inPaths = false
  let path = ""
  let pathFr = ""
  let pathRole = ""
  let pathLogin = ""
  let method = ""
  let methodFr = ""
  let role = ""
  let login = ""
  let summary = ""
  let description = ""
  const flush = () => {
    if (!path || !method) return
    const fr = methodFr || pathFr
    if (boundary.test(fr) || boundary.test(description) || boundary.test(summary)) {
      const blank = changing.has(method)
      hits.push([
        method,
        path,
        (summary || description).trim() || "无",
        role || pathRole || (blank ? "" : "无"),
        login || pathLogin || (blank ? "" : "无"),
      ])
    }
  }
  for (const line of String(openapi || "").split(/\r?\n/)) {
    if (/^paths:\s*$/.test(line)) {
      inPaths = true
      continue
    }
    if (!inPaths) continue
    if (/^\S/.test(line)) break
    const found = line.match(/^ {2}(\/\S+):\s*$/)
    if (found) {
      flush()
      path = found[1]
      pathFr = ""
      pathRole = ""
      pathLogin = ""
      method = ""
      methodFr = ""
      role = ""
      login = ""
      summary = ""
      description = ""
      continue
    }
    const pathMark = line.match(/^ {4}x-fr:\s*(.+)$/)
    if (pathMark && !method) {
      pathFr = pathMark[1].trim()
      continue
    }
    const pathRoleLine = line.match(/^ {4}x-role:\s*(.*)$/)
    if (pathRoleLine && !method) {
      pathRole = yamlScalar(pathRoleLine[1])
      continue
    }
    const pathLoginLine = line.match(/^ {4}x-login:\s*(.*)$/)
    if (pathLoginLine && !method) {
      pathLogin = yamlScalar(pathLoginLine[1])
      continue
    }
    const verb = line.match(/^ {4}(get|post|put|patch|delete|head|options):\s*$/)
    if (verb) {
      flush()
      method = verb[1]
      methodFr = ""
      role = ""
      login = ""
      summary = ""
      description = ""
      continue
    }
    const methodMark = line.match(/^ {6}x-fr:\s*(.+)$/)
    if (methodMark) methodFr = methodMark[1].trim()
    const roleLine = line.match(/^ {6}x-role:\s*(.*)$/)
    if (roleLine) role = yamlScalar(roleLine[1])
    const loginLine = line.match(/^ {6}x-login:\s*(.*)$/)
    if (loginLine) login = yamlScalar(loginLine[1])
    const summaryLine = line.match(/^ {6}summary:\s*(.*)$/)
    if (summaryLine) summary = summaryLine[1].trim()
    const descriptionLine = line.match(/^ {6}description:\s*(.*)$/)
    if (descriptionLine) description = descriptionLine[1].trim()
  }
  flush()
  return hits
}

function namedRows(table, column, id) {
  const index = table.header.indexOf(column)
  if (index < 0) return []
  return table.data.filter((row) => row[index] === id || hasId(row[index], id))
}

function blocksNamed(text, heading, titles) {
  const want = new Set(titles.filter(Boolean))
  if (!want.size) return ""
  return h3blocks(section(text, heading)).filter((block) => want.has(block.title)).map((block) => block.body).join("\n\n")
}

function migrationTokens(value) {
  return String(value || "").split(/[→、，,\s]+/).filter((item) => item && item !== "无")
}

function meta(rows) {
  return table(["事项", "内容"], rows)
}

<<<<<<< HEAD
function projectKind(dir) {
  const text = readText(join(dir, "state", "project.md"))
  return ((text.match(/判定:\s*(\S+)/) || [])[1] || "").trim()
}

function existingSlice(dir, name) {
  const text = readText(join(dir, "existing", name)).trim()
  return text || "无"
}

=======
>>>>>>> origin/main
function discoveryPacket(dir) {
  const raw = readText(join(dir, "requirements", "raw-requirement.md"))
  const clar = readText(join(dir, "requirements", "clarification.md"))
  const checklist = readText(join(dir, "requirements", "checklist.md"))
  const discovery = readText(join(dir, "requirements", "discovery.md"))
  const spec = readText(join(dir, "requirements", "requirement-spec.md"))
  const points = frTable(checklist)
  const confirmed = points.data.filter((row) => row.some((cell) => cell === "澄清"))
  const draftReady = substantial(discovery) || substantial(spec) || hasAnswer(clar) || confirmed.length > 0
  if (!draftReady) {
    return [
      "# 发现材料",
      "",
      meta([
        ["依据", "还没有澄清结果"],
        ["原话", "下面是原文。不改写 raw-requirement.md"],
      ]),
      "",
      "## 原话",
      "",
      raw.trim() || "无",
      "",
<<<<<<< HEAD
      ...(projectKind(dir) === "其他栈" ? ["## 已有能力", "", existingSlice(dir, "capabilities.md"), "", "## 已有结构", "", existingSlice(dir, "structure.md"), ""] : []),
=======
>>>>>>> origin/main
    ].join("\n")
  }
  const pending = unanswered(clar)
  if (/^drill_status:\s*open\s*$/m.test(discovery) && !/^drill_status:\s*done\s*$/m.test(discovery)) {
    return [
      "# 发现材料",
      "",
      meta([
        ["依据", "下钻未收口"],
        ["读取", "只读下面的当前枝。已并入业务树的枝不在本包。不读规格全文"],
        ["收口", "写数据菜单和模块树时才读这两节"],
      ]),
      "",
      "## 引导",
      "",
      section(clar, "引导") || "无",
      "",
      "## 缺口",
      "",
      section(clar, "缺口") || "无",
      "",
      "## 不做",
      "",
      h3blocks(clar).find((block) => block.title === "不做的功能")?.body || "无",
      "",
      "## 未答",
      "",
      pending || "无",
      "",
      "## 当前枝",
      "",
      section(discovery, "当前枝") || "无",
      "",
<<<<<<< HEAD
      ...(projectKind(dir) === "其他栈" ? ["## 已有能力", "", existingSlice(dir, "capabilities.md"), "", "## 已有结构", "", existingSlice(dir, "structure.md"), ""] : []),
=======
>>>>>>> origin/main
    ].join("\n")
  }
  const kept = substantial(spec) ? withoutSections(discovery, duplicatedDraft.filter((heading) => section(spec, heading))) : discovery
  return [
    "# 发现材料",
    "",
    meta([
      ["依据", "已有澄清、清单或草案"],
      ["原话", "只对照，不在本包。不覆盖已确认的纳入和不做"],
      ["已答", "已写入澄清的一组不在未答里，不再提问"],
    ]),
    "",
    "## 引导",
    "",
    section(clar, "引导") || "无",
    "",
    "## 缺口",
    "",
    section(clar, "缺口") || "无",
    "",
    "## 不做",
    "",
    h3blocks(clar).find((block) => block.title === "不做的功能")?.body || "无",
    "",
    "## 清单",
    "",
    table(points.header.length ? points.header : ["项", "状态", "内容", "来源"], confirmed),
    "",
    "## 未答",
    "",
    pending || "无",
    "",
    "## 草案",
    "",
    kept.trim() || "无",
    "",
    "## 规格",
    "",
    substantial(spec) ? spec.trim() : "无",
    "",
<<<<<<< HEAD
    ...(projectKind(dir) === "其他栈" ? ["## 已有能力", "", existingSlice(dir, "capabilities.md"), "", "## 已有结构", "", existingSlice(dir, "structure.md"), ""] : []),
=======
>>>>>>> origin/main
  ].join("\n")
}

function guideBlocks(clar, titles) {
  return titles.map((title) => h3blocks(clar).find((block) => block.title === title)?.body || "### " + title + "\n\n无").join("\n\n")
}

function preferTable(spec, discovery, heading) {
  const fromSpec = dataTable(spec, heading)
  if (fromSpec.data.length) return fromSpec
  return dataTable(discovery, heading)
}

function pageSpec(dir) {
  const path = join(dir, "requirements", "pages.md")
  if (!existsSync(path)) return "无"
  return readText(path).trim() || "无"
}

function pageSlices(dir, names) {
  const text = pageSpec(dir)
  if (text === "无" || !names.length) return "无"
  const parts = text.split(/\n(?=## )/)
  const hit = parts.filter((part) => names.some((name) => name && part.includes(name)))
  return hit.length ? hit.join("\n") : "无"
}

function skippedBehaviors(discovery) {
  const covered = dataTable(discovery, "覆盖")
  const at = covered.header.indexOf("处理")
  const item = covered.header.indexOf("项")
  const land = covered.header.indexOf("落到")
  if (at < 0) return "无"
  const rows = covered.data.filter((row) => row[at] === "本次不做")
  if (!rows.length) return "无"
  return table(["项", "处理", "落到"], rows.map((row) => [item < 0 ? "" : row[item], row[at], land < 0 ? "" : row[land]]))
}

function behaviorSlice(objects, flows) {
  const nameAt = objects.header.indexOf("对象")
  const invariantAt = objects.header.indexOf("不变量")
  const eventAt = objects.header.indexOf("领域事件")
  const lifeAt = objects.header.indexOf("生命周期")
  const stepAt = flows.header.indexOf("步骤")
  const entityAt = flows.header.indexOf("涉及实体")
  if (nameAt < 0 || eventAt < 0 || lifeAt < 0) return "无"
  const rows = []
  for (const row of objects.data) {
    const name = row[nameAt]
    const invariant = invariantAt < 0 ? "" : row[invariantAt]
    const event = row[eventAt]
    const life = row[lifeAt]
    const happens = (event && event !== "无") || life === "有" || (invariant && invariant !== "无")
    if (!happens || !name || name === "无") continue
    const steps = entityAt < 0 ? [] : flows.data.filter((item) => String(item[entityAt] || "").split(/[、，,\s]+/).includes(name)).map((item) => (stepAt < 0 ? "" : item[stepAt])).filter(Boolean)
    rows.push([name, invariant || "无", event || "无", life || "无", steps.join("、")])
  }
  return tableKeep(["对象", "不变量", "领域事件", "生命周期", "主线步骤"], rows)
}

function landingSlice(flows, pageNames) {
  const names = ["步骤", "出发页", "成功落页", "失败停页", "落页看见"]
  const index = names.map((name) => flows.header.indexOf(name))
  if (index.some((at) => at < 0)) return "无"
  const data = flows.data.map((row) => index.map((at) => row[at] || ""))
  const picked = pageNames ? data.filter((row) => pageNames.has(row[1]) || pageNames.has(row[2])) : data
  return table(names, picked)
}

function storyHeads(text) {
  const lines = String(text || "").split(/\r?\n/).filter((line) => /^## US-/.test(line))
  return lines.length ? lines.join("\n") : "无"
}

function clearOldDesignUnits(dir) {
  const packet = join(dir, "design", "_packet")
  for (const name of ["entity", "page", "fr"]) rmSync(join(packet, name), { recursive: true, force: true })
  rmSync(join(packet, "shared.md"), { force: true })
}

<<<<<<< HEAD
function otherDesignSlice(dir, names) {
  if (projectKind(dir) !== "其他栈") return []
  const titles = { "stack.md": "已有栈", "structure.md": "已有结构", "data-model.md": "已有模型", "openapi.yaml": "已有接口", "capabilities.md": "已有能力" }
  return names.flatMap((name) => ["## " + (titles[name] || name), "", existingSlice(dir, name), ""])
}

=======
>>>>>>> origin/main
function designPackets(dir) {
  clearOldDesignUnits(dir)
  const clar = readText(join(dir, "requirements", "clarification.md"))
  const checklist = readText(join(dir, "requirements", "checklist.md"))
  const discovery = readText(join(dir, "requirements", "discovery.md"))
  const spec = readText(join(dir, "requirements", "requirement-spec.md"))
  const stories = readText(join(dir, "requirements", "user-stories.md"))
  const points = frTable(checklist)
  const pages = pagesOf(spec, discovery)
  const actions = actionsOf(spec, discovery)
  const objects = preferTable(spec, discovery, "领域对象")
  const parts = preferTable(spec, discovery, "对象组成")
  const dicts = preferTable(spec, discovery, "字典")
  const machine = preferTable(spec, discovery, "状态机")
  const flows = preferTable(spec, discovery, "主线")
  const roles = preferTable(spec, discovery, "角色")
  const modules = dataTable(discovery, "模块分组")
  const changeUnit = pointerValue(dir, "change_unit")
  const demands = points.data.map((row) => {
    const id = frId(row)
    return id ? frBlock(spec, id) : ""
  }).filter(Boolean).join("\n\n")
  const files = [
    {
      path: join(dir, "design", "_packet", "model.md"),
      text: [
        "# 设计材料",
        "",
        meta([
          ["单位", "模型与数据库"],
          ["依据", "领域对象、对象组成、字典、状态机、主线、发生、页面说明，以及已确认的端"],
          ["写入", "data-model.md、dictionaries.md、database.md、migration.md"],
          ["不读", "规格全文、发现稿全文、原话、界面说明、接口"],
        ]),
        "",
        "## 引导",
        "",
        guideBlocks(clar, ["行业模板"]),
        "",
        "## 领域对象",
        "",
        table(objects.header, objects.data),
        "",
        "## 对象组成",
        "",
        table(parts.header, parts.data),
        "",
        "## 字典",
        "",
        table(dicts.header, dicts.data),
        "",
        "## 状态机",
        "",
        table(machine.header, machine.data),
        "",
        "## 主线",
        "",
        table(flows.header, flows.data),
        "",
        "## 发生",
        "",
        behaviorSlice(objects, flows),
        "",
        "## 页面说明",
        "",
        pageSpec(dir),
        "",
<<<<<<< HEAD
        ...otherDesignSlice(dir, ["stack.md", "structure.md", "data-model.md"]),
=======
>>>>>>> origin/main
      ].join("\n"),
    },
    {
      path: join(dir, "design", "_packet", "ui.md"),
      text: [
        "# 设计材料",
        "",
        meta([
          ["单位", "界面"],
          ["依据", "页面总览、落点、角色、状态动作、对象组成、字典、关键流程、页面说明，以及已确认的端和地区"],
          ["写入", "ui-spec.md"],
          ["不读", "规格全文、发现稿全文、原话、接口"],
        ]),
        "",
        "## 引导",
        "",
        guideBlocks(clar, ["端", "地区"]),
        "",
        "## 角色",
        "",
        table(roles.header, roles.data),
        "",
        "## 页面总览",
        "",
        table(pages.header, pages.data),
        "",
        "## 落点",
        "",
        landingSlice(flows),
        "",
        "## 状态动作",
        "",
        table(actions.header, actions.data),
        "",
        "## 对象组成",
        "",
        table(parts.header, parts.data),
        "",
        "## 字典",
        "",
        table(dicts.header, dicts.data),
        "",
        "## 关键流程",
        "",
        section(spec, "关键流程") || "无",
        "",
        "## 页面说明",
        "",
        pageSpec(dir),
        "",
<<<<<<< HEAD
        ...otherDesignSlice(dir, ["stack.md", "structure.md"]),
=======
>>>>>>> origin/main
      ].join("\n"),
    },
    {
      path: join(dir, "design", "_packet", "rest.md"),
      text: [
        "# 设计材料",
        "",
        meta([
          ["单位", "其余"],
          ["依据", "功能点、功能需求、角色、发生、本次不做、模块分组、页面总览、页面说明、数据流、外部依赖、用户故事标题。字段名只对照已写的 data-model.md"],
          ["写入", "modules.md、openapi.yaml、coverage.md"],
          ["不读", "规格全文、发现稿全文、原话、用户故事全文"],
        ]),
        "",
        "## 引导",
        "",
        guideBlocks(clar, ["行业模板", "端"]),
        "",
        "## 角色",
        "",
        table(roles.header, roles.data),
        "",
        "## 发生",
        "",
        behaviorSlice(objects, flows),
        "",
        "## 本次不做",
        "",
        skippedBehaviors(discovery),
        "",
        "## 页面说明",
        "",
        pageSpec(dir),
        "",
        "## 排除",
        "",
        h3blocks(clar).find((block) => block.title === "不做的功能")?.body || "无",
        "",
        "## 模块分组",
        "",
        table(modules.header, modules.data),
        "",
        "## 功能点",
        "",
        table(points.header, points.data),
        "",
        "## 功能需求",
        "",
        demands || "无",
        "",
        "## 页面总览",
        "",
        table(pages.header, pages.data),
        "",
        "## 数据流",
        "",
        section(spec, "数据流") || "无",
        "",
        "## 外部依赖",
        "",
        section(spec, "外部依赖") || "无",
        "",
        "## 用户故事",
        "",
        storyHeads(stories),
        "",
<<<<<<< HEAD
        ...otherDesignSlice(dir, ["stack.md", "structure.md", "openapi.yaml", "capabilities.md"]),
=======
>>>>>>> origin/main
      ].join("\n"),
    },
  ]
  files.unshift({
    path: join(dir, "design", "_packet", "index.md"),
    text: [
      "# 设计材料",
      "",
      meta([
        ["用法", ["model", "ui", "rest"].includes(changeUnit) ? "只派这一份 architect。另两份已有设计文件保持不动。不按实体、页面或功能点再拆" : "只派三次 architect。顺序是 model、ui、rest。不按实体、页面或功能点再拆"],
        ["进度", ["model", "ui", "rest"].includes(changeUnit) ? "写完把 phase_step 写成该单位路径。不改另两份设计文件。不从 model 重派。不重跑设计门禁" : "写完把 phase_step 写成该单位路径。change_unit 为空且不在这三份里时从 model 重新派"],
      ]),
      "",
      "## 单位",
      "",
      table(["顺序", "单位", "路径"], [
        ["1", "模型与数据库", "design/_packet/model.md"],
        ["2", "界面", "design/_packet/ui.md"],
        ["3", "其余", "design/_packet/rest.md"],
      ].filter((row) => !["model", "ui", "rest"].includes(changeUnit) || row[2].endsWith("/" + changeUnit + ".md"))),
      "",
    ].join("\n"),
  })
  return files
}

function clearOldFrPackets(dir) {
  const packet = join(dir, "tasks", "_packet")
  if (!existsSync(packet)) return
  for (const name of readdirSync(packet)) {
    if (/^FR-\d+\.md$/.test(name)) rmSync(join(packet, name), { force: true })
  }
}

function packageGroups(discovery, modulesText) {
  const groups = new Map()
  const rows = [...markdownRows(section(discovery, "模块分组")), ...markdownRows(section(modulesText, "包名"))]
  for (const row of rows) {
<<<<<<< HEAD
    const first = row[0] || ""
    if (!first || first === "模块" || first === "事项") continue
    const pack = row.find((cell) => /\.modules\.[A-Za-z0-9_]+/.test(cell || ""))
      || row.find((cell, index) => index > 0 && cell && cell !== "实现包" && cell !== "契约包" && cell !== "无" && !/^FR-\d+/.test(cell))
    if (!pack) continue
    const moduleMatch = pack.match(/\.modules\.([A-Za-z0-9_]+)/)
    const code = moduleMatch ? moduleMatch[1] : (pack.split(/[\\/]/).filter(Boolean).pop() || first).replace(/[^\w\u4e00-\u9fff-]+/g, "-")
    const name = row.find((cell) => cell && cell !== pack && !/FR-\d+/.test(cell) && cell !== "模块" && cell !== "事项") || code
=======
    const pack = row.find((cell) => /\.modules\.[A-Za-z0-9_]+/.test(cell || ""))
    if (!pack) continue
    const code = pack.match(/\.modules\.([A-Za-z0-9_]+)/)[1]
    const name = row.find((cell) => cell && !/\.modules\./.test(cell) && !/FR-\d+/.test(cell) && cell !== "模块" && cell !== "事项") || code
>>>>>>> origin/main
    const prev = groups.get(code) || { code, pack, name, frs: [] }
    prev.frs.push(...(row.join(" ").match(/FR-\d+/g) || []))
    groups.set(code, prev)
  }
  return groups
}

function taskPackets(dir) {
  const checklist = readText(join(dir, "requirements", "checklist.md"))
  const discovery = readText(join(dir, "requirements", "discovery.md"))
  const spec = readText(join(dir, "requirements", "requirement-spec.md"))
<<<<<<< HEAD
  const stories = readText(join(dir, "requirements", "user-stories.md"))
=======
>>>>>>> origin/main
  const openapi = readText(join(dir, "design", "openapi.yaml"))
  const coverageText = readText(join(dir, "design", "coverage.md"))
  const database = readText(join(dir, "design", "database.md"))
  const modulesText = readText(join(dir, "design", "modules.md"))
  const uiSpec = readText(join(dir, "design", "ui-spec.md"))
  const dictionaries = readText(join(dir, "design", "dictionaries.md"))
  const plan = readText(join(dir, "tasks", "task-plan.md"))
  const points = frTable(checklist)
  const pages = pagesOf(spec, discovery)
  const flows = preferTable(spec, discovery, "主线")
  const coverage = dataTable(coverageText, "设计覆盖")
  const moduleRows = dataTable(modulesText, "模块名")
  const packageRows = dataTable(modulesText, "包名")
  const routes = dataTable(uiSpec, "页面路由与权限")
  const actions = dataTable(uiSpec, "状态动作")
  const dictRows = dataTable(dictionaries, "字典")
  clearOldFrPackets(dir)
  const files = []
  const units = []
  const moduleIndex = points.header.indexOf("模块")
  const groups = packageGroups(discovery, modulesText)
  const buckets = new Map()
  points.data.forEach((row) => {
    const id = frId(row)
    if (!id) return
    const named = moduleIndex >= 0 ? row[moduleIndex] : ""
    const group = [...groups.values()].find((item) => item.frs.includes(id))
      || [...groups.values()].find((item) => named && item.name === named)
      || null
    const key = group ? group.code : id
    const bucket = buckets.get(key) || {
      key,
      group,
      ids: [],
      rows: [],
      pages: [],
      pageFiles: [],
      cover: [],
      apis: [],
      tableNames: new Set(),
      routePaths: new Set(),
      entities: new Set(),
      tokens: new Set(),
      moduleCode: group ? group.name : named,
    }
    bucket.ids.push(id)
    bucket.rows.push(row)
    pages.data.filter((item) => hasId(item[5], id)).forEach((item) => {
      if (!bucket.pages.some((page) => page.join("\t") === item.join("\t"))) bucket.pages.push(item)
      const client = asClient(item[0])
      if (!client) return
      const file = { name: item[1], path: "prototype/" + client + "/" + safeName(item[1]) + ".html" }
      if (!bucket.pageFiles.some((page) => page.path === file.path)) bucket.pageFiles.push(file)
    })
    namedRows(coverage, "编号", id).forEach((item) => bucket.cover.push(item))
    apiHits(openapi, id).forEach((item) => bucket.apis.push(item))
    namedRows(coverage, "编号", id).forEach((item) => {
      const tableName = item[coverage.header.indexOf("表")]
      const route = item[coverage.header.indexOf("页面")]
      const entity = item[coverage.header.indexOf("数据实体")]
      if (tableName && tableName !== "无") bucket.tableNames.add(tableName)
      if (route && route !== "无") bucket.routePaths.add(route)
      if (entity && entity !== "无") bucket.entities.add(entity)
      migrationTokens(item[coverage.header.indexOf("状态迁移")]).forEach((token) => bucket.tokens.add(token))
    })
    buckets.set(key, bucket)
  })
  for (const bucket of buckets.values()) {
    const relative = "tasks/_packet/" + bucket.key + ".md"
    const pageNames = bucket.pages.map((item) => item[1]).filter(Boolean)
    const deps = [["功能材料", relative, bucket.key]]
    bucket.pageFiles.forEach((item) => deps.push(["原型页", item.path, item.name]))
    const uiBlocks = [
      routes.data.length ? table(routes.header, routes.data.filter((item) => bucket.routePaths.has(item[0]) || bucket.pages.some((page) => page[1] === item[1]))) : "",
      blocksNamed(uiSpec, "组件树", [...bucket.routePaths]),
      blocksNamed(uiSpec, "状态处理", [...bucket.routePaths]),
    ].filter(Boolean).join("\n\n")
    const moduleBlock = bucket.moduleCode
      ? [table(moduleRows.header, namedRows(moduleRows, "模块", bucket.moduleCode)), "", table(packageRows.header, namedRows(packageRows, "模块", bucket.moduleCode))].filter((part) => part && !part.includes("| 无 |")).join("\n")
      : ""
    files.push({
      path: join(dir, relative),
      text: [
        "# 任务材料",
        "",
        meta([
          ["实现包", bucket.group ? bucket.group.pack : bucket.key],
          ["功能", bucket.ids.join("、")],
          ["依据", "该实现包下的功能点、页面总览、落点、页面说明、原型页、设计覆盖、接口、表、模块、界面和字典"],
          ["不读", "规格全文、设计全文、整个原型目录、交付页 html、压缩脚本和组件库"],
          ["写入", "详设只写功能编号、用例编号和本材料包路径。页面说明、落点、接口留在本包，不抄进详设"],
        ]),
        "",
        "## 功能点",
        "",
        table(points.header, bucket.rows),
        "",
<<<<<<< HEAD
        "## 验收",
        "",
        acceptanceSlice(spec, stories, bucket.ids),
        "",
=======
>>>>>>> origin/main
        "## 页面总览",
        "",
        table(pages.header, bucket.pages),
        "",
        "## 页面说明",
        "",
        pageSlices(dir, pageNames),
        "",
        "## 落点",
        "",
        landingSlice(flows, new Set(pageNames)),
        "",
        "## 原型",
        "",
        bucket.pageFiles.length ? bucket.pageFiles.map((item) => item.path).join("\n") : "无",
        "",
        "## 设计覆盖",
        "",
        table(coverage.header, bucket.cover),
        "",
        "## 接口",
        "",
        tableKeep(["方法", "路径", "摘要", "角色", "登录"], bucket.apis),
        "",
        "## 表",
        "",
        blocksNamed(database, "表", [...bucket.tableNames]) || "无",
        "",
        "## 模块",
        "",
        moduleBlock || (bucket.group ? bucket.group.pack : "无"),
        "",
        "## 界面",
        "",
        uiBlocks || "无",
        "",
        "## 状态动作",
        "",
        table(actions.header, actions.data.filter((item) => bucket.entities.has(item[0]))),
        "",
        "## 字典",
        "",
        table(dictRows.header, dictRows.data.filter((item) => bucket.tokens.has(item[2]))),
        "",
        "## 依赖",
        "",
        table(["种类", "路径", "定位"], deps),
        "",
      ].join("\n"),
    })
    units.push([bucket.group ? bucket.group.name : bucket.key, bucket.group ? bucket.group.pack : "无", bucket.ids.join("、"), relative])
  }
  const indexTable = dataTable(plan, "任务索引")
  files.unshift({
    path: join(dir, "tasks", "_packet", "index.md"),
    text: [
      "# 任务材料",
      "",
      meta([
        ["用法", "一次只读本索引和当前实现包那一份"],
        ["索引", "任务索引只记编号、页面和状态。详设写功能编号和材料包路径。实现、测试和审查按详设依赖产物按需打开"],
      ]),
      "",
      "## 实现包",
      "",
      table(["模块", "实现包", "功能", "路径"], units),
      "",
      "## 已写索引",
      "",
      table(indexTable.header.length ? indexTable.header : ["ID", "名称", "状态", "详设"], indexTable.data),
      "",
    ].join("\n"),
  })
  return files
}

function packetBlocks(tasksDir, heading) {
  const packet = join(tasksDir, "_packet")
  if (!existsSync(packet)) return "无"
  const names = readdirSync(packet).filter((name) => name.endsWith(".md") && name !== "index.md" && name !== "review.md").sort()
  const blocks = []
  for (const name of names) {
    const body = section(readText(join(packet, name)), heading).trim()
    if (body && body !== "无") blocks.push("### " + name + "\n\n" + body)
  }
  return blocks.length ? blocks.join("\n\n") : "无"
}

function reviewPacket(dir) {
  const checklist = readText(join(dir, "requirements", "checklist.md"))
  const plan = readText(join(dir, "tasks", "task-plan.md"))
  const coverage = readText(join(dir, "design", "coverage.md"))
  const points = frTable(checklist)
  const indexTable = dataTable(plan, "任务索引")
  const cover = dataTable(coverage, "设计覆盖")
  const coverRows = cover.data.length ? cover : { header: markdownRows(coverage)[0] || [], data: markdownRows(coverage).slice(1) }
  const tasksDir = join(dir, "tasks")
  const results = existsSync(tasksDir)
    ? readdirSync(tasksDir)
        .filter((name) => /^test_result_T.*\.md$/.test(name))
        .map((name) => {
          const line = (readText(join(tasksDir, name)).match(/^result:\s*(\S+)\s*$/m) || [])[1] || "无"
          return [name, line]
        })
    : []
<<<<<<< HEAD
  const journey = (readText(join(dir, "tasks", "journey.md")).match(/^result:\s*(\S+)\s*$/m) || [])[1] || "无"
=======
>>>>>>> origin/main
  return [
    "# 审查材料",
    "",
    meta([
<<<<<<< HEAD
      ["依据", "任务索引、覆盖表、功能编号、实现包材料里的落点、接口和页面说明、测试结论一行、主线结论一行、详设依赖产物"],
=======
      ["依据", "任务索引、覆盖表、功能编号、实现包材料里的落点、接口和页面说明、测试结论一行、详设依赖产物"],
>>>>>>> origin/main
      ["不读", "未列入依赖产物的规格叙述、每份测试证据全文、原话"],
    ]),
    "",
    "## 任务索引",
    "",
    table(indexTable.header.length ? indexTable.header : ["ID", "名称", "状态", "详设"], indexTable.data),
    "",
    "## 功能点",
    "",
    table(points.header, points.data),
    "",
    "## 覆盖",
    "",
    table(coverRows.header.length ? coverRows.header : ["编号", "类型", "数据实体", "表", "接口", "页面", "状态迁移", "字段"], coverRows.data),
    "",
    "## 落点",
    "",
    packetBlocks(tasksDir, "落点"),
    "",
    "## 契约",
    "",
    packetBlocks(tasksDir, "接口"),
    "",
    "## 页面说明",
    "",
    packetBlocks(tasksDir, "页面说明"),
    "",
    "## 测试",
    "",
    table(["文件", "结论"], results),
    "",
<<<<<<< HEAD
    "## 主线",
    "",
    table(["文件", "结论"], [["journey.md", journey]]),
    "",
=======
>>>>>>> origin/main
    "## 依赖产物",
    "",
    table(["详设", "路径"], dependencyRows(tasksDir)),
    "",
  ].join("\n")
}

function dependencyRows(tasksDir) {
  if (!existsSync(tasksDir)) return [["无", "无"]]
  const names = readdirSync(tasksDir).filter((name) => /^task_detail_T\d+\.md$/.test(name)).sort()
  const rows = []
  for (const name of names) {
    const body = section(readText(join(tasksDir, name)), "## 依赖产物")
    const paths = [...body.matchAll(/`?((?:prototype|design|tasks)\/\S+?\.(?:html|md|yaml))`?/g)].map((item) => item[1])
    if (!paths.length) rows.push([name, "无"])
    else for (const path of paths) rows.push([name, path])
  }
  return rows.length ? rows : [["无", "无"]]
}

function integratePacket(root) {
  const program = parseProgram(readText(join(root, "openspec", "program.yaml")))
  const blocks = [
    "# 整合材料",
    "",
    meta([
      ["依据", "各模块已写定的状态动作，以及程序清单的交接"],
      ["不读", "各模块开工原话、发现稿全文、原型目录"],
    ]),
    "",
    "## 交接",
    "",
  ]
  if (!program.flows.length && !program.modules.length) {
    blocks.push("无", "")
    return blocks.join("\n")
  }
  blocks.push(table(["from", "to", "sentence"], program.flows.map((flow) => [flow.from || "无", flow.to || "无", flow.sentence || "无"])), "")
  blocks.push("## 共用名", "", program.glossary.length ? program.glossary.map((term) => "- " + term).join("\n") : "无", "")
  for (const module of program.modules) {
    const discovery = readText(join(root, "openspec", module.track || "", "requirements", "discovery.md"))
    const seen = program.glossary.map((term) => term + "：" + (discovery.includes(term) ? "出现" : "未出现"))
    blocks.push("## " + (module.code || module.track || "模块"), "")
    blocks.push(section(discovery, "状态动作") || "无", "")
    blocks.push(seen.length ? seen.join("\n") : "无", "")
  }
  return blocks.join("\n")
}

export function buildPhase(projectRoot, trackName, phase) {
  const root = resolve(projectRoot)
  const track = trackName
  if (phase === "prototype") return { phase, files: [], note: "原型由 prototype_packet.mjs 写入" }
  if (phase === "implement" || phase === "test" || phase === "release") return { phase, files: [], note: "本阶段先读当前详设，再按详设的依赖产物按需打开。不另写材料包" }
  const dir = join(root, "openspec", track || "")
  const files = []
  if (phase === "discovery") {
    files.push({ path: join(dir, "requirements", "_packet", "spec.md"), text: discoveryPacket(dir) })
  } else if (phase === "design") {
    files.push(...designPackets(dir))
  } else if (phase === "task-plan") {
    files.push(...taskPackets(dir))
  } else if (phase === "code-review") {
    files.push({ path: join(dir, "tasks", "_packet", "review.md"), text: reviewPacket(dir) })
  } else if (phase === "integrate") {
    const program = parseProgram(readText(join(root, "openspec", "program.yaml")))
    const name = program.integrate_track || track
    if (!name) return { phase, files: [], note: "无整合轨道" }
    files.push({ path: join(root, "openspec", name, "_packet", "handoff.md"), text: integratePacket(root) })
  } else {
    return { phase, files: [], note: "未知阶段" }
  }
  for (const file of files) writeText(file.path, file.text)
  return { phase, files, note: "" }
}

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (isDirect) {
  const phase = arg("--phase")
  if (!phase) {
    console.log("FAIL no phase")
    process.exit(1)
  }
  const root = resolve(arg("--root", factoryRoot))
  const pointer = readText(join(root, "openspec", "current-track.yaml"))
  const active = (pointer.match(/^active_track:\s*(\S+)\s*$/m) || [])[1] || ""
  const track = arg("--track") || (active && !["null", '""', "''"].includes(active) ? active : "")
  if (!track && phase !== "integrate") {
    console.log("FAIL no track")
    process.exit(1)
  }
  const result = buildPhase(root, track, phase)
  if (result.note === "未知阶段") {
    console.log("FAIL unknown phase")
    process.exit(1)
  }
  if (result.note) console.log(result.note)
  console.log("PHASE " + result.phase + " FILES " + result.files.length)
}
