#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const skip = new Set(["factory", "openspec", "node_modules", ".git", ".cursor", ".claude", ".agents", ".kimi-code", ".zcode", "plugins", "scripts", "docs", "target", "dist", "build"])

function readText(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : ""
}

function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text.endsWith("\n") ? text : text + "\n")
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(item.name) || item.name.startsWith(".")) continue
    const path = join(dir, item.name)
    if (item.isDirectory()) walkFiles(path, out)
    else out.push(path)
  }
  return out
}

function table(header, rows) {
  const body = rows.length ? rows : [header.map(() => "无")]
  return ["| " + header.join(" | ") + " |", "| " + header.map(() => "---").join(" | ") + " |", ...body.map((row) => "| " + row.join(" | ") + " |")].join("\n")
}

function rel(root, path) {
  return path.slice(root.length + 1).replaceAll("\\", "/")
}

function detectRuntime(files, root) {
  const rows = []
  for (const file of files) {
    const name = basename(file)
    const text = readText(file)
    if (name === "pom.xml") rows.push(["后端", "Java", /spring-boot/.test(text) ? "Spring Boot" : "Maven", rel(root, file)])
    if (name === "package.json") {
      const vue = /"vue"\s*:/.test(text)
      const react = /"react"\s*:/.test(text)
      rows.push(["前端", "JavaScript", vue ? "Vue" : react ? "React" : "Node", rel(root, file)])
    }
    if (name === "go.mod") rows.push(["后端", "Go", "Go module", rel(root, file)])
    if (name === "requirements.txt" || name === "pyproject.toml") rows.push(["后端", "Python", "Python", rel(root, file)])
    if (name === "pubspec.yaml") rows.push(["App", "Dart", "Flutter", rel(root, file)])
  }
  return rows.slice(0, 20)
}

function detectCommands(files, root) {
  const rows = []
  for (const file of files) {
    const name = basename(file)
    const dir = rel(root, dirname(file)) || "."
    if (name === "pom.xml") {
      rows.push(["构建", "mvn -q test", dir])
      rows.push(["测试", "mvn test", dir])
    }
    if (name === "package.json") {
      const text = readText(file)
      if (/"dev"\s*:/.test(text)) rows.push(["启动", "npm run dev", dir])
      if (/"test"\s*:/.test(text)) rows.push(["测试", "npm test", dir])
      if (/"build"\s*:/.test(text)) rows.push(["构建", "npm run build", dir])
    }
    if (name === "go.mod") rows.push(["测试", "go test ./...", dir])
  }
  return rows.slice(0, 20)
}

function detectModules(files, root) {
  const rows = []
  for (const file of files) {
    if (!file.endsWith(".java")) continue
    const pkg = (readText(file).match(/^package\s+([\w.]+)\s*;/m) || [])[1]
    if (!pkg) continue
    const parts = pkg.split(".")
    const module = parts[parts.length - 1] === "controller" || parts.includes("controller") ? parts[parts.length - 2] || parts[parts.length - 1] : parts[parts.length - 1]
    rows.push([module, rel(root, dirname(file)), pkg])
    if (rows.length >= 30) break
  }
  return rows
}

function detectCapabilities(files, root) {
  const rows = []
  for (const file of files) {
    const name = basename(file)
    if (/Controller\.(java|kt|js|ts)$/.test(name) || /controller\.(js|ts)$/.test(name)) rows.push([name.replace(/\.(java|kt|js|ts)$/, ""), rel(root, file)])
    if (/views|pages/.test(file.replaceAll("\\", "/")) && /\.(vue|tsx|jsx)$/.test(name)) rows.push([name.replace(/\.(vue|tsx|jsx)$/, ""), rel(root, file)])
    if (rows.length >= 40) break
  }
  return rows
}

function detectEntities(files, root) {
  const rows = []
  for (const file of files) {
    const name = basename(file)
    if (/\.sql$/.test(name)) {
      for (const match of readText(file).matchAll(/create\s+table\s+[`"]?(\w+)/gi)) {
        rows.push([match[1], rel(root, file)])
        if (rows.length >= 40) return rows
      }
    }
    if (/Entity\.(java|kt)$/.test(name) || /models?\.(py|ts|js)$/.test(name)) rows.push([name.replace(/\.(java|kt|py|ts|js)$/, ""), rel(root, file)])
    if (rows.length >= 40) break
  }
  return rows
}

function findOpenapi(files) {
  return files.find((file) => /openapi\.(ya?ml|json)$/i.test(file) || /swagger\.(ya?ml|json)$/i.test(file)) || ""
}

export function extractExisting(projectRoot, trackName) {
  const root = resolve(projectRoot)
  const track = join(root, "openspec", trackName)
  const project = readText(join(track, "state", "project.md"))
  if (!/判定:\s*其他栈/.test(project)) {
    throw new Error("extract only runs for 其他栈")
  }
  const files = walkFiles(root)
  const dirs = readdirSync(root, { withFileTypes: true }).filter((item) => item.isDirectory() && !skip.has(item.name) && !item.name.startsWith(".")).map((item) => [item.name, "项目目录"])
  if (!dirs.length && files.length) dirs.push([".", "项目根"])
  if (!dirs.length) throw new Error("existing structure missing")
  const out = join(track, "existing")
  const runtime = detectRuntime(files, root)
  const commands = detectCommands(files, root)
  if (!commands.length) throw new Error("existing commands missing")
  const modules = detectModules(files, root)
  const capabilities = detectCapabilities(files, root)
  const entities = detectEntities(files, root)
  const openapiFile = findOpenapi(files)
  const readme = ["README.md", "readme.md"].map((name) => readText(join(root, name))).find(Boolean) || ""

  writeText(join(out, "stack.md"), [
    "# 技术栈",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 来源 | 始终 | 只写目标项目里实际看到的运行时、框架、启动和测试命令 |",
    "| 禁止 | 始终 | 不改写成工作流的 `weis-*`、`{app}-ui` 或 `VITE_APP_*`，除非项目里本来就是这些 |",
    "",
    "## 运行时",
    "",
    table(["端", "语言", "框架", "依据"], runtime),
    "",
    "## 命令",
    "",
    table(["用途", "命令", "目录"], commands),
    "",
  ].join("\n"))

  writeText(join(out, "structure.md"), [
    "# 目录与模块",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 来源 | 始终 | 只写目标项目实际目录、模块和包名 |",
    "| 禁止 | 始终 | 不改写成 `{basePackage}.modules.{模块}`，除非项目里本来就是这种包名 |",
    "",
    "## 目录",
    "",
    table(["路径", "用途"], dirs),
    "",
    "## 模块",
    "",
    table(["模块", "目录", "包名"], modules),
    "",
  ].join("\n"))

  writeText(join(out, "capabilities.md"), [
    "# 现有能力",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 来源 | 始终 | 只写从目录、控制器、页面和已有接口看出的能力名 |",
    "| 用途 | 始终 | 只作对照。不覆盖本次原话，不把本次需求收成这些名称 |",
    "",
    "## 能力",
    "",
    table(["名称", "出处"], capabilities),
    "",
  ].join("\n"))

  writeText(join(out, "spec.md"), [
    "# 已有业务规格",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 来源 | 始终 | 只写项目里已有的说明、能力和接口摘要 |",
    "| 用途 | 始终 | 只作已有事实。本次需求规格仍由发现阶段按原话写 |",
    "",
    "## 摘要",
    "",
    readme.trim().split(/\r?\n/).slice(0, 40).join("\n") || "无",
    "",
    "## 能力",
    "",
    table(["名称", "出处"], capabilities),
    "",
  ].join("\n"))

  writeText(join(out, "data-model.md"), [
    "# 已有数据模型",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 来源 | 始终 | 只写已有表、实体和字段 |",
    "| 用途 | 始终 | 设计本次模型时先对照。能复用的不另起一套 |",
    "",
    "## 实体",
    "",
    table(["名称", "出处"], entities),
    "",
  ].join("\n"))

  if (openapiFile) writeText(join(out, "openapi.yaml"), readText(openapiFile))
  else {
    writeText(join(out, "openapi.yaml"), [
      "openapi: 3.0.3",
      "info:",
      "  title: existing",
      "  version: \"1.0\"",
      "paths: {}",
      "",
    ].join("\n"))
  }
  return out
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
  try {
    extractExisting(root, track)
    console.log("extracted " + track)
  } catch (error) {
    console.log("FAIL " + (error && error.message ? error.message : error))
    process.exit(1)
  }
}
