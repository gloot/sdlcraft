import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))

export const name = "ai-factory"
export const inject = ["commands", "skills", "systemPrompt"]

const roles = [
  ["product-manager", "requirement-discovery"],
  ["architect", "solution-design"],
  ["frontend-designer", "prototype"],
  ["fullstack-developer", "implementation"],
  ["tester", "testing"],
  ["code-reviewer", "code-review"],
]

export function apply(ctx) {
  const factory = findFactory(here)
  const root = dirname(factory)
  const notice = hostNotice(root, factory)
  ctx.effect(() => ctx.systemPrompt.section({
    name: "ai-factory",
    order: 150,
    text: notice,
  }))
  for (const item of commandList()) {
    ctx.effect(() => ctx.commands.register({
      name: item.name,
      description: item.description,
      input: item.hint ? { hint: item.hint } : undefined,
      handler: async ({ agent, rawInput }) => submit(agent, promptFor(factory, notice, item, rawInput)),
    }))
  }
  for (const skill of skillList(factory)) {
    ctx.effect(() => ctx.skills.register({
      name: skill.name,
      description: skill.description,
      source: "bundled",
      content: notice + "\n\n" + skill.body,
      resourceBase: { kind: "directory", path: skill.dir },
    }))
  }
}

function hostNotice(root, factory) {
  const lines = roles.map(([role, skill]) => role + " 用技能 " + skill)
  return [
    "AI工厂已接入本会话。工厂根是 " + root + "。文中 factory/ 指 " + factory + "。产物只写当前项目的 openspec/ 和业务代码。",
    "本宿主没有 Cursor 子会话。需要派出角色时，在本会话加载对应技能：" + lines.join("；") + "。task-plan、integrate、release 由本会话读对应技能。",
    "不读 deliverables 下的 html，不读压缩脚本和组件库。",
  ].join("\n")
}

function promptFor(factory, notice, item, rawInput) {
  const body = readFileSync(join(factory, "commands", item.file), "utf8").replaceAll("$ARGUMENTS", rawInput ?? "")
  let snap = ""
  try {
    snap = execFileSync(process.execPath, [join(factory, "hooks", "cursor-hook.mjs"), "snapshot"], { encoding: "utf8" })
  } catch {
    snap = ""
  }
  return [notice, snap.trim(), body].filter(Boolean).join("\n\n")
}

async function submit(agent, prompt) {
  if (agent && typeof agent.followup === "function") {
    agent.followup({
      content: [{ type: "text", text: prompt }],
      source: { kind: "user" },
    })
    return { kind: "success", text: "已交给当前会话" }
  }
  if (agent && typeof agent.submit === "function") {
    await agent.submit(prompt)
    return { kind: "success", text: "已交给当前会话" }
  }
  return { kind: "success", text: prompt }
}

function findFactory(start) {
  let dir = start
  for (let i = 0; i < 6; i += 1) {
    try {
      readFileSync(join(dir, "factory", "commands", "factory-start.md"), "utf8")
      return join(dir, "factory")
    } catch {
      dir = join(dir, "..")
    }
  }
  throw new Error("factory commands not found")
}

function commandList() {
  return [
    { name: "factory-start", description: "用一句话需求新开一条工厂轨道", hint: "[requirement]", file: "factory-start.md" },
    { name: "factory-resume", description: "从 resume.md 续跑当前轨道", hint: "", file: "factory-resume.md" },
    { name: "factory-status", description: "查看当前轨道", hint: "", file: "factory-status.md" },
    { name: "factory-gate", description: "运行当前阶段门禁", hint: "[phase] [task]", file: "factory-gate.md" },
    { name: "factory-next", description: "门禁通过后前进一步", hint: "", file: "factory-next.md" },
    { name: "factory-reload", description: "从磁盘重新装入当前轨道", hint: "", file: "factory-reload.md" },
    { name: "factory-phase", description: "执行一张阶段卡", hint: "[phase]", file: "factory-phase.md" },
  ]
}

function skillList(factory) {
  const root = join(factory, "skills")
  if (!existsSync(root)) return []
  const skills = []
  for (const name of readdirSync(root)) {
    const dir = join(root, name)
    const file = join(dir, "SKILL.md")
    if (!existsSync(file)) continue
    const parsed = splitFrontmatter(readFileSync(file, "utf8"))
    const skillName = /^[a-z][a-z0-9-]*$/.test(parsed.name || "") ? parsed.name : name
    if (!/^[a-z][a-z0-9-]*$/.test(skillName) || !parsed.description) continue
    skills.push({ name: skillName, description: parsed.description, body: parsed.body, dir })
  }
  return skills
}

function splitFrontmatter(raw) {
  const match = String(raw || "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!match) return { name: "", description: "", body: String(raw || "").trim() }
  const name = (match[1].match(/^name:\s*(.+)$/m) || [])[1] || ""
  const description = (match[1].match(/^description:\s*(.+)$/m) || [])[1] || ""
  return { name: name.trim(), description: description.trim(), body: match[2].trim() }
}
