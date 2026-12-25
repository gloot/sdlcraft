import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { spawnSync } from "node:child_process"
import { checkIntegrate, decide, hold, parseProgram } from "./program.mjs"
import { denyTaskSkip, loadState, snapshotText } from "../hooks/guard.mjs"

const discovery = `# 发现

## 共用名

| 名称 |
| --- |
| 订单 |

## 状态动作

| 实体 | 状态 | 动作 |
| --- | --- | --- |
| 订单 | 待发 | 发货 |
`

function writeModule(root, track, raw, page) {
  const base = join(root, "openspec", track)
  mkdirSync(join(base, "requirements"), { recursive: true })
  mkdirSync(join(base, "prototype"), { recursive: true })
  mkdirSync(join(base, "state"), { recursive: true })
  writeFileSync(join(base, "requirements", "discovery.md"), discovery)
  writeFileSync(join(base, "requirements", "raw-requirement.md"), raw)
  writeFileSync(join(base, "prototype", "index.md"), page)
  writeFileSync(join(base, "state", "current-phase.yaml"), "current_phase: test\nphase_status: IN_PROGRESS\n")
  writeFileSync(join(base, "state", "resume.md"), "next_action: /factory-phase discovery\n")
}

function programText(orderStatus) {
  return [
    "version: \"1.0\"",
    "program: sample",
    "status: active",
    "integrate_track: sample-integrate",
    "modules:",
    "  - code: catalog",
    "    track: sample-catalog",
    "    status: pending",
    "    scope: 目录",
    "    owns: 订单",
    "    paths: catalog/",
    "  - code: order",
    "    track: sample-order",
    "    status: " + orderStatus,
    "    scope: 履约",
    "    owns: 发货",
    "    paths: order/",
    "glossary:",
    "  - 订单",
    "flows:",
    "  - from: catalog",
    "    to: order",
    "    sentence: 目录在待发时把订单交给履约",
    "",
  ].join("\n")
}

function fixture(orderStatus) {
  const root = mkdtempSync(join(tmpdir(), "factory-program-"))
  mkdirSync(join(root, "openspec"), { recursive: true })
  writeFileSync(join(root, "openspec", "program.yaml"), programText(orderStatus))
  writeFileSync(join(root, "openspec", "current-track.yaml"), "version: \"1.0\"\nactive_track: sample-catalog\nstatus: active\n")
  const raw = "# 模块原话\n\n目录在待发时把订单交给履约\n"
  writeModule(root, "sample-catalog", raw, "发货")
  writeModule(root, "sample-order", raw, "发货")
  writeFileSync(join(root, "openspec", "sample-catalog", "state", "resume.md"), "next_action: /factory-phase code-review\n")
  mkdirSync(join(root, "openspec", "sample-integrate", "state"), { recursive: true })
  writeFileSync(join(root, "openspec", "sample-integrate", "state", "current-phase.yaml"), "current_phase: integrate\n")
  writeFileSync(join(root, "openspec", "sample-integrate", "state", "resume.md"), "next_action: /factory-phase integrate\n")
  return root
}

test("two modules hold the unfinished module off code-review", () => {
  const decision = decide(parseProgram(programText("pending")), "sample-catalog", "/factory-phase code-review")
  assert.equal(decision.mode, "switch-module")
  assert.equal(decision.nextTrack, "sample-order")
  assert.equal(decision.nextAction, "/factory-phase discovery")
  const root = fixture("pending")
  try {
    const state = loadState(root)
    assert.match(snapshotText(state), /PROGRAM_HOLD mode=switch-module/)
    assert.doesNotMatch(snapshotText(state), /next=\/factory-phase code-review/)
    const denied = denyTaskSkip(state, { tool_input: { path: "openspec/sample-catalog/state/current-phase.yaml", content: "current_phase: code-review\n" } })
    assert.match(denied, /code-review/)
    const held = hold(root)
    assert.equal(held.mode, "switch-module")
    assert.match(readFileSync(join(root, "openspec", "current-track.yaml"), "utf8"), /active_track: sample-order/)
    assert.match(readFileSync(join(root, "openspec", "program.yaml"), "utf8"), /code: catalog[\s\S]*status: tested/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("both modules tested switch to integrate", () => {
  const decision = decide(parseProgram(programText("tested")), "sample-catalog", "/factory-phase code-review")
  assert.equal(decision.mode, "switch-integrate")
  assert.equal(decision.nextTrack, "sample-integrate")
  assert.equal(decision.nextAction, "/factory-phase integrate")
  const root = fixture("tested")
  try {
    assert.equal(hold(root).mode, "switch-integrate")
    assert.match(readFileSync(join(root, "openspec", "current-track.yaml"), "utf8"), /active_track: sample-integrate/)
    assert.deepEqual(checkIntegrate(root), [])
    const run = spawnSync(process.execPath, ["factory/bin/program.mjs", "check", "--root", root, "--write"], { cwd: join(import.meta.dirname, "..", ".."), encoding: "utf8" })
    assert.equal(run.status, 0, run.stderr)
    assert.match(readFileSync(join(root, "openspec", "sample-integrate", "state", "gates", "stamp.yaml"), "utf8"), /phase: integrate\s+task: none\s+result: PASS/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("missing glossary or button fails the integrate check", () => {
  const root = fixture("tested")
  try {
    writeFileSync(join(root, "openspec", "sample-order", "requirements", "discovery.md"), discovery.replaceAll("订单", "商品类目"))
    assert.ok(checkIntegrate(root).some((item) => item.includes("订单")))
    writeFileSync(join(root, "openspec", "sample-order", "requirements", "discovery.md"), discovery)
    writeFileSync(join(root, "openspec", "sample-order", "prototype", "index.md"), "没有按钮")
    assert.ok(checkIntegrate(root).some((item) => item.includes("发货")))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("single module and missing program do not block code-review", () => {
  const one = parseProgram("version: \"1.0\"\nmodules:\n  - code: only\n    track: only-track\n    status: pending\n")
  const decision = decide(one, "only-track", "/factory-phase code-review")
  assert.equal(decision.mode, "single")
  assert.equal(decision.nextAction, "/factory-phase code-review")
  assert.equal(decide(null, "only-track", "/factory-phase code-review").mode, "single")
  const root = fixture("pending")
  try {
    rmSync(join(root, "openspec", "program.yaml"))
    mkdirSync(join(root, "openspec", "sample-catalog", "state", "gates"), { recursive: true })
    writeFileSync(join(root, "openspec", "sample-catalog", "state", "gates", "stamp.yaml"), "phase: test\nresult: PASS\n")
    const state = loadState(root)
    assert.equal(state.decision.mode, "single")
    assert.equal(denyTaskSkip(state, { tool_input: { path: "openspec/sample-catalog/state/current-phase.yaml", content: "current_phase: code-review\n" } }), "")
    assert.match(snapshotText(state), /next=\/factory-phase code-review/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
