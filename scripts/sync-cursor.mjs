import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { homedir } from "node:os"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
const factory = join(repo, "factory")
const home = homedir()
const root = repo.replaceAll("\\", "/")
const hot = readFileSync(join(factory, "HOT.md"), "utf8").trim()

function write(path, text) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text.replace(/\s+$/u, "") + "\n", "utf8")
}

for (const name of readdirSync(join(factory, "commands")).filter((item) => item.endsWith(".md"))) {
  const text = readFileSync(join(factory, "commands", name), "utf8")
  write(join(repo, ".cursor", "commands", name), text)
  const homeCmd = join(home, ".cursor", "commands", name)
  let existing = ""
  try { existing = readFileSync(homeCmd, "utf8") } catch { existing = "" }
  if (!existing.includes("工厂根目录")) write(homeCmd, text)
}

const notice = [
  `工厂根目录：\`${root}\``,
  "",
  `当前项目没有 \`factory/PROTOCOL.md\` 时，将文中 \`factory/\` 解析为 \`${root}/factory/\`。产物只写在当前项目的 \`openspec/\` 和业务代码里，不要写进工厂仓库。`,
  "",
].join("\n")
for (const name of readdirSync(join(factory, "agents")).filter((item) => item.endsWith(".md"))) {
  const raw = readFileSync(join(factory, "agents", name), "utf8").replace(/\r\n/g, "\n")
  write(join(repo, ".cursor", "agents", name), raw)
  const mark = raw.indexOf("\n# ")
  const homeAgent = mark >= 0 ? `${raw.slice(0, mark + 1)}${notice}\n${raw.slice(mark + 1)}` : `${notice}\n${raw}`
  write(join(home, ".cursor", "agents", name), homeAgent)
}

const events = ["sessionStart", "beforeSubmitPrompt", "preCompact", "stop", "subagentStart", "subagentStop", "preToolUse", "beforeShellExecution"]
const hooks = { version: 1, hooks: {} }
for (const event of events) {
  const item = { command: `node ${root}/factory/hooks/cursor-hook.mjs ${event}`, timeout: 20 }
  if (event === "stop") item.loop_limit = 3
  if (event === "subagentStop") item.loop_limit = 1
  if (event === "beforeShellExecution") {
    item.failClosed = true
    item.matcher = "git\\s+(commit|push)|gh\\s+pr\\s+(create|merge)"
  }
  hooks.hooks[event] = [item]
}
write(join(home, ".cursor", "hooks.json"), JSON.stringify(hooks, null, 2))
write(join(repo, ".cursor", "hooks.json"), readFileSync(join(factory, "hooks", "cursor-hooks.json"), "utf8"))
write(join(home, ".cursor", "rules", "ai-factory.mdc"), `---\ndescription: AI工厂热规则\nalwaysApply: true\n---\n\n${hot}\n`)

const markerStart = "<!-- ai-factory-global:start -->"
const markerEnd = "<!-- ai-factory-global:end -->"
const wrapped = `${markerStart}\n${hot}\n${markerEnd}`
for (const path of [join(home, ".claude", "CLAUDE.md"), join(home, ".zcode", "AGENTS.md"), join(home, ".codex", "AGENTS.md")]) {
  try {
    const text = readFileSync(path, "utf8")
    const pattern = new RegExp(`${markerStart}[\\s\\S]*?${markerEnd}`)
    write(path, pattern.test(text) ? text.replace(pattern, wrapped) : `${text.trim()}\n\n${wrapped}`)
  } catch {
    // tool not installed
  }
}

console.log("cursor hooks and commands synced")
