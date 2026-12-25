var COPY = {}

function applyCopy(code) {
  if (code) document.documentElement.dataset.region = code
  var theme = document.getElementById("theme")
  if (theme && code) theme.href = code + ".css"
  document.querySelectorAll("[data-copy]").forEach(function (el) {
    var item = COPY[el.dataset.copy]
    if (!item) return
    var text = (code && item[code]) || item.default || ""
    if (text) el.textContent = text
  })
}

window.addEventListener("message", function (event) {
  if (!event.data || event.data.type !== "region") return
  applyCopy(event.data.region)
})
