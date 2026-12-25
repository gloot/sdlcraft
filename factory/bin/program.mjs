import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"

export function parseProgram(text) {
  const doc = { modules: [], glossary: [], flows: [] }
  let section = ""
  let current = null
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.replace(/\t/g, "  ")
    if (!line.trim() || line.trim().startsWith("#")) continue
    if (!line.startsWith(" ")) {
      const top = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/)
      if (!top) continue
      section = top[1]
      current = null
      if (section === "modules" || section === "glossary" || section === "flows") continue
      doc[section] = top[2].trim().replace(/^['"]|['"]$/g, "")
      continue
    }
    if (section === "glossary") {
      const item = line.match(/^\s+-\s+(.+)$/)
      if (item) doc.glossary.push(unquote(item[1]))
      continue
    }
    if (section !== "modules" && section !== "flows") continue
    const item = line.match(/^\s+-\s+([A-Za-z0-9_]+):\s*(.*)$/)
    if (item) {
      current = { [item[1]]: unquote(item[2]) }
      doc[section].push(current)
      continue
    }
    const field = line.match(/^\s+([A-Za-z0-9_]+):\s*(.*)$/)
    if (field && current) current[field[1]] = unquote(field[2])
  }
  return doc
}

function unquote(value) {
  return String(value || "").trim().replace(/^['"]|['"]$/g, "")
}

export function serializeProgram(doc) {
  const lines = [
    "version: \"1.0\"",
    "program: " + (doc.program || ""),
    "status: " + (doc.status || "active"),
    "integrate_track: " + (doc.integrate_track || ""),
    "modules:",
  ]
  for (const module of doc.modules || []) {
    lines.push("  - code: " + module.code)
    lines.push("    track: " + module.track)
    lines.push("    status: " + (module.status || "pending"))
    lines.push("    scope: " + (module.scope || ""))
    lines.push("    owns: " + (module.owns || ""))
    lines.push("    paths: " + (module.paths || ""))
  }
  lines.push("glossary:")
  for (const term of doc.glossary || []) lines.push("  - " + term)
  lines.push("flows:")
  for (const flow of doc.flows || []) {
    lines.push("  - from: " + flow.from)
    lines.push("    to: " + flow.to)
    lines.push("    sentence: " + flow.sentence)
  }
  return lines.join("\n") + "\n"
}

export function loadProgram(projectDir) {
  const path = join(projectDir, "openspec", "program.yaml")
  if (!existsSync(path)) return null
  return parseProgram(readFileSync(path, "utf8"))
}

export function decide(program, activeTrack, nextAction) {
  const keep = { mode: "single", nextAction: nextAction || "" }
  if (!program || !Array.isArray(program.modules) || program.modules.length < 2) return keep
  if (activeTrack && activeTrack === program.integrate_track) return { mode: "on-integrate", nextAction: nextAction || "" }
  const mine = program.modules.find((item) => item.track === activeTrack)
  if (!mine) return keep
  if (!/code-review/.test(nextAction || "")) return { mode: "module", nextAction: nextAction || "" }
  const rest = program.modules.filter((item) => item.track !== mine.track && item.status !== "tested")
  if (rest.length) {
    return { mode: "switch-module", mark: mine.code, nextTrack: rest[0].track, nextAction: "/factory-phase discovery" }
  }
  return { mode: "switch-integrate", mark: mine.code, nextTrack: program.integrate_track, nextAction: "/factory-phase integrate" }
}

export function holding(decision) {
  return decision.mode === "switch-module" || decision.mode === "switch-integrate"
}

function walk(dir, acc) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    const stat = statSync(path)
    if (stat.isDirectory()) walk(path, acc)
    else acc.push(path)
  }
  return acc
}

function bounded(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp("(?:^|[|、，,\\s「」])" + escaped + "(?:$|[|、，,\\s「」])", "m").test(text)
}

function cellsOf(line) {
  return line.split("|").slice(1, -1).map((cell) => cell.trim())
}

function actionNames(discovery) {
  const lines = discovery.split(/\r?\n/)
  let inSection = false
  for (let i = 0; i < lines.length; i++) {
    if (/^#{1,3} /.test(lines[i])) {
      inSection = /状态动作/.test(lines[i])
      continue
    }
    if (!inSection || !lines[i].startsWith("|") || !lines[i].includes("动作")) continue
    const index = cellsOf(lines[i]).indexOf("动作")
    if (index < 0) continue
    const names = []
    for (let j = i + 1; j < lines.length && lines[j].startsWith("|"); j++) {
      if (/^\|\s*-+/.test(lines[j])) continue
      const value = cellsOf(lines[j])[index]
      if (value && value !== "无") names.push(value)
    }
    return names
  }
  return []
}

function compositionNames(discovery) {
  const lines = discovery.split(/\r?\n/)
  let inSection = false
  const names = []
  for (let i = 0; i < lines.length; i++) {
    if (/^#{1,3} /.test(lines[i])) {
      inSection = /对象组成/.test(lines[i])
      continue
    }
    if (!inSection || !lines[i].startsWith("|") || !lines[i].includes("格")) continue
    const header = cellsOf(lines[i])
    const slot = header.indexOf("格")
    const item = header.indexOf("项")
    if (slot < 0 || item < 0) continue
    for (let j = i + 1; j < lines.length && lines[j].startsWith("|"); j++) {
      if (/^\|\s*-+/.test(lines[j])) continue
      const cells = cellsOf(lines[j])
      if (cells[slot] === "组成" && cells[item] && cells[item] !== "无") names.push(cells[item])
    }
    return names
  }
  return names
}

function prototypeText(trackDir) {
  const root = join(trackDir, "prototype")
  return walk(root, []).filter((path) => /\.(html|md)$/.test(path)).map((path) => readFileSync(path, "utf8")).join("\n")
}

export function checkIntegrate(projectDir) {
  const errors = []
  const program = loadProgram(projectDir)
  if (!program) errors.push("没有 openspec/program.yaml")
  else if (program.modules.length < 2) errors.push("程序清单少于两个模块")
  else {
    for (const term of program.glossary) {
      for (const module of program.modules) {
        const file = join(projectDir, "openspec", module.track, "requirements", "discovery.md")
        const text = existsSync(file) ? readFileSync(file, "utf8") : ""
        if (!text) errors.push(module.code + " 没有发现稿")
        else if (!bounded(text, term)) errors.push(module.code + " 的发现稿没有共用名「" + term + "」")
      }
    }
    for (const flow of program.flows) {
      for (const code of [flow.from, flow.to]) {
        const module = program.modules.find((item) => item.code === code)
        if (!module) {
          errors.push("交接 " + flow.from + "→" + flow.to + " 找不到模块 " + code)
          continue
        }
        const file = join(projectDir, "openspec", module.track, "requirements", "raw-requirement.md")
        const text = existsSync(file) ? readFileSync(file, "utf8") : ""
        if (!text.includes(flow.sentence)) errors.push(module.code + " 的原话没有交接句")
      }
    }
    for (const module of program.modules) {
      const base = join(projectDir, "openspec", module.track)
      const discovery = existsSync(join(base, "requirements", "discovery.md")) ? readFileSync(join(base, "requirements", "discovery.md"), "utf8") : ""
      const actions = actionNames(discovery)
      if (!actions.length) errors.push(module.code + " 没有状态动作")
      const pages = prototypeText(base)
      for (const action of actions) {
        if (!pages.includes(action)) errors.push(module.code + " 的原型没有按钮「" + action + "」")
      }
      for (const child of compositionNames(discovery)) {
        if (!pages.includes(child)) errors.push(module.code + " 的原型没有组成「" + child + "」")
      }
    }
  }
  return errors
}

function readField(text, key) {
  const match = text.match(new RegExp("^" + key + ":\\s*(.*)$", "m"))
  return match ? match[1].trim() : ""
}

export function hold(projectDir) {
  const pointerPath = join(projectDir, "openspec", "current-track.yaml")
  const pointer = existsSync(pointerPath) ? readFileSync(pointerPath, "utf8") : ""
  const active = readField(pointer, "active_track")
  const phasePath = join(projectDir, "openspec", active, "state", "resume.md")
  const resume = existsSync(phasePath) ? readFileSync(phasePath, "utf8") : ""
  const nextAction = readField(resume, "next_action") || readField(resume.replace(/^- /gm, ""), "next_action")
  const program = loadProgram(projectDir)
  const decision = decide(program, active, nextAction)
  if (!holding(decision)) return decision
  const mine = program.modules.find((item) => item.code === decision.mark)
  if (mine) mine.status = "tested"
  writeFileSync(join(projectDir, "openspec", "program.yaml"), serializeProgram(program))
  const updated = pointer.match(/^active_track:.*$/m)
    ? pointer.replace(/^active_track:.*$/m, "active_track: " + decision.nextTrack)
    : pointer + "\nactive_track: " + decision.nextTrack + "\n"
  writeFileSync(pointerPath, updated)
  return decision
}

function arg(name) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : ""
}

if (process.argv[1] && process.argv[1].endsWith("program.mjs")) {
  const root = arg("--root") || process.cwd()
  const command = process.argv[2]
  if (command === "decide") {
    const pointer = readFileSync(join(root, "openspec", "current-track.yaml"), "utf8")
    const active = readField(pointer, "active_track")
    const resumePath = join(root, "openspec", active, "state", "resume.md")
    const resume = existsSync(resumePath) ? readFileSync(resumePath, "utf8") : ""
    const nextAction = readField(resume, "next_action")
    console.log(JSON.stringify(decide(loadProgram(root), active, nextAction)))
  } else if (command === "hold") {
    console.log(JSON.stringify(hold(root)))
  } else if (command === "check") {
    const errors = checkIntegrate(root)
    if (errors.length) {
      for (const error of errors) console.error(error)
      process.exit(1)
    }
    if (process.argv.includes("--write")) {
      const program = loadProgram(root)
      const out = join(root, "openspec", program.integrate_track, "state", "gates")
      mkdirSync(out, { recursive: true })
      writeFileSync(join(out, "stamp.yaml"), ["phase: integrate", "task: none", "result: PASS", "checked_at: " + new Date().toISOString().slice(0, 10), ""].join("\n"))
    }
    console.log("PASS")
  } else {
    console.error("usage: program.mjs decide|hold|check --root <project>")
    process.exit(2)
  }
}
