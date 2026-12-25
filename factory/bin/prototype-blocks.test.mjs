import assert from "node:assert/strict"
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"
import { checkPages } from "./check_prototype_blocks.mjs"

const factoryRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..")
const pcDir = join(factoryRoot, "factory", "templates", "prototype", "shop", "pc")

function pageHtml(inner, region = "eu") {
  return `<!DOCTYPE html>
<html lang="zh-CN" data-client="pc" data-region="${region}" data-nav="replace">
<head>
  <meta charset="utf-8">
  <title>样例</title>
  <link rel="stylesheet" href="mall.css">
  <link rel="stylesheet" href="${region}.css">
</head>
<body>
  <div data-shell="mall">
    <div class="mall-wrap" data-shell="content">
      <section class="page" data-ui="page" data-fr="FR-01">
        ${inner}
      </section>
    </div>
  </div>
</body>
</html>
`
}

const structured = `<div class="order-status" data-part="detail-board">
  <div><span>编号</span><b>A-1001</b></div>
  <div><span>方式</span><b>标准</b></div>
  <div><span>状态</span><b>待处理</b></div>
  <div><span>时间</span><b>2026-12-13 09:20</b></div>
</div>`

const cramped = `<div data-part="detail-board"><span>编号</span><b>A-1001</b><span>方式</span><b>标准</b><span>状态</span><b>待处理</b><span>时间</span><b>2026-12-13 09:20</b></div>`
const crampedText = `<div data-part="detail-board">编号 A-1001 方式 标准 状态 待处理 时间 2026-12-13 09:20</div>`

test("structured block passes and cramped block is found", async () => {
  const root = mkdtempSync(join(tmpdir(), "blocks-"))
  try {
    mkdirSync(join(root, "pc"), { recursive: true })
    cpSync(join(pcDir, "mall.css"), join(root, "pc", "mall.css"))
    cpSync(join(pcDir, "eu.css"), join(root, "pc", "eu.css"))
    cpSync(join(pcDir, "ea.css"), join(root, "pc", "ea.css"))
    const good = join(root, "pc", "good.html")
    const bad = join(root, "pc", "bad.html")
    const badText = join(root, "pc", "bad-text.html")
    const tight = join(root, "pc", "tight.html")
    writeFileSync(good, pageHtml(structured, "eu"))
    writeFileSync(bad, pageHtml(cramped, "eu"))
    writeFileSync(badText, pageHtml(crampedText, "eu"))
    writeFileSync(tight, pageHtml(structured, "ea"))
    const goodFindings = await checkPages([good])
    const badFindings = await checkPages([bad])
    const badTextFindings = await checkPages([badText])
    const tightFindings = await checkPages([tight])
    assert.equal(goodFindings.length, 0, JSON.stringify(goodFindings))
    assert.equal(tightFindings.length, 0, JSON.stringify(tightFindings))
    assert.equal(badFindings.some((item) => item.reason === "字段挤成一段" || item.reason === "字段未分开"), true, JSON.stringify(badFindings))
    assert.equal(badTextFindings.some((item) => item.reason === "字段挤成一段" || item.reason === "字段未分开"), true, JSON.stringify(badTextFindings))
    const nested = join(root, "pc", "nested.html")
    writeFileSync(nested, pageHtml(`<div data-part="detail-board"><div>编号 A-1001 方式 标准 状态 待处理 时间 2026-12-13 09:20</div></div>`, "eu"))
    const nestedFindings = await checkPages([nested])
    assert.equal(nestedFindings.some((item) => item.reason === "字段挤成一段" || item.reason === "字段未分开"), true, JSON.stringify(nestedFindings))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test("shop pc gallery visible blocks pass", async () => {
  const gallery = join(pcDir, "gallery.html")
  const html = readFileSync(gallery, "utf8").replace(/<section([^>]*) hidden>/g, "<section$1>")
  const root = mkdtempSync(join(tmpdir(), "gallery-"))
  try {
    cpSync(pcDir, root, { recursive: true })
    const file = join(root, "gallery-open.html")
    writeFileSync(file, html)
    const findings = await checkPages([file])
    assert.equal(findings.length, 0, JSON.stringify(findings, null, 2))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
