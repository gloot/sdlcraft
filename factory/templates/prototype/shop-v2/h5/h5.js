function tell(text, tone) {
  var el = document.querySelector("[data-ui='message']")
  if (!el) return
  el.hidden = false
  el.textContent = text
  el.dataset.tone = tone || "success"
  clearTimeout(tell.timer)
  tell.timer = setTimeout(function () { el.hidden = true }, 2000)
}

var stack = ["home"]
var forward = []

function setRegion(code) {
  document.documentElement.dataset.region = code
  document.getElementById("theme").href = code + ".css"
  document.querySelectorAll("[data-theme]").forEach(function (btn) {
    btn.classList.toggle("is-on", btn.dataset.theme === code)
  })
}

function setSkin(name) {
  document.documentElement.dataset.skin = name
  document.querySelectorAll("[data-skin-btn]").forEach(function (btn) {
    btn.classList.toggle("is-on", btn.dataset.skinBtn === name)
  })
}

function showPage(id, push) {
  var page = document.querySelector('[data-page="' + id + '"]')
  if (!page) return
  document.querySelectorAll("[data-page]").forEach(function (section) {
    section.hidden = section.dataset.page !== id
  })
  var isTab = page.dataset.nav === "tab"
  document.querySelector("[data-back]").hidden = isTab
  document.getElementById("title").textContent = page.dataset.title || "MALL"
  document.querySelectorAll("[data-part='tabbar'] [data-go]").forEach(function (btn) {
    btn.classList.toggle("is-on", btn.dataset.go === id)
  })
  if (push !== false) {
    if (isTab) stack = [id]
    else if (stack[stack.length - 1] !== id) stack.push(id)
    forward = []
  }
}

function openPage(id) {
  if (document.querySelector('[data-page="' + id + '"]')) showPage(id)
  else location.href = id.replace(/\.html$/, "") + ".html"
}

document.addEventListener("click", function (event) {
  if (!event.target.closest("[data-part='select']")) {
    document.querySelectorAll("[data-part='options']").forEach(function (node) { node.hidden = true })
  }
  var theme = event.target.closest("[data-theme]")
  if (theme) setRegion(theme.dataset.theme)
  var skin = event.target.closest("[data-skin-btn]")
  if (skin) setSkin(skin.dataset.skinBtn)
  var back = event.target.closest("[data-back]")
  if (back) {
    if (document.querySelectorAll("[data-page]").length > 1) {
      if (stack.length > 1) {
        forward.push(stack.pop())
        showPage(stack[stack.length - 1] || "home", false)
      }
    } else history.back()
  }
  var forwardBtn = event.target.closest("[data-forward]")
  if (forwardBtn) {
    if (document.querySelectorAll("[data-page]").length > 1) {
      var next = forward.pop()
      if (next) {
        stack.push(next)
        showPage(next, false)
      }
    } else history.forward()
  }
  var go = event.target.closest("[data-go]")
  if (go) openPage(go.dataset.go)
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
  var chip = event.target.closest(".chip")
  if (chip && !chip.closest("[data-part='sku']")) chip.parentNode.querySelectorAll(".chip").forEach(function (item) { item.classList.toggle("is-on", item === chip) })
  var sortBtn = event.target.closest("[data-sort]")
  if (sortBtn) sortGrid(sortBtn)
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
  price.textContent = (Number(picked.dataset.price) * (input ? Number(input.value) || 1 : 1)).toFixed(2)
}

function syncLine(line) {
  var input = line.querySelector("[data-part='qty'] input")
  var price = line.querySelector(".price")
  if (!input || !price || !line.dataset.unit) return
  price.textContent = (Number(line.dataset.unit) * (Number(input.value) || 1)).toFixed(2)
  var page = line.closest("[data-page]") || document
  var total = 0
  page.querySelectorAll("[data-part='cart-line']").forEach(function (row) {
    var box = row.querySelector("input[type='checkbox']")
    if (box && !box.checked) return
    var node = row.querySelector(".price")
    total += node ? Number(node.textContent) || 0 : 0
  })
  var sum = page.querySelector("[data-cart-total]")
  if (sum) sum.textContent = total.toFixed(2)
}

document.addEventListener("change", function (event) {
  var box = event.target.closest("[data-part='cart-line'] input[type='checkbox']")
  if (!box) return
  syncLine(box.closest("[data-part='cart-line']"))
})

function decorateSelects() {
  document.querySelectorAll("select").forEach(function (select) {
    if (select.closest("[data-part='select']")) return
    var wrap = document.createElement("div")
    wrap.className = "select"
    wrap.setAttribute("data-part", "select")
    select.parentNode.insertBefore(wrap, select)
    wrap.appendChild(select)
    var face = document.createElement("button")
    face.type = "button"
    face.className = "btn"
    face.setAttribute("data-intent", "default")
    face.setAttribute("data-part", "select-face")
    var menu = document.createElement("div")
    menu.setAttribute("data-part", "options")
    menu.hidden = true
    function paint() {
      var current = select.options[select.selectedIndex]
      face.textContent = current ? current.text : ""
      menu.innerHTML = ""
      Array.prototype.forEach.call(select.options, function (opt, index) {
        var item = document.createElement("button")
        item.type = "button"
        item.className = "btn"
        item.setAttribute("data-intent", "text")
        item.setAttribute("data-part", "option")
        if (index === select.selectedIndex) item.classList.add("is-on")
        item.textContent = opt.text
        item.addEventListener("click", function (event) {
          event.stopPropagation()
          select.selectedIndex = index
          select.dispatchEvent(new Event("change", { bubbles: true }))
          menu.hidden = true
          paint()
        })
        menu.appendChild(item)
      })
    }
    face.addEventListener("click", function (event) {
      event.stopPropagation()
      event.preventDefault()
      var open = menu.hidden
      document.querySelectorAll("[data-part='options']").forEach(function (node) { node.hidden = true })
      menu.hidden = !open
    })
    wrap.appendChild(face)
    wrap.appendChild(menu)
    paint()
  })
}

decorateSelects()
setRegion("eu")
setSkin("miniprogram")
showPage("home", false)
