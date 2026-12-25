function tell(text, tone) {
  document.querySelectorAll(".op-hint").forEach(function (node) {
    node.textContent = text
    node.hidden = false
    node.dataset.tone = tone === "error" ? "error" : "success"
  })
}
