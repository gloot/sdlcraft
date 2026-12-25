#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const gatesPath = join(root, "factory", "gates.md")
const kept = new Set(["prior-tasks-passed: true", "all-tasks-passed: true", "detail-links: true"])

function loadPhases(text) {
  const phases = {}
  let current = null
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith("## ")) {
      current = line.slice(3).trim()
      phases[current] = { files: [], needles: [], flags: [] }
      continue
    }
    if (!current || !line || line.startsWith("#")) continue
    const bucket = phases[current]
    if (line.startsWith("file: ")) bucket.files.push(line.slice(6))
    else if (line.startsWith("needle: ")) {
      const [rel, needle] = line.slice(8).split(" :: ")
      bucket.needles.push([rel, needle])
    } else bucket.flags.push(line)
  }
  return phases
}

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

function markdownRows(text) {
  const rows = []
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("|")) continue
    const cells = trimmed.split("|").slice(1, -1).map((cell) => cell.trim())
    if (!cells.length || cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
    rows.push(cells)
  }
  return rows
}

function dataRows(text, heading) {
  const rows = markdownRows(section(text, heading)).filter((cells) => cells.some(Boolean))
  return rows.slice(1)
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name)
    if (name.isDirectory()) walkFiles(path, out)
    else out.push(path)
  }
  return out
}

<<<<<<< HEAD
function projectKind(track) {
  const path = join(track, "state", "project.md")
  if (!existsSync(path)) return ""
  return ((readFileSync(path, "utf8").match(/判定:\s*(\S+)/) || [])[1] || "").trim()
}

function otherStackFiles(track, errors) {
  for (const rel of ["existing/stack.md", "existing/structure.md", "existing/capabilities.md", "existing/spec.md", "existing/data-model.md", "existing/openapi.yaml"]) {
    const path = join(track, rel)
    if (!existsSync(path) || !readFileSync(path, "utf8").trim()) errors.push("missing or empty: " + rel)
  }
}

=======
>>>>>>> origin/main
function implPackages(track, errors) {
  const project = dirname(dirname(track))
  const modulesFile = join(track, "design", "modules.md")
  if (!existsSync(modulesFile) || !existsSync(project)) return
  const codes = dataRows(readFileSync(modulesFile, "utf8"), "## 模块名").map((row) => row[0]).filter(Boolean)
  if (!codes.length) return
  const seen = new Set()
  const checkRoot = (root, segment) => {
    if (!existsSync(root)) return
    let mods = []
    try { mods = readdirSync(root) } catch { return }
    for (const mod of mods) {
      const code = codes.find((item) => mod === item || mod.endsWith("-" + item))
      const key = segment + ":" + code
      if (!code || seen.has(key)) continue
      const javaRoot = join(root, mod, "src", "main", "java")
      if (!existsSync(javaRoot)) continue
      for (const file of walkFiles(javaRoot)) {
        if (!file.endsWith(".java")) continue
        const pkg = (readFileSync(file, "utf8").match(/^package\s+([\w.]+)\s*;/m) || [])[1] || ""
        const ok = pkg.endsWith("." + segment + "." + code) || pkg.includes("." + segment + "." + code + ".")
        if (!ok) {
          seen.add(key)
          errors.push(segment + " package must be {basePackage}." + segment + "." + code + ", found " + (pkg || file))
          break
        }
      }
    }
  }
  let businesses = []
  try { businesses = readdirSync(project) } catch { return }
  for (const name of businesses) {
    if (!name.endsWith("-business")) continue
    const app = name.slice(0, -"-business".length)
    checkRoot(join(project, name, app + "-modules"), "modules")
    checkRoot(join(project, name, app + "-api"), "api")
  }
}

function check(track, spec, task) {
  const errors = []
  const expand = (value) => value.replaceAll("{task}", task)
  const texts = new Map()
  const read = (rel) => {
    rel = expand(rel)
    if (!texts.has(rel)) {
      const path = join(track, rel)
      texts.set(rel, existsSync(path) ? readFileSync(path, "utf8") : "")
    }
    return texts.get(rel)
  }
<<<<<<< HEAD
  const kind = projectKind(track)
  if (!kind) errors.push("missing or empty: state/project.md")
  else if (!["新项目", "工作流栈", "其他栈"].includes(kind)) errors.push("state/project.md 判定 invalid")
  if (kind === "其他栈") otherStackFiles(track, errors)
  const skipNeedles = kind === "其他栈" ? new Set(["BaseEntity", ".env", "check_env.mjs"]) : new Set()
=======
>>>>>>> origin/main
  for (const rel of spec.files) {
    if (!read(rel).trim()) errors.push("missing or empty: " + expand(rel))
  }
  for (const [rel, needle] of spec.needles) {
<<<<<<< HEAD
    if (skipNeedles.has(needle)) continue
    if (!read(rel).includes(needle)) errors.push(expand(rel) + " missing marker: " + needle)
  }
  const flags = spec.flags.filter((flag) => kept.has(flag))
  if (flags.includes("prior-tasks-passed: true") && kind !== "其他栈") implPackages(track, errors)
=======
    if (!read(rel).includes(needle)) errors.push(expand(rel) + " missing marker: " + needle)
  }
  const flags = spec.flags.filter((flag) => kept.has(flag))
  if (flags.includes("prior-tasks-passed: true")) implPackages(track, errors)
>>>>>>> origin/main
  if (flags.includes("detail-links: true") && read("tasks/task-plan.md")) {
    for (const name of [...new Set(read("tasks/task-plan.md").match(/task_detail_T\d+\.md/g) || [])]) {
      if (!existsSync(join(track, "tasks", name))) errors.push("missing detail: tasks/" + name)
    }
  }
  if (flags.includes("all-tasks-passed: true")) {
    for (const status of read("tasks/task-plan.md").match(/\|\s*(pending|in_progress|blocked)\s*\|/g) || []) {
      errors.push("task still open: " + status)
    }
  }
  if (flags.includes("prior-tasks-passed: true")) {
    const current = Number(String(task).replace(/^T/, ""))
    const rows = read("tasks/task-plan.md").matchAll(/^\|\s*(T\d+)\s*\|[^|\n]*\|\s*(pending|in_progress|passed|blocked)\s*\|/gm)
    for (const [, id, status] of rows) {
      if (Number(id.slice(1)) < current && status !== "passed") {
        errors.push("earlier task " + id + " is " + status + "; refuse later task " + task)
      }
    }
  }
  return errors
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (isDirect) {
  const phase = arg("--phase")
  const task = arg("--task")
  const base = resolve(arg("--root", root))
  const phases = loadPhases(readFileSync(gatesPath, "utf8"))
  if (!phases[phase]) {
    console.log("FAIL unknown phase")
    process.exit(1)
  }
  if (phase === "task" && !/^T\d+$/.test(task)) {
    console.log("FAIL task gate needs --task T1")
    process.exit(1)
  }
  const trackName = arg("--track") || pointer(base)
  if (!trackName) {
    console.log("FAIL no active_track")
    process.exit(1)
  }
  const track = join(base, "openspec", trackName)
  if (!existsSync(track)) {
    console.log("FAIL missing track dir")
    process.exit(1)
  }
  const errors = check(track, phases[phase], task)
  const out = join(track, "state", "gates")
  mkdirSync(out, { recursive: true })
  const result = errors.length ? "FAIL" : "PASS"
  const lines = [`phase: ${phase}`, `task: ${task || "none"}`, `result: ${result}`, `checked_at: ${new Date().toISOString().slice(0, 10)}`, "errors:", ...(errors.length ? errors.map((item) => "  - " + item) : ["  []"])]
  writeFileSync(join(out, task ? `${phase}-${task}.yaml` : `${phase}.yaml`), lines.join("\n") + "\n")
  writeFileSync(join(out, "stamp.yaml"), [`phase: ${phase}`, `task: ${task || "none"}`, `result: ${result}`, `checked_at: ${new Date().toISOString().slice(0, 10)}`, ""].join("\n"))
  if (errors.length) {
    console.log("FAIL " + phase)
    for (const item of errors) console.log("- " + item)
    process.exit(1)
  }
  console.log(("PASS " + phase + " " + task).trim())
}
