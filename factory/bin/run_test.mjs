#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs"
import { spawn } from "node:child_process"
import { join, resolve } from "node:path"

function option(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

const split = process.argv.indexOf("--")
const command = split >= 0 ? process.argv.slice(split + 1) : []
if (!command.length) {
  console.log("missing: command")
  process.exit(1)
}
const root = resolve(option("--root", process.cwd()))
const cwd = resolve(option("--cwd", root))
const file = join(root, ".env")
if (!existsSync(file)) {
  console.log("missing: .env")
  process.exit(1)
}
const env = { ...process.env }
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue
  const index = trimmed.indexOf("=")
  const key = trimmed.slice(0, index).trim()
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
  env[key] = trimmed.slice(index + 1)
}
const quote = (part) => /[\s*"]/.test(part) ? `"${part.replace(/"/g, '\\"')}"` : part
const child = spawn(command.map(quote).join(" "), { cwd, env, stdio: "inherit", shell: true })
child.on("exit", (code) => process.exit(code == null ? 1 : code))
