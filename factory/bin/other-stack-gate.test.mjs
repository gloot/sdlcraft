import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { spawnSync } from "node:child_process"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")

function write(root, path, text) {
  const full = join(root, path)
  mkdirSync(join(full, ".."), { recursive: true })
  writeFileSync(full, text)
}

function runGate(root, phase) {
  return spawnSync(process.execPath, [join(factoryRoot, "factory/bin/check_gate.mjs"), "--phase", phase, "--root", root, "--track", "demo"], { encoding: "utf8" })
}

test("other-stack design gate skips BaseEntity and still needs existing files", () => {
  const root = mkdtempSync(join(tmpdir(), "gate-other-"))
  try {
    write(root, "openspec/current-track.yaml", "active_track: demo\nstatus: active\n")
    write(root, "openspec/demo/state/project.md", "- 判定: 其他栈\n")
    write(root, "openspec/demo/state/approval.yaml", "design: approved\n")
    for (const rel of ["design/modules.md", "design/data-model.md", "design/dictionaries.md", "design/database.md", "design/migration.md", "design/openapi.yaml", "design/ui-spec.md", "design/coverage.md"]) {
      write(root, "openspec/demo/" + rel, "placeholder\n")
    }
    write(root, "openspec/demo/design/modules.md", "## 行业\n## 模块名\n## 包名\n## 端\n## 地区\n## 上下文\n")
    write(root, "openspec/demo/design/data-model.md", "## 实体\n## 状态\n## 联动\n")
    write(root, "openspec/demo/design/dictionaries.md", "## 字典\n")
    write(root, "openspec/demo/design/database.md", "## 表\n## 固定字段\n## 索引\n")
    write(root, "openspec/demo/design/migration.md", "## 升级\n## 回滚\n")
    write(root, "openspec/demo/design/openapi.yaml", "openapi: 3.0.3\n")
    write(root, "openspec/demo/design/ui-spec.md", "## 页面路由与权限\n## 组件树\n## 页面字段\n## 核心交互流\n## 状态处理\n## 状态动作\n初始/加载中\n正常数据\n空数据\n操作反馈\n短提示\n整页结果\n权限受限\n业务状态：\n可操作状态\n不可操作状态\n成功页面\n失败停留\n## 页面区块\n## 文案\n")
    write(root, "openspec/demo/design/coverage.md", "FR-01\nUS-01\n状态迁移\n字段\n")
    const missing = runGate(root, "design")
    assert.equal(missing.status, 1)
    assert.match(missing.stdout, /existing\/stack\.md/)
    assert.equal(missing.stdout.includes("BaseEntity"), false)

    for (const name of ["stack.md", "structure.md", "capabilities.md", "spec.md", "data-model.md"]) {
      write(root, "openspec/demo/existing/" + name, "# " + name + "\n内容\n")
    }
    write(root, "openspec/demo/existing/openapi.yaml", "openapi: 3.0.3\npaths: {}\n")
    const passed = runGate(root, "design")
    assert.equal(passed.status, 0, passed.stdout + passed.stderr)
    assert.match(passed.stdout, /PASS design/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("workflow design gate still requires BaseEntity", () => {
  const root = mkdtempSync(join(tmpdir(), "gate-flow-"))
  try {
    write(root, "openspec/current-track.yaml", "active_track: demo\nstatus: active\n")
    write(root, "openspec/demo/state/project.md", "- 判定: 工作流栈\n")
    write(root, "openspec/demo/state/approval.yaml", "design: approved\n")
    write(root, "openspec/demo/design/modules.md", "## 行业\n## 模块名\n## 包名\n## 端\n## 地区\n## 上下文\n")
    write(root, "openspec/demo/design/data-model.md", "## 实体\n## 状态\n## 联动\n")
    write(root, "openspec/demo/design/dictionaries.md", "## 字典\n")
    write(root, "openspec/demo/design/database.md", "## 表\n## 固定字段\n## 索引\n")
    write(root, "openspec/demo/design/migration.md", "## 升级\n## 回滚\n")
    write(root, "openspec/demo/design/openapi.yaml", "openapi: 3.0.3\n")
    write(root, "openspec/demo/design/ui-spec.md", "## 页面路由与权限\n## 组件树\n## 页面字段\n## 核心交互流\n## 状态处理\n## 状态动作\n初始/加载中\n正常数据\n空数据\n操作反馈\n短提示\n整页结果\n权限受限\n业务状态：\n可操作状态\n不可操作状态\n成功页面\n失败停留\n## 页面区块\n## 文案\n")
    write(root, "openspec/demo/design/coverage.md", "FR-01\nUS-01\n状态迁移\n字段\n")
    const result = runGate(root, "design")
    assert.equal(result.status, 1)
    assert.match(result.stdout, /BaseEntity/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
