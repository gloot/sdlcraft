import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { detectProject } from "./detect_project.mjs"
import { extractExisting } from "./extract_existing.mjs"
import { buildPhase } from "./phase_packet.mjs"

function write(root, path, text) {
  const full = join(root, path)
  mkdirSync(join(full, ".."), { recursive: true })
  writeFileSync(full, text)
}

test("detectProject tells new, workflow, and other stacks apart", () => {
  const empty = mkdtempSync(join(tmpdir(), "detect-new-"))
  const other = mkdtempSync(join(tmpdir(), "detect-other-"))
  const workflow = mkdtempSync(join(tmpdir(), "detect-flow-"))
  try {
    assert.equal(detectProject(empty).kind, "新项目")

    write(other, "package.json", JSON.stringify({ scripts: { dev: "vite", test: "node --test", build: "vite build" }, dependencies: { react: "18.0.0" } }))
    write(other, "src/App.jsx", "export default function App() { return null }\n")
    assert.equal(detectProject(other).kind, "其他栈")

    write(workflow, "shop-business/shop-api/.keep", "")
    write(workflow, "shop-business/shop-modules/.keep", "")
    write(workflow, "shop-business/pom.xml", "<project><dependency>weis-framework</dependency></project>\n")
    write(workflow, "shop-ui/package.json", JSON.stringify({ dependencies: { vue: "3.0.0", "element-plus": "2.0.0" } }))
    const found = detectProject(workflow)
    assert.equal(found.kind, "工作流栈")
    assert.equal(found.app, "shop")
  } finally {
    rmSync(empty, { recursive: true, force: true })
    rmSync(other, { recursive: true, force: true })
    rmSync(workflow, { recursive: true, force: true })
  }
})

test("extractExisting writes six baseline files for 其他栈", () => {
  const root = mkdtempSync(join(tmpdir(), "extract-other-"))
  try {
    write(root, "openspec/demo/state/project.md", "- 判定: 其他栈\n")
    write(root, "package.json", JSON.stringify({ scripts: { dev: "vite", test: "node --test", build: "vite build" } }))
    write(root, "src/user/UserController.js", "export {}\n")
    write(root, "schema.sql", "CREATE TABLE users (id int);\n")
    write(root, "README.md", "已有用户服务\n")
    const out = extractExisting(root, "demo")
    for (const name of ["stack.md", "structure.md", "capabilities.md", "spec.md", "data-model.md", "openapi.yaml"]) {
      assert.equal(existsSync(join(out, name)), true)
      assert.equal(readFileSync(join(out, name), "utf8").trim().length > 0, true)
    }
    assert.match(readFileSync(join(out, "stack.md"), "utf8"), /npm run dev/)
    assert.match(readFileSync(join(out, "capabilities.md"), "utf8"), /UserController/)
    assert.match(readFileSync(join(out, "data-model.md"), "utf8"), /users/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("extractExisting refuses a workflow track", () => {
  const root = mkdtempSync(join(tmpdir(), "extract-flow-"))
  try {
    write(root, "openspec/demo/state/project.md", "- 判定: 工作流栈\n")
    write(root, "package.json", JSON.stringify({ scripts: { test: "node --test" } }))
    assert.throws(() => extractExisting(root, "demo"), /其他栈/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("other-stack packets carry existing slices", () => {
  const root = mkdtempSync(join(tmpdir(), "packet-other-"))
  try {
    write(root, "openspec/demo/state/project.md", "- 判定: 其他栈\n")
    write(root, "openspec/demo/requirements/raw-requirement.md", "做一个已有系统上的新功能\n")
    write(root, "openspec/demo/existing/capabilities.md", "# 现有能力\n\n| 名称 | 出处 |\n| --- | --- |\n| UserController | src/user/UserController.js |\n")
    write(root, "openspec/demo/existing/structure.md", "# 目录与模块\n\n| 路径 | 用途 |\n| --- | --- |\n| src | 项目目录 |\n")
    write(root, "openspec/demo/existing/stack.md", "# 技术栈\n\n| 用途 | 命令 | 目录 |\n| --- | --- | --- |\n| 启动 | npm run dev | . |\n")
    write(root, "openspec/demo/existing/data-model.md", "# 已有数据模型\n\n| 名称 | 出处 |\n| --- | --- |\n| users | schema.sql |\n")
    write(root, "openspec/demo/existing/openapi.yaml", "openapi: 3.0.3\npaths: {}\n")
    const discovery = buildPhase(root, "demo", "discovery")
    const packet = readFileSync(discovery.files[0].path, "utf8")
    assert.match(packet, /已有能力/)
    assert.match(packet, /UserController/)
    assert.match(packet, /已有结构/)
    write(root, "openspec/demo/requirements/clarification.md", "## 引导\n\n### 行业模板\n\n- 选择：general\n")
    write(root, "openspec/demo/requirements/checklist.md", "## 功能点\n\n| 编号 | 名称 | 模块 |\n| --- | --- | --- |\n| FR-01 | 新功能 | 用户 |\n")
    write(root, "openspec/demo/requirements/discovery.md", "## 模块分组\n\n| 模块 | 实现包 | 功能 |\n| --- | --- | --- |\n| 用户 | src/user | FR-01 |\n")
    write(root, "openspec/demo/requirements/requirement-spec.md", "## 页面总览\n\n| 端 | 页面 | 版面 | 内容 | 操作 | 功能 | 状态迁移 | 改变的数据 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 管理后台 | 用户 | 列表 | 查询 | 查看 | FR-01 | 无 | 无 |\n")
    const design = buildPhase(root, "demo", "design")
    const model = readFileSync(join(root, "openspec/demo/design/_packet/model.md"), "utf8")
    assert.equal(design.files.length, 4)
    assert.match(model, /已有栈/)
    assert.match(model, /npm run dev/)
    assert.match(model, /已有模型/)
    assert.match(model, /users/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
