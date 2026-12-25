import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { decide, drillOpen, loadState } from "./guard.mjs"

function track(root, options = {}) {
  const phase = options.phase || "discovery"
  const status = options.status || "IN_PROGRESS"
  const next = options.next === undefined ? "/factory-phase discovery" : options.next
  const base = join(root, "openspec", "sample")
  mkdirSync(join(base, "requirements"), { recursive: true })
  mkdirSync(join(base, "state", "gates"), { recursive: true })
  writeFileSync(join(root, "openspec", "current-track.yaml"), "active_track: sample\nstatus: active\n")
  writeFileSync(join(base, "state", "current-phase.yaml"), "current_phase: " + phase + "\nphase_status: " + status + "\nblock_reason:\n")
  writeFileSync(join(base, "state", "resume.md"), "next_action: " + next + "\n")
  writeFileSync(join(base, "requirements", "discovery.md"), options.discovery === undefined ? "drill_status: open\n" : options.discovery)
  if (options.stamp) writeFileSync(join(base, "state", "gates", "stamp.yaml"), options.stamp)
  return root
}

test("drill stays attached to the existing follow and ignores instruction text", () => {
  const root = mkdtempSync(join(tmpdir(), "guard-"))
  try {
    track(root)
    const open = decide("stop", {}, root)
    assert.match(open.followup_message, /执行 next_action/)
    assert.match(open.followup_message, /先收口当前这一枝/)
    assert.equal(drillOpen(loadState(root)), true)

    track(root, {
      discovery: "## 业务树\n下钻：未完\n下钻：完成\n| 做法 | 键是 drill_status，值先写 open |\n",
    })
    const prose = decide("stop", {}, root)
    assert.match(prose.followup_message, /执行 next_action/)
    assert.doesNotMatch(prose.followup_message, /先收口当前这一枝/)
    assert.equal(drillOpen(loadState(root)), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("drill does not block leaving discovery, waiting, a passed gate, or a blocked phase", () => {
  const root = mkdtempSync(join(tmpdir(), "guard-"))
  try {
    track(root, { next: "/factory-phase design" })
    const leaving = decide("stop", {}, root)
    assert.match(leaving.followup_message, /执行 next_action/)
    assert.doesNotMatch(leaving.followup_message, /先收口当前这一枝/)

    track(root, { next: "请用户确认模块" })
    assert.deepEqual(decide("stop", {}, root), {})

    track(root, { stamp: "result: PASS\nphase: discovery\n" })
    const passed = decide("stop", {}, root)
    assert.doesNotMatch(passed.followup_message, /先收口当前这一枝/)

    track(root, { status: "BLOCKED" })
    const blocked = decide("stop", {}, root)
    assert.doesNotMatch(blocked.followup_message, /先收口当前这一枝/)

    track(root, { discovery: "drill_status: open\ndrill_status: done\n" })
    assert.equal(drillOpen(loadState(root)), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("subagent stop still hands implement to test and does not drill", () => {
  const root = mkdtempSync(join(tmpdir(), "guard-"))
  try {
    track(root, { phase: "implement", next: "/factory-phase test" })
    const handed = decide("subagentStop", { agent: "fullstack-developer" }, root)
    assert.match(handed.followup_message, /测试当前任务/)
    assert.doesNotMatch(handed.followup_message, /先收口当前这一枝/)

    track(root, { phase: "discovery" })
    assert.deepEqual(decide("subagentStop", { agent: "product-manager" }, root), {})
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
