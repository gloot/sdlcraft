import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { decide as programDecide, holding, loadProgram } from "../bin/program.mjs"

const messages = Object.fromEntries(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "messages.txt"), "utf8").split(/\r?\n/).filter(Boolean).map((line) => {
  const index = line.indexOf(": ")
  return [line.slice(0, index), line.slice(index + 2)]
}))

export function readText(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : ""
}

export function field(text, key) {
  const match = text.match(new RegExp("^" + key + ":\\s*(.*)$", "m"))
  if (!match) return ""
  return match[1].trim().replace(/^['"]|['"]$/g, "")
}

const PHASES = ["discovery", "design", "prototype", "task-plan", "implement", "test", "integrate", "code-review", "release", "completed"]

export function taskRows(text) {
  const rows = []
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\|\s*(T\d+)\s*\|.*\|\s*(pending|in_progress|passed|blocked)\s*\|/i)
    if (match) rows.push({ id: match[1], status: match[2].toLowerCase() })
  }
  return rows
}

export function earlierOpen(rows, id) {
  const current = Number(id.slice(1))
  return rows.some((row) => Number(row.id.slice(1)) < current && row.status !== "passed")
}

export function loadState(projectDir) {
  const pointer = readText(join(projectDir, "openspec", "current-track.yaml"))
  const track = field(pointer, "active_track")
  const status = field(pointer, "status")
  const idle = !track || track === "null" || status !== "active"
  const base = idle ? "" : join(projectDir, "openspec", track)
  const phaseFile = base ? readText(join(base, "state", "current-phase.yaml")) : ""
  const resume = base ? readText(join(base, "state", "resume.md")) : ""
  const stamp = base ? readText(join(base, "state", "gates", "stamp.yaml")) : ""
  const review = base ? readText(join(base, "tasks", "code-review.md")) : ""
  const plan = base ? readText(join(base, "tasks", "task-plan.md")) : ""
  return {
    active: !idle,
    projectDir,
    track,
    phase: field(phaseFile, "current_phase"),
    phaseStatus: field(phaseFile, "phase_status"),
    task: field(phaseFile, "current_task"),
    taskStatus: field(phaseFile, "task_status"),
    blockReason: field(phaseFile, "block_reason") || resumeField(resume, "block_reason"),
    nextAction: resumeField(resume, "next_action"),
    stamp: field(stamp, "result") || "NONE",
    stampPhase: field(stamp, "phase"),
    reviewPass: review.includes("result: PASS"),
    rows: taskRows(plan),
    decision: programDecide(loadProgram(projectDir), idle ? "" : track, resumeField(resume, "next_action")),
  }
}

function resumeField(text, key) {
  return field(text, key) || field(text.replace(/^- /gm, ""), key)
}

export function snapshotText(state) {
  if (!state.active) return messages.idle
  const held = state.decision && holding(state.decision)
  const phaseCard = state.phase === "test" ? "test" : state.phase || "discovery"
  const next = held ? "node factory/bin/program.mjs hold --root " + state.projectDir : (state.nextAction || "none")
  const lines = ["FACTORY_SNAPSHOT", "track=" + state.track, "phase=" + (state.phase || "none"), "task=" + (state.task || "none"), "stamp=" + state.stamp, "next=" + next, "LOAD: factory/phases/" + phaseCard + ".md", messages.must]
  if (held) lines.push("PROGRAM_HOLD mode=" + state.decision.mode + " track=" + state.decision.nextTrack, messages.programHold)
  return lines.join("\n")
}

export function drillOpen(state) {
  if (!state || !state.active || state.phase !== "discovery" || !state.track) return false
  if (waitingOnUser(state)) return false
  if (/^blocked$/i.test(state.phaseStatus || "")) return false
  if (state.stamp === "PASS" && state.stampPhase === "discovery") return false
  if (!/discovery/.test(state.nextAction || "")) return false
  const text = readText(join(state.projectDir, "openspec", state.track, "requirements", "discovery.md"))
  if (/^drill_status:\s*done\s*$/m.test(text)) return false
  return /^drill_status:\s*open\s*$/m.test(text)
}

export function waitingOnUser(state) {
  const text = state.nextAction + "\n" + state.blockReason
  return /等待用户|请用户|BLOCKED_ON_EXTERNAL|BLOCKED_ON_GIT|轨道已关闭/.test(text)
}

export function isReleaseGit(command) {
  return /(^|[;&|]\s*)git\s+commit\b|\bgit\s+push\b|\bgh\s+pr\s+(create|merge)\b|\/api\/v1\/repos\/\S+\/pulls\b/i.test(command || "")
}

export function stampAllowsLeave(state) {
  if (state.stamp !== "PASS") return false
  if (state.stampPhase === state.phase) return true
  return state.phase === "implement" && state.stampPhase === "task"
}

function toolBlob(input) {
  return JSON.stringify(input.tool_input || input.toolInput || input)
}

export function denyTaskSkip(state, input) {
  if (!state.active) return ""
  const blob = toolBlob(input)
  const path = String((input.tool_input || input.toolInput || {}).path || (input.tool_input || {}).file_path || "")
  if (!/task-plan\.md|current-task\.md|current-phase\.yaml/.test(path + blob)) return ""
  if (/in_progress/.test(blob)) {
    for (const id of blob.match(/T\d+/g) || []) {
      if (earlierOpen(state.rows, id)) return messages.denyTask
    }
  }
  const nextPhase = field(blob, "current_phase") || ((blob.match(/current_phase:\s*['"]?([A-Za-z-]+)/) || [])[1] || "")
  if (state.decision && holding(state.decision) && /^(code-review|release)$/.test(nextPhase)) return messages.denyProgram
  if (nextPhase && state.phase && PHASES.indexOf(nextPhase) > PHASES.indexOf(state.phase) && !stampAllowsLeave(state)) {
    return messages.denyPhase
  }
  return ""
}

export function decide(event, input, projectDir) {
  const state = loadState(projectDir)
  const snap = snapshotText(state)
  if (event === "snapshot" || event === "sessionStart" || event === "preCompact") return { additional_context: snap }
  if (event === "beforeSubmitPrompt") return { continue: true, additional_context: snap }
  if (event === "stop") {
    if (state.active && state.decision && holding(state.decision)) return { followup_message: snap + "\n" + messages.programHold }
    if (state.active && state.nextAction && !waitingOnUser(state)) {
      const extra = drillOpen(state) ? "\n" + messages.drill : ""
      return { followup_message: snap + "\n" + messages.follow + extra }
    }
    return {}
  }
  if (event === "beforeShellExecution") {
    if (state.active && isReleaseGit(input.command || "") && !state.reviewPass) {
      return { permission: "deny", agent_message: messages.denyReview }
    }
    return { permission: "allow" }
  }
  if (event === "preToolUse") {
    const reason = denyTaskSkip(state, input)
    if (reason) return { permission: "deny", agent_message: reason }
    return { permission: "allow" }
  }
  if (event === "subagentStart") {
    const blob = JSON.stringify(input)
    if (state.active && state.phase !== "implement" && /phases\/implement|task_detail_/.test(blob)) {
      return { permission: "deny", user_message: messages.denyAgent }
    }
    return { permission: "allow" }
  }
  if (event === "subagentStop") {
    const blob = JSON.stringify(input)
    if (state.active && state.phase === "implement" && !/phases\/test/.test(blob)) {
      return { followup_message: snap + "\n" + messages.testNext }
    }
    return {}
  }
  return { additional_context: snap }
}

export function projectDirFrom(input) {
  const candidates = [input.cwd, input.workspace_root, ...(input.workspace_roots || []), process.cwd()]
  for (const candidate of candidates) {
    if (candidate && existsSync(join(candidate, "openspec", "current-track.yaml"))) return candidate
  }
  return candidates.find(Boolean) || process.cwd()
}
