#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

function pointer(base) {
  const path = join(base, "openspec", "current-track.yaml")
  if (!existsSync(path)) return ""
  const match = readFileSync(path, "utf8").match(/^active_track:\s*(\S+)\s*$/m)
  if (!match || ["null", '""', "''"].includes(match[1])) return ""
  return match[1]
}

function section(text, heading) {
  const match = text.match(new RegExp("^" + heading + "\\s*$", "m"))
  if (!match) return ""
  const rest = text.slice(match.index + match[0].length)
  const next = rest.search(/\n## /)
  return next >= 0 ? rest.slice(0, next) : rest
}

function wants(track) {
  const path = join(track, "requirements", "clarification.md")
  if (!existsSync(path)) return false
  const guide = section(readFileSync(path, "utf8"), "## 引导")
  const block = guide.split(/\n(?=###\s+)/).find((part) => part.trim().startsWith("### 交付页")) || ""
  const choice = (block.match(/选择[：:]\s*(\S+)/) || [])[1] || ""
  return choice.startsWith("需要")
}

function escape(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function inline(raw) {
  let text = escape(raw)
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>")
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, url) => {
    if (!/^(https?:\/\/|\.{0,2}\/|[\w./-]+)$/.test(url)) return whole
    return `<a href="${url}">${label}</a>`
  })
  return text
}

function isTable(lines, index) {
  return /^\|/.test(lines[index] || "") && /^\s*\|?\s*:?-{3,}/.test((lines[index + 1] || "").replace(/\|/g, "|"))
}

function renderMarkdown(source) {
  const lines = source.replace(/\r\n/g, "\n").split("\n")
  let html = ""
  let index = 0
  const block = (line) => /^(#{1,6}\s|```|\s*[-*]\s|\d+\.\s|\|)/.test(line)
  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }
    if (line.startsWith("```")) {
      const buf = []
      index += 1
      while (index < lines.length && !lines[index].startsWith("```")) {
        buf.push(lines[index])
        index += 1
      }
      html += "<pre><code>" + escape(buf.join("\n")) + "</code></pre>"
      index += 1
      continue
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      const level = Math.min(heading[1].length + 2, 6)
      html += "<h" + level + ">" + inline(heading[2]) + "</h" + level + ">"
      index += 1
      continue
    }
    if (isTable(lines, index)) {
      const rows = []
      while (index < lines.length && /^\|/.test(lines[index])) {
        const cells = lines[index].trim().split("|").slice(1, -1).map((cell) => cell.trim())
        if (cells.length && !cells.every((cell) => /^:?-{3,}:?$/.test(cell))) rows.push(cells)
        index += 1
      }
      const head = rows[0] || []
      const body = rows.slice(1)
      html += "<table><thead><tr>" + head.map((cell) => "<th>" + inline(cell) + "</th>").join("") + "</tr></thead><tbody>"
      html += body.map((row) => "<tr>" + row.map((cell) => "<td>" + inline(cell) + "</td>").join("") + "</tr>").join("")
      html += "</tbody></table>"
      continue
    }
    if (/^[-*]\s/.test(line)) {
      const items = []
      while (index < lines.length && /^(\s*)[-*]\s/.test(lines[index])) {
        const match = lines[index].match(/^(\s*)[-*]\s+(.*)$/)
        items.push({ depth: Math.floor(match[1].length / 2), text: inline(match[2]) })
        index += 1
      }
      html += nestedList(items, 0)
      continue
    }
    if (/^\d+\.\s/.test(line)) {
      const items = []
      while (index < lines.length && /^\d+\.\s/.test(lines[index])) {
        items.push(inline(lines[index].replace(/^\d+\.\s/, "")))
        index += 1
      }
      html += "<ol>" + items.map((item) => "<li>" + item + "</li>").join("") + "</ol>"
      continue
    }
    const buf = []
    while (index < lines.length && lines[index].trim() && !block(lines[index])) {
      buf.push(lines[index].trim())
      index += 1
    }
    html += "<p>" + inline(buf.join(" ")) + "</p>"
  }
  return html
}

function nestedList(items, depth) {
  let html = "<ul>"
  let index = 0
  while (index < items.length) {
    if (items[index].depth < depth) break
    if (items[index].depth > depth) {
      index += 1
      continue
    }
    const text = items[index].text
    index += 1
    const start = index
    while (index < items.length && items[index].depth > depth) index += 1
    const children = items.slice(start, index)
    html += "<li>" + text + (children.length ? nestedList(children, depth + 1) : "") + "</li>"
  }
  html += "</ul>"
  return html
}

function tableData(text) {
  const rows = []
  for (const line of text.split(/\n/)) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("|")) continue
    const cells = trimmed.split("|").slice(1, -1).map((cell) => cell.trim())
    if (!cells.length || cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
    rows.push(cells)
  }
  return rows.slice(1).filter((row) => row.some(Boolean))
}

function clip(text, max) {
  const value = String(text || "").replace(/\s+/g, " ").trim()
  return value.length > max ? value.slice(0, max) + "…" : value
}

function partsOf(text) {
  return String(text || "").split(/[、，,]/).map((item) => item.trim()).filter(Boolean)
}

function roundBox(x, y, w, h, fill, stroke) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" ry="12" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
}

function svgText(x, y, text, size, fill, max) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${escape(clip(text, max || 16))}</text>`
}

function arc(x1, y1, x2, y2, cx, cy, color) {
  return `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="1.5"/>`
}

function flowSvg(source) {
  const steps = tableData(section(source, "## 关键流程")).filter((row) => row[0] && row[2])
  const data = tableData(section(source, "## 数据流"))
  const partColors = [["#f6ffed", "#389e0d"], ["#e6fffb", "#08979c"], ["#fff1f0", "#cf1322"]]
  const flows = new Map()
  for (const row of steps) {
    if (!flows.has(row[0])) flows.set(row[0], [])
    flows.get(row[0]).push(row)
  }
  let html = ""
  for (const [name, rows] of flows) {
    rows.sort((a, b) => Number(a[1]) - Number(b[1]))
    const stepW = 200
    const maxParts = Math.max(1, ...rows.map((row) => partsOf(row[9]).length))
    const stepH = 74 + maxParts * 20
    const gap = 36
    const startW = 72
    const lane = 52
    const startX = lane + 8
    const stepX = (index) => startX + startW + gap + index * (stepW + gap)
    const endX = stepX(Math.max(rows.length - 1, 0)) + stepW + gap
    const width = endX + startW + 16
    const roleY = 28
    const roleH = 44
    const stepY = 112
    const extY = stepY + stepH + 28
    const extH = 72
    const height = extY + extH + 24
    let shapes = ""
    shapes += `<rect x="0" y="16" width="${width}" height="80" fill="#faf7ff"/>`
    shapes += `<rect x="0" y="96" width="${width}" height="${extY - 104}" fill="#f5f9ff"/>`
    shapes += `<rect x="0" y="${extY - 8}" width="${width}" height="${height - extY}" fill="#fffaf3"/>`
    shapes += svgText(24, roleY + 26, "角色", 12, "#722ed1")
    shapes += svgText(28, stepY + 20, "本系统", 12, "#1677ff")
    shapes += svgText(24, extY + 24, "外部", 12, "#d46b08")
    const actors = []
    rows.forEach((row) => {
      const actor = row[7] || ""
      if (actor && !actors.includes(actor)) actors.push(actor)
    })
    for (const actor of actors) {
      const first = rows.findIndex((row) => row[7] === actor)
      const x = stepX(Math.max(first, 0))
      shapes += roundBox(x, roleY, stepW, roleH, "#f4e8ff", "#722ed1")
      shapes += svgText(x + stepW / 2, roleY + 28, actor, 13, "#1f2329", 18)
    }
    const mid = stepY + stepH / 2
    shapes += roundBox(startX, mid - 28, startW, 56, "#f2f3f5", "#86909c")
    shapes += svgText(startX + startW / 2, mid + 4, "开始", 13, "#1f2329")
    rows.forEach((row, index) => {
      const x = stepX(index)
      const datum = data.find((item) => item[0] === row[0] && item[1] === row[1])
      const exchange = datum ? datum[5] : ""
      const external = exchange && exchange !== "无"
      if (index === 0) {
        shapes += arc(startX + startW, mid, x, mid, (startX + startW + x) / 2, mid - 28, "#86909c")
      } else {
        const prev = stepX(index - 1)
        shapes += arc(prev + stepW, mid, x, mid, (prev + stepW + x) / 2, mid - 28, "#1677ff")
      }
      shapes += roundBox(x, stepY, stepW, stepH, "#e8f3ff", "#1677ff")
      shapes += svgText(x + stepW / 2, stepY + 22, "步骤 " + (row[1] || index + 1), 12, "#4e5969")
      shapes += svgText(x + stepW / 2, stepY + 42, row[2] || "", 14, "#1f2329")
      shapes += svgText(x + stepW / 2, stepY + 60, row[7] ? "角色 " + row[7] : "", 12, "#4e5969", 18)
      partsOf(row[9]).forEach((part, partIndex) => {
        const [fill, stroke] = partColors[partIndex % partColors.length]
        const chipY = stepY + 70 + partIndex * 20
        shapes += roundBox(x + 10, chipY, stepW - 20, 18, fill, stroke)
        shapes += svgText(x + stepW / 2, chipY + 13, part, 11, "#1f2329")
      })
      const actor = actors.indexOf(row[7] || "")
      if (actor >= 0) {
        const actorX = stepX(rows.findIndex((item) => item[7] === row[7])) + stepW / 2
        shapes += arc(actorX, roleY + roleH, x + stepW / 2, stepY, (actorX + x + stepW / 2) / 2, (roleY + roleH + stepY) / 2 - 16, "#722ed1")
      }
      if (external) {
        shapes += roundBox(x, extY, stepW, extH, "#fff7e6", "#d46b08")
        shapes += svgText(x + stepW / 2, extY + 26, exchange, 11, "#1f2329", 24)
        if (datum[2]) shapes += svgText(x + stepW / 2, extY + 48, datum[2], 11, "#4e5969", 24)
        shapes += arc(x + stepW / 2, stepY + stepH, x + stepW / 2, extY, x + stepW / 2 + 28, (stepY + stepH + extY) / 2, "#d46b08")
      }
    })
    const last = rows[rows.length - 1]
    const endLabel = last && last[3] && last[3] !== "结束" ? last[3] : "结束"
    shapes += roundBox(endX, mid - 28, startW, 56, "#f2f3f5", "#86909c")
    shapes += svgText(endX + startW / 2, mid + 4, endLabel, 13, "#1f2329")
    const lastX = stepX(rows.length - 1)
    shapes += arc(lastX + stepW, mid, endX, mid, (lastX + stepW + endX) / 2, mid - 28, "#86909c")
    html += `<section class="flow"><h3>${escape(name)}</h3><svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">${shapes}</svg></section>`
  }
  const legend = `<p class="flow-legend"><span class="swatch-end">开始 / 结束</span><span class="swatch-role">角色</span><span class="swatch-step">本系统</span><span class="swatch-part">步骤中的部分</span><span class="swatch-out">外部对接</span></p>`
  return html ? `<section class="flows"><h2>流程图</h2>${legend}${html}</section>` : ""
}

function filesIn(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((name) => statSync(join(dir, name)).isFile())
}

function listed(track, folder, rels) {
  const known = new Set(rels)
  const extra = filesIn(join(track, folder))
    .filter((name) => /\.(md|yaml|yml)$/.test(name))
    .map((name) => folder + "/" + name)
    .filter((rel) => !known.has(rel))
    .sort()
  return rels.concat(extra)
}

function taskFiles(track) {
  const names = filesIn(join(track, "tasks"))
  const ids = names
    .map((name) => (name.match(/^task_detail_(T\d+)\.md$/) || [])[1])
    .filter(Boolean)
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  const rels = ["tasks/task-plan.md", "tasks/current-task.md"]
  for (const id of ids) rels.push("tasks/task_detail_" + id + ".md", "tasks/test_result_" + id + ".md")
  rels.push("tasks/code-review.md", "tasks/release.md")
  return listed(track, "tasks", rels)
}

function stateFiles(track) {
  const rels = ["state/current-phase.yaml", "state/approval.yaml", "state/resume.md", "state/decision-log.yaml", "state/runtime.md", "state/gates/stamp.yaml"]
  const extra = filesIn(join(track, "state"))
    .filter((name) => /\.(md|yaml|yml)$/.test(name))
    .map((name) => "state/" + name)
    .filter((rel) => !rels.includes(rel))
    .sort()
  const gates = filesIn(join(track, "state", "gates"))
    .filter((name) => name !== "stamp.yaml" && /\.ya?ml$/.test(name))
    .sort()
    .map((name) => "state/gates/" + name)
  return rels.concat(extra, gates)
}

function prototypeFiles(track) {
  const html = []
  const walk = (dir, rel) => {
    if (!existsSync(dir)) return
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name)
      const next = rel + "/" + name
      if (statSync(path).isDirectory()) walk(path, next)
      else if (name.endsWith(".html")) html.push(next)
    }
  }
  walk(join(track, "prototype"), "prototype")
  const rank = (rel) => {
    if (rel === "prototype/index.html") return "0-" + rel
    const client = (rel.match(/^prototype\/(admin|pc|app|h5)\//) || [])[1]
    const order = { admin: "1", pc: "2", app: "3", h5: "4" }[client] || "5"
    return order + (/\/index\.html$/.test(rel) ? "0-" : "1-") + rel
  }
  html.sort((a, b) => rank(a).localeCompare(rank(b)))
  const docs = ["prototype/index.md"]
  for (const name of filesIn(join(track, "prototype")).sort()) {
    if (name.endsWith(".md") && name !== "index.md") docs.push("prototype/" + name)
  }
  return docs.concat(html)
}

function article(track, rel) {
  const path = join(track, rel)
  const title = "<h2>" + escape(rel) + "</h2>"
  if (!existsSync(path) || !statSync(path).isFile()) return "<article>" + title + "<p class=\"missing\">尚未产生</p></article>"
  if (rel.endsWith(".html")) {
    const href = "../" + rel
    return "<article>" + title + "<p><a href=\"" + href + "\">打开页面</a></p><iframe class=\"frame\" title=\"" + escape(rel) + "\" src=\"" + href + "\"></iframe></article>"
  }
  const source = readFileSync(path, "utf8")
  const body = rel.endsWith(".md") ? renderMarkdown(source) : "<pre><code>" + escape(source) + "</code></pre>"
  const chart = rel === "requirements/requirement-spec.md" ? flowSvg(source) : ""
  return "<article>" + title + body + chart + "</article>"
}

function withIndex(body) {
  const items = []
  let n = 0
  const html = body.replace(/<h([2-5])>([\s\S]*?)<\/h\1>/g, (whole, level, inner) => {
    n += 1
    const id = "block-" + n
    const text = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
    if (text) items.push({ id, level, text })
    return "<h" + level + " id=\"" + id + "\">" + inner + "</h" + level + ">"
  })
  if (!items.length) return "<main>" + html + "</main>"
  const toc = items.map((item) => "<a class=\"depth-" + item.level + "\" href=\"#" + item.id + "\">" + item.text + "</a>").join("")
  return "<div class=\"shell\"><aside class=\"toc\"><p>索引</p>" + toc + "</aside><main>" + html + "</main></div>"
}

function layout(trackName, current, body) {
  const items = [
    ["index.html", "总览"],
    ["requirements.html", "需求澄清"],
    ["pages.html", "页面说明"],
    ["design.html", "设计"],
    ["prototype.html", "原型"],
    ["tasks.html", "任务"],
    ["state.html", "状态"],
  ]
  const nav = items.map(([href, label]) => {
    const cls = href === current ? " class=\"on\"" : ""
    return "<a" + cls + " href=\"" + href + "\">" + label + "</a>"
  }).join("")
  return "<!DOCTYPE html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><title>" + escape(trackName) + " 交付页</title><link rel=\"stylesheet\" href=\"deliverables.css\"></head><body><header class=\"top\"><p class=\"kicker\">交付页</p><h1>" + escape(trackName) + "</h1><p class=\"lead\">按需求澄清、页面说明、设计、原型、任务、状态阅读。</p></header><nav>" + nav + "</nav>" + withIndex(body) + "</body></html>\n"
}

function summary(track, rels) {
  return "<ul>" + rels.map((rel) => {
    const ready = existsSync(join(track, rel)) && statSync(join(track, rel)).isFile()
    return "<li>" + escape(rel) + "：" + (ready ? "已有" : "尚未产生") + "</li>"
  }).join("") + "</ul>"
}

const projectRoot = resolve(arg("--root", factoryRoot))
const trackName = arg("--track") || pointer(projectRoot)
if (!trackName) {
  console.log("deliverables skipped: no track")
  process.exit(0)
}
const track = join(projectRoot, "openspec", trackName)
if (!existsSync(track)) {
  console.log("deliverables missing track")
  process.exit(1)
}
if (!wants(track)) {
  console.log("deliverables skipped")
  process.exit(0)
}

const groups = [
  ["requirements.html", "1. 需求澄清", listed(track, "requirements", ["requirements/raw-requirement.md", "requirements/clarification.md", "requirements/checklist.md", "requirements/discovery.md", "requirements/requirement-spec.md", "requirements/user-stories.md", "requirements/review.md"])],
  ["pages.html", "2. 页面说明", listed(track, "requirements", ["requirements/pages.md"])],
  ["design.html", "3. 设计", listed(track, "design", ["design/modules.md", "design/data-model.md", "design/database.md", "design/migration.md", "design/openapi.yaml", "design/ui-spec.md", "design/coverage.md"])],
  ["prototype.html", "4. 原型", prototypeFiles(track)],
  ["tasks.html", "5. 任务", taskFiles(track)],
  ["state.html", "6. 状态", stateFiles(track)],
]
const out = join(track, "deliverables")
mkdirSync(out, { recursive: true })
writeFileSync(join(out, "deliverables.css"), readFileSync(join(factoryRoot, "factory", "templates", "deliverables", "deliverables.css")))
const cards = groups.map(([href, label, rels]) => "<article class=\"card\"><h2><a href=\"" + href + "\">" + label + "</a></h2>" + summary(track, rels) + "</article>").join("")
writeFileSync(join(out, "index.html"), layout(trackName, "index.html", cards))
for (const [href, label, rels] of groups) {
  const specPath = join(track, "requirements", "requirement-spec.md")
  const chart = href === "design.html" && existsSync(specPath) ? flowSvg(readFileSync(specPath, "utf8")) : ""
  const body = "<h2>" + label + "</h2>" + chart + rels.map((rel) => article(track, rel)).join("")
  writeFileSync(join(out, href), layout(trackName, href, body))
}
console.log("deliverables written: openspec/" + trackName + "/deliverables/")
