function tell(text, tone) {
  var el = document.querySelector("[data-ui='message']")
  if (!el) return
  el.hidden = false
  el.textContent = text
  el.dataset.tone = tone || "success"
  clearTimeout(tell.timer)
  tell.timer = setTimeout(function () { el.hidden = true }, 2000)
}

function setRegion(code) {
  document.documentElement.dataset.region = code
  document.getElementById("theme").href = code + ".css"
  document.querySelectorAll("[data-theme]").forEach(function (btn) {
    btn.classList.toggle("is-on", btn.dataset.theme === code)
  })
}

function showProcess(name) {
  document.querySelectorAll("[data-process-panel]").forEach(function (panel) {
    panel.hidden = panel.dataset.processPanel !== name
  })
  document.querySelectorAll("[data-go-process]").forEach(function (btn) {
    btn.classList.toggle("is-on", btn.dataset.goProcess === name)
  })
}

function showPage(id) {
  var page = document.querySelector('[data-page="' + id + '"]')
  if (!page) {
    if (id && id !== "无") location.href = id.replace(/\.html$/, "") + ".html"
    return
  }
  var panel = page.closest("[data-process-panel]")
  if (panel) showProcess(panel.dataset.processPanel)
  document.querySelectorAll("[data-page]").forEach(function (section) {
    section.hidden = section.dataset.page !== id
  })
}

document.addEventListener("click", function (event) {
  var theme = event.target.closest("[data-theme]")
  if (theme) setRegion(theme.dataset.theme)
  var process = event.target.closest("[data-go-process]")
  if (process) showPage(process.dataset.first)
  var go = event.target.closest("[data-go]")
  if (go) showPage(go.dataset.go)
  var told = event.target.closest("[data-tell]")
  if (told) tell(told.dataset.tell, told.dataset.tone || "success")
  var open = event.target.closest("[data-open]")
  if (open) document.querySelector(open.dataset.open).hidden = false
  var shut = event.target.closest("[data-close]")
  if (shut) document.querySelector(shut.dataset.close).hidden = true
  var tab = event.target.closest("[data-tab]")
  if (tab) {
    var box = tab.closest("[data-tabs]")
    box.querySelectorAll("[data-tab]").forEach(function (btn) { btn.classList.toggle("is-on", btn === tab) })
    box.querySelectorAll("[data-tab-panel]").forEach(function (panel) { panel.hidden = panel.dataset.tabPanel !== tab.dataset.tab })
  }
  var thumb = event.target.closest("[data-action='thumb']")
  if (thumb) {
    var gallery = thumb.closest("[data-part='gallery']")
    var hero = gallery && gallery.querySelector("[data-role='hero']")
    var shot = thumb.querySelector("img")
    if (hero && shot) hero.src = shot.src
    thumb.parentNode.querySelectorAll("[data-action='thumb']").forEach(function (item) { item.classList.toggle("is-on", item === thumb) })
  }
  var pick = event.target.closest("[data-part='sku'] [data-action='select']")
  if (pick) {
    pick.parentNode.querySelectorAll("[data-action='select']").forEach(function (item) { item.classList.toggle("is-on", item === pick) })
    syncPrice(pick.closest("[data-page]") || document)
  }
  var sortBtn = event.target.closest("[data-sort]")
  if (sortBtn) sortGrid(sortBtn)
  var view = event.target.closest("[data-action='view-order']")
  if (view) showOrder(view)
  var qty = event.target.closest("[data-qty]")
  if (qty) {
    var input = qty.parentNode.querySelector("input")
    var next = Number(input.value) + (qty.dataset.qty === "plus" ? 1 : -1)
    input.value = next < 1 ? 1 : next
    var line = qty.closest("[data-part='cart-line']")
    if (line) syncLine(line)
    else syncPrice(qty.closest("[data-page]") || document)
  }
})

document.addEventListener("change", function (event) {
  var box = event.target.closest("[data-part='cart-line'] input[type='checkbox']")
  if (!box) return
  syncCart(box.closest("[data-page]") || document)
})

function showOrder(view) {
  var card = view.closest("[data-part='order']")
  var board = view.closest("[data-part='order-board']")
  if (!card || !board) return
  board.querySelectorAll("[data-part='order']").forEach(function (item) { item.classList.toggle("is-on", item === card) })
  var detail = board.querySelector("[data-part='order-detail']")
  var status = card.querySelector("[data-part='order-status']")
  if (detail && status) {
    detail.hidden = false
    detail.innerHTML = status.outerHTML
  }
  var track = board.querySelector("[data-part='track']")
  if (!track) return
  var shipped = card.dataset.shipped === "1"
  track.hidden = !shipped
  if (!shipped) return
  var no = card.querySelector("[data-field='no']")
  var place = card.querySelector("[data-field='place']")
  var noNode = track.querySelector("[data-track-no]")
  var placeNode = track.querySelector("[data-track-place]")
  if (no && noNode) noNode.textContent = no.textContent
  if (place && placeNode) placeNode.textContent = place.textContent
}

function sortGrid(sortBtn) {
  var page = sortBtn.closest("[data-page]") || document
  var grid = page.querySelector("[data-part='grid']")
  if (!grid) return
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"))
  cards.sort(function (a, b) { return Number(a.dataset.price || 0) - Number(b.dataset.price || 0) })
  cards.forEach(function (card) { grid.appendChild(card) })
}

function syncPrice(root) {
  var picked = root.querySelector("[data-part='sku'] [data-action='select'].is-on")
  var input = root.querySelector("[data-part='qty'] input")
  var price = root.querySelector("[data-product-price]")
  if (!picked || !price) return
  var qty = input ? Number(input.value) || 1 : 1
  price.textContent = (Number(picked.dataset.price) * qty).toFixed(2)
}

function syncLine(line) {
  var input = line.querySelector("[data-part='qty'] input")
  var price = line.querySelector(".price")
  if (!input || !price || !line.dataset.unit) return
  price.textContent = (Number(line.dataset.unit) * (Number(input.value) || 1)).toFixed(2)
  syncCart(line.closest("[data-page]") || document)
}

function syncCart(page) {
  var total = 0
  page.querySelectorAll("[data-part='cart-line']").forEach(function (line) {
    var box = line.querySelector("input[type='checkbox']")
    if (box && !box.checked) return
    var price = line.querySelector(".price")
    total += price ? Number(price.textContent) || 0 : 0
  })
  var node = page.querySelector("[data-cart-total]")
  if (node) node.textContent = total.toFixed(2)
}

document.addEventListener("pointerdown", function (event) {
  var handle = event.target.closest("[data-float]")
  if (!handle) return
  var box = handle.parentNode.getBoundingClientRect()
  var startX = event.clientX
  var startY = event.clientY
  var left = handle.offsetLeft
  var top = handle.offsetTop
  function move(next) {
    handle.style.left = Math.max(0, left + next.clientX - startX) + "px"
    handle.style.top = Math.max(0, top + next.clientY - startY) + "px"
    handle.style.right = "auto"
  }
  function up() {
    document.removeEventListener("pointermove", move)
    document.removeEventListener("pointerup", up)
  }
  document.addEventListener("pointermove", move)
  document.addEventListener("pointerup", up)
  box && event.preventDefault()
})

setRegion("eu")
if (document.querySelector('[data-page="home"]')) showPage("home")
