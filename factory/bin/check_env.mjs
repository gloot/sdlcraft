#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

function keys(text) {
  return text.split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split("=")[0].trim())
    .filter((key) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(key))
}

const root = resolve(arg("--root", process.cwd()))
const examplePath = join(root, ".env.example")
const envPath = join(root, ".env")
if (!existsSync(examplePath)) {
  console.log("missing: .env.example")
  process.exit(1)
}
const expected = keys(readFileSync(examplePath, "utf8"))
if (!expected.length) {
  console.log("missing: .env.example keys")
  process.exit(1)
}
if (!existsSync(envPath)) {
  console.log("missing: .env")
  for (const key of expected) console.log("missing: " + key)
  process.exit(1)
}
const present = new Set(keys(readFileSync(envPath, "utf8")))
const missing = expected.filter((key) => !present.has(key))
if (missing.length) {
  for (const key of missing) console.log("missing: " + key)
  process.exit(1)
}
console.log("env keys ready")
