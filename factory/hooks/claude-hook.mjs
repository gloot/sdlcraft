import { readFileSync } from "node:fs"
import { decide, projectDirFrom, snapshotText, loadState } from "./guard.mjs"

const event = process.argv[2] || "UserPromptSubmit"
let input = {}
try {
  const raw = readFileSync(0, "utf8")
  if (raw.trim()) input = JSON.parse(raw)
} catch {
  input = {}
}

const map = {
  SessionStart: "sessionStart",
  UserPromptSubmit: "beforeSubmitPrompt",
  PreCompact: "preCompact",
  Stop: "stop",
  PreToolUse: "preToolUse",
}

try {
  const projectDir = projectDirFrom(input)
  const cursorEvent = map[event] || event
  if (cursorEvent === "snapshot") {
    process.stdout.write(snapshotText(loadState(projectDir)) + "\n")
    process.exit(0)
  }
  const decision = decide(cursorEvent, input, projectDir)
  const context = decision.additional_context || decision.followup_message || ""
  if (decision.permission === "deny") {
    process.stdout.write(JSON.stringify({ decision: "block", reason: decision.agent_message || decision.user_message || "blocked" }))
    process.exit(0)
  }
  if (!context) {
    process.stdout.write("{}")
    process.exit(0)
  }
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: event,
      additionalContext: context,
    },
  }))
} catch {
  process.stdout.write("{}")
}
