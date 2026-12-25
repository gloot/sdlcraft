function tell(text) {
  var el = document.querySelector("[data-ui='message']")
  if (!el) return
  el.hidden = false
  el.textContent = text
  clearTimeout(tell.timer)
  tell.timer = setTimeout(function () { el.hidden = true }, 2000)
}

function show(id) {
  var login = document.querySelector("[data-page='login']")
  var app = document.querySelector("[data-app]")
  if (id === "login") {
    app.hidden = true
    login.hidden = false
    return
  }
  app.hidden = false
  login.hidden = true
  app.querySelectorAll("[data-page]").forEach(function (node) {
    node.hidden = node.dataset.page !== id
  })
  document.querySelectorAll(".side button").forEach(function (node) {
    node.classList.toggle("on", node.dataset.go === id)
  })
}

document.addEventListener("click", function (event) {
  var go = event.target.closest("[data-go]")
  if (go) show(go.dataset.go)
  var open = event.target.closest("[data-open]")
  if (open) document.getElementById(open.dataset.open).hidden = false
  var close = event.target.closest("[data-close]")
  if (close) close.closest(".mask").hidden = true
  if (event.target.classList.contains("mask")) event.target.hidden = true
  if (event.target.closest("[data-save]")) tell("已保存")
})

document.addEventListener("submit", function (event) {
  if (!event.target.matches("[data-submit]")) return
  event.preventDefault()
  show(event.target.dataset.submit)
})
