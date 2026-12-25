#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const skip = new Set(["factory", "openspec", "node_modules", ".git", ".cursor", ".claude", ".agents", ".kimi-code", ".zcode", "plugins", "scripts", "docs"])

function readText(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : ""
}

function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text.endsWith("\n") ? text : text + "\n")
}

function listDirs(root) {
  try {
    return readdirSync(root, { withFileTypes: true }).filter((item) => item.isDirectory() && !skip.has(item.name) && !item.name.startsWith(".")).map((item) => item.name)
  } catch {
    return []
  }
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.name === "node_modules" || item.name === ".git" || item.name === "target" || item.name === "dist") continue
    const path = join(dir, item.name)
    if (item.isDirectory()) walkFiles(path, out)
    else out.push(path)
  }
  return out
}

function hasCode(root) {
  const names = listDirs(root)
  if (names.some((name) => name.endsWith("-business") || name.endsWith("-ui") || name.endsWith("-mall") || name.endsWith("-app") || name.endsWith("-mp"))) return true
  const markers = ["pom.xml", "package.json", "go.mod", "requirements.txt", "pyproject.toml", "Cargo.toml", "composer.json"]
  if (markers.some((name) => existsSync(join(root, name)))) return true
  return names.some((name) => markers.some((marker) => existsSync(join(root, name, marker))) || existsSync(join(root, name, "src")))
}

function pomHasWeis(dir) {
  return walkFiles(dir).some((file) => file.endsWith("pom.xml") && /weis-(framework|common)/.test(readText(file)))
}

function workflowApp(root) {
  for (const name of listDirs(root)) {
    if (!name.endsWith("-business")) continue
    const app = name.slice(0, -"-business".length)
    const business = join(root, name)
    if (!existsSync(join(business, app + "-api")) || !existsSync(join(business, app + "-modules"))) continue
    const uiPkg = readText(join(root, app + "-ui", "package.json"))
    if (!uiPkg || !/element-plus/.test(uiPkg) || !/"vue"\s*:/.test(uiPkg)) continue
    if (!pomHasWeis(business)) continue
    return app
  }
  return ""
}

export function detectProject(projectRoot) {
  const root = resolve(projectRoot)
  const app = workflowApp(root)
  if (app) return { kind: "工作流栈", app, baseline: "无" }
  if (!hasCode(root)) return { kind: "新项目", app: "无", baseline: "无" }
  return { kind: "其他栈", app: "无", baseline: "existing/stack.md、existing/structure.md、existing/capabilities.md、existing/spec.md、existing/data-model.md、existing/openapi.yaml" }
}

export function writeProject(projectRoot, trackName) {
  const result = detectProject(projectRoot)
  const path = join(resolve(projectRoot), "openspec", trackName, "state", "project.md")
  writeText(path, [
    "# 项目判定",
    "| 事项 | 条件 | 做法 |",
    "| --- | --- | --- |",
    "| 判定 | 始终 | 只写「新项目」「工作流栈」「其他栈」之一 |",
    "| 应用 | 已识别 | 写 `{app}`。没有则写「无」 |",
    "| 基线 | 其他栈 | 写 `existing/` 下六份材料路径 |",
    "| 基线 | 新项目或工作流栈 | 写「无」。不抽 `existing/` |",
    "",
    "- 判定: " + result.kind,
    "- 应用: " + result.app,
    "- 基线: " + result.baseline,
    "",
  ].join("\n"))
  return result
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
  const result = writeProject(root, track)
  console.log(result.kind + (result.app !== "无" ? " " + result.app : ""))
}
