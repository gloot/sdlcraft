#!/usr/bin/env node
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const factoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const skipParts = new Set(["header", "footer", "tabbar", "navbar", "sidebar", "search", "nav", "capsule", "promo"])
const blockTags = new Set(["DIV", "ARTICLE", "SECTION", "ASIDE", "TABLE", "UL", "OL", "LI", "P", "FORM", "DL", "FIGURE", "MAIN", "HEADER", "FOOTER", "NAV"])

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

function pointer(base) {
  const path = join(base, "openspec", "current-track.yaml")
  if (!existsSync(path)) return ""
  const match = readFileSync(path, "utf8").match(/^active_track:\s*(\S+)\s*$/m)
  if (!match || ["null", '""', "''"].includes(match[1])) return ""
  return match[1]
}

function browserPath() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ]
  return candidates.find((path) => existsSync(path)) || ""
}

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms))
}

async function waitJson(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const response = await fetch(url)
      if (response.ok) return await response.json()
    } catch {}
    await sleep(100)
  }
  throw new Error("browser debug port not ready")
}

class Cdp {
  constructor(ws) {
    this.ws = ws
    this.next = 0
    this.pending = new Map()
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data))
      if (message.id && this.pending.has(message.id)) {
        const { resolve: ok, reject } = this.pending.get(message.id)
        this.pending.delete(message.id)
        if (message.error) reject(new Error(message.error.message || "cdp error"))
        else ok(message.result)
      }
    })
  }
  send(method, params = {}) {
    const id = ++this.next
    this.ws.send(JSON.stringify({ id, method, params }))
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }))
  }
}

async function openBrowser() {
  const exe = browserPath()
  if (!exe) throw new Error("没有可用的浏览器")
  const dir = mkdtempSync(join(tmpdir(), "proto-blocks-"))
  const port = 9200 + Math.floor(Math.random() * 500)
  const child = spawn(exe, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=" + port,
    "--user-data-dir=" + dir,
    "about:blank",
  ], { stdio: "ignore" })
  const version = await waitJson("http://127.0.0.1:" + port + "/json/version")
  const ws = new WebSocket(version.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve)
    ws.addEventListener("error", reject)
  })
  const browser = new Cdp(ws)
  return {
    browser,
    async page(url) {
      const target = await browser.send("Target.createTarget", { url: "about:blank" })
      const list = await waitJson("http://127.0.0.1:" + port + "/json/list")
      const info = list.find((item) => item.id === target.targetId)
      const pageWs = new WebSocket(info.webSocketDebuggerUrl)
      await new Promise((resolve, reject) => {
        pageWs.addEventListener("open", resolve)
        pageWs.addEventListener("error", reject)
      })
      const page = new Cdp(pageWs)
      await page.send("Page.enable")
      await page.send("Runtime.enable")
      const loaded = page.send("Page.navigate", { url })
      await loaded
<<<<<<< HEAD
      await page.send("Runtime.evaluate", {
        expression: `Promise.race([
          Promise.all([
            document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
            ...[...document.images].map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => { img.onload = img.onerror = resolve }))
          ]),
          new Promise((resolve) => setTimeout(resolve, 2500))
        ])`,
        awaitPromise: true,
      })
      await sleep(200)
=======
      await sleep(700)
>>>>>>> origin/main
      return {
        page,
        async close() {
          pageWs.close()
          await browser.send("Target.closeTarget", { targetId: target.targetId })
        },
      }
    },
    async close() {
      ws.close()
      child.kill()
      await sleep(200)
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

const inspectSource = `(() => {
  const skipParts = ${JSON.stringify([...skipParts])};
  const blockTags = ${JSON.stringify([...blockTags])};
  const skip = new Set(skipParts);
  const blocks = new Set(blockTags);
  const findings = [];
  const client = document.documentElement.getAttribute("data-client") || "";
  const rootStyle = getComputedStyle(document.documentElement);
  const tokenNames = client === "admin"
    ? ["--admin-block-gap"]
    : client === "pc"
      ? ["--mall-gap", "--gap", "--radius"]
      : client === "app" || client === "h5"
        ? ["--app-gap", "--app-space", "--radius"]
        : ["--mall-gap", "--app-gap", "--admin-block-gap", "--gap", "--radius"];
  const sheets = [...document.styleSheets];
  const linked = [...document.querySelectorAll('link[rel="stylesheet"]')].map((node) => node.getAttribute("href") || "");
  const token = tokenNames.map((name) => rootStyle.getPropertyValue(name).trim()).find(Boolean) || "";
  if (!linked.length || !sheets.length || !token) {
    findings.push({ part: "page", reason: "样式未生效" });
  }
<<<<<<< HEAD
  const main = document.querySelector("section.page, .app-main, [data-shell='content'], .phone") || document.body;
  const mainRect = main.getBoundingClientRect();
  if (!mainRect.width || !mainRect.height) {
    findings.push({ part: "page", reason: "主容器不可见" });
  }
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 2) {
    findings.push({ part: "page", reason: "横向溢出" });
  }
  for (const img of document.images) {
    if (img.getAttribute("src") && img.complete && img.naturalWidth === 0) {
      findings.push({ part: "page", reason: "图片未加载" });
      break;
    }
  }
=======
>>>>>>> origin/main
  const gapToken = parseFloat(token) || 0;
  const halfGap = gapToken > 0 ? gapToken / 2 : 2;

  function hidden(el) {
    let node = el;
    while (node && node.nodeType === 1) {
      if (node.hidden || node.getAttribute("hidden") !== null) return true;
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") return true;
      node = node.parentElement;
    }
    return false;
  }

  function flowParent(el, stop) {
    let node = el;
    while (node && node !== stop) {
      const display = getComputedStyle(node).display;
      if (display === "flex" || display === "grid" || display === "table" || display === "table-row" || display === "table-cell" || display === "inline-flex" || display === "inline-grid") return node;
      if (blocks.has(node.tagName) && display !== "inline" && display !== "contents") return node;
      node = node.parentElement;
    }
    return stop;
  }

  function words(root, stop) {
    const out = [];
    const walk = (node) => {
      if (node.nodeType === 3) {
        const text = node.textContent || "";
        const re = /\\S+/g;
        let match;
        while ((match = re.exec(text))) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          for (const rect of range.getClientRects()) {
            if (rect.width > 0 && rect.height > 0) out.push({ text: match[0], parent: flowParent(node.parentElement, stop), rect });
          }
        }
        return;
      }
      if (node.nodeType !== 1) return;
      if (node.matches("script,style,svg,noscript")) return;
      if (hidden(node)) return;
      for (const child of node.childNodes) walk(child);
    };
    walk(root);
    return out;
  }

  function sameLine(a, b) {
    const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return overlap > Math.min(a.height, b.height) * 0.5;
  }

  function gapBetween(a, b) {
    if (a.right <= b.left) return b.left - a.right;
    if (b.right <= a.left) return a.left - b.right;
    return 0;
  }

  const parts = [...document.querySelectorAll("[data-part]")];
  for (const part of parts) {
    const name = part.getAttribute("data-part") || "";
    if (skip.has(name) || hidden(part)) continue;
    const partDisplay = getComputedStyle(part).display;
    const partLaidOut = partDisplay === "flex" || partDisplay === "grid" || partDisplay === "table" || partDisplay === "inline-flex" || partDisplay === "inline-grid";
    const textRuns = words(part, part).filter((run) => {
      if (!partLaidOut) return true;
      if (run.parent === part) return true;
      const host = run.parent;
      return host && host.parentElement === part && host.children.length === 0;
    });
    const byParent = new Map();
    for (const run of textRuns) {
      const key = run.parent;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key).push(run);
    }
    let cramped = false;
    let flat = false;
    for (const [parent, group] of byParent.entries()) {
      const compact = (parent.textContent || "").replace(/\\s+/g, "");
      if (group.length < 4 && compact.length < 16) continue;
      const ordered = group.slice().sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
      let closePairs = 0;
      for (let i = 1; i < ordered.length; i++) {
        if (sameLine(ordered[i - 1].rect, ordered[i].rect) && gapBetween(ordered[i - 1].rect, ordered[i].rect) < 4) closePairs++;
      }
      if (group.length >= 4 && closePairs >= 3) cramped = true;
      const kids = [...parent.children].filter((child) => !hidden(child));
      const onlyInline = kids.every((child) => {
        const childDisplay = getComputedStyle(child).display;
        return childDisplay === "inline" || childDisplay === "contents";
      });
      if ((group.length >= 4 || compact.length >= 16) && onlyInline && closePairs >= 1) flat = true;
      if (group.length < 4 && compact.length >= 16 && onlyInline && (parent.textContent || "").trim().split(/\\s+/).length >= 4) flat = true;
    }
    if (cramped) findings.push({ part: name, reason: "字段未分开" });
    if (flat) findings.push({ part: name, reason: "字段挤成一段" });

    const blockKids = [...part.children].filter((child) => !hidden(child) && getComputedStyle(child).display !== "inline");
    if (blockKids.length >= 2 && gapToken > 0) {
      const boxes = blockKids.map((child) => child.getBoundingClientRect()).filter((rect) => rect.width > 0 && rect.height > 0);
      boxes.sort((a, b) => a.top - b.top || a.left - b.left);
      for (let i = 1; i < boxes.length; i++) {
        if (sameLine(boxes[i - 1], boxes[i]) && gapBetween(boxes[i - 1], boxes[i]) + 0.1 < halfGap) {
          findings.push({ part: name, reason: "字段未分开" });
          break;
        }
      }
    }
  }
  const uniq = [];
  const seen = new Set();
  for (const item of findings) {
    const key = item.part + "|" + item.reason;
    if (seen.has(key)) continue;
    seen.add(key);
    uniq.push(item);
  }
  return uniq;
})()`

export async function checkPages(pageFiles) {
  const session = await openBrowser()
  const findings = []
  try {
    for (const file of pageFiles) {
      const opened = await session.page(pathToFileURL(file).href)
      try {
        const result = await opened.page.send("Runtime.evaluate", {
          expression: inspectSource,
          returnByValue: true,
        })
        const rows = result.result && result.result.value ? result.result.value : []
        for (const row of rows) findings.push({ file, part: row.part, reason: row.reason })
      } finally {
        await opened.close()
      }
    }
  } finally {
    await session.close()
  }
  return findings
}

function listPages(proto, client) {
  const dir = join(proto, client)
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((name) => name.endsWith(".html")).map((name) => join(dir, name))
}

function writeReport(path, client, findings) {
  mkdirSync(dirname(path), { recursive: true })
  const lines = [
    "# 区块检查",
    "",
    "| 端 | 页面 | 区块 | 原因 |",
    "| --- | --- | --- | --- |",
  ]
  if (!findings.length) lines.push("| " + client + " | 无 | 无 | 无 |")
  for (const item of findings) {
    const page = item.file.replace(/\\/g, "/").split("/").slice(-2).join("/")
    lines.push("| " + client + " | " + page + " | " + item.part + " | " + item.reason + " |")
  }
  lines.push("")
  writeFileSync(path, lines.join("\n"))
}

export async function checkClient(projectRoot, trackName, client) {
  const proto = join(projectRoot, "openspec", trackName, "prototype")
  const pages = listPages(proto, client)
  const findings = pages.length ? await checkPages(pages) : [{ file: client, part: "page", reason: "样式未生效" }]
  const report = join(proto, "_packet", client + "-blocks.md")
  writeReport(report, client, findings)
  return { findings, report, pages: pages.length }
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (isDirect) {
  const root = resolve(arg("--root", factoryRoot))
  const track = arg("--track") || pointer(root)
  const client = arg("--client")
  const file = arg("--file")
  if (file) {
    const findings = await checkPages([resolve(file)])
    if (!findings.length) {
      console.log("PASS")
      process.exit(0)
    }
    for (const item of findings) console.log("FAIL " + item.part + " " + item.reason)
    process.exit(1)
  }
  if (!track || !client) {
    console.log("FAIL need --track and --client, or --file")
    process.exit(1)
  }
  const result = await checkClient(root, track, client)
  if (!result.findings.length) {
    console.log("PASS " + client)
    process.exit(0)
  }
  for (const item of result.findings) {
    const page = item.file.replace(/\\/g, "/").split("/").slice(-2).join("/")
    console.log("FAIL " + page + " " + item.part + " " + item.reason)
  }
  console.log("REPORT " + result.report)
  process.exit(1)
}
