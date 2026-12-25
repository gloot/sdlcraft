import { readFileSync } from "node:fs"
import { decide, loadState, projectDirFrom, snapshotText } from "./guard.mjs"

const event = process.argv[2] || "snapshot"
let input = {}
try {
  const raw = readFileSync(0, "utf8")
  if (raw.trim()) input = JSON.parse(raw)
} catch {
  input = {}
}

try {
  const projectDir = projectDirFrom(input)
  if (event === "snapshot") {
    process.stdout.write(snapshotText(loadState(projectDir)) + "\n")
    process.exit(0)
  }
  process.stdout.write(JSON.stringify(decide(event, input, projectDir)))
} catch (error) {
  if (event === "beforeShellExecution" || event === "preToolUse") {
    process.stdout.write(JSON.stringify({ permission: "deny", agent_message: "factory hook failed" }))
    process.exit(2)
  }
  process.stdout.write("{}")
  console.error(error.message)
}
