function tell(text) {
  var el = document.querySelector("[data-ui='message']")
  if (!el) return
  el.hidden = false
  el.textContent = text
  clearTimeout(tell.timer)
  tell.timer = setTimeout(function () { el.hidden = true }, 2000)
}

var titles = { home: "类目", form: "表单", records: "记录", empty: "空态", stats: "统计", mine: "我的" }
var tabs = ["home", "stats", "mine"]

function show(id) {
  var login = document.querySelector("[data-page='login']")
  var app = document.querySelector("[data-app]")
  if (id === "login") { app.hidden = true; login.hidden = false; return }
  app.hidden = false
  login.hidden = true
  app.querySelectorAll("[data-page]").forEach(function (node) { node.hidden = node.dataset.page !== id })
  document.querySelector("[data-title]").textContent = titles[id] || ""
  var sub = tabs.indexOf(id) < 0
  document.querySelector("[data-back]").hidden = !sub
  document.querySelector("[data-dock]").hidden = id !== "form"
  document.querySelectorAll("[data-part='tabbar'] button").forEach(function (node) {
    node.classList.toggle("on", node.dataset.tab === (sub ? "home" : id))
  })
}

var stack = ["home"]
var forward = []

function openPage(id) {
  if (!document.querySelector('[data-page="' + id + '"]')) {
    location.href = id.replace(/\.html$/, "") + ".html"
    return
  }
  show(id)
  if (tabs.indexOf(id) >= 0) stack = [id]
  else if (stack[stack.length - 1] !== id) stack.push(id)
  forward = []
}

document.addEventListener("click", function (event) {
  var go = event.target.closest("[data-go]")
  if (go) openPage(go.dataset.go)
  var tab = event.target.closest("[data-tab]")
  if (tab) openPage(tab.dataset.tab)
  if (event.target.closest("[data-back]")) {
    if (document.querySelectorAll("[data-page]").length > 1) {
      if (stack.length > 1) {
        forward.push(stack.pop())
        show(stack[stack.length - 1] || "home")
      }
    } else history.back()
  }
  if (event.target.closest("[data-forward]")) {
    if (document.querySelectorAll("[data-page]").length > 1) {
      var next = forward.pop()
      if (next) {
        stack.push(next)
        show(next)
      }
    } else history.forward()
  }
  if (event.target.closest("[data-save]")) tell("已保存")
})
