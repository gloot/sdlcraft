const { createApp, ref, reactive, computed } = Vue
const menus = {
  system: [
    { id: "post", title: "岗位管理", icon: "Postcard" },
    { id: "user", title: "用户管理", icon: "User" },
    { id: "role", title: "角色管理", icon: "Avatar" }
  ],
  monitor: [
    { id: "online", title: "在线用户", icon: "Monitor" },
    { id: "job", title: "定时任务", icon: "Timer" }
  ],
  tool: [
    { id: "form", title: "表单样例", icon: "EditPen" },
    { id: "record", title: "复杂表单", icon: "Tickets" },
    { id: "board", title: "经营看板", icon: "DataLine" },
    { id: "split", title: "左右", icon: "Operation" },
    { id: "triple", title: "左中右", icon: "Grid" },
    { id: "audit", title: "审核", icon: "CircleCheck" },
    { id: "empty", title: "空状态", icon: "Document" }
  ],
  app: [
    { id: "apps", title: "应用列表", icon: "Iphone" }
  ]
}
const app = createApp({
  template: document.getElementById("tpl").innerHTML,
  setup() {
    const tops = [
      { id: "system", title: "系统管理", icon: "Setting" },
      { id: "monitor", title: "系统监控", icon: "Monitor" },
      { id: "tool", title: "系统工具", icon: "Suitcase" },
      { id: "app", title: "应用管理", icon: "Iphone" }
    ]
    const top = ref("system")
    const page = ref("post")
    const tags = ref([{ id: "post", title: "岗位管理" }])
    const open = ref(false)
    const dialogTitle = ref("添加岗位")
    const query = reactive({ postCode: "", postName: "", status: "0" })
    const dateRange = ref([])
    const form = reactive({ postName: "", postCode: "", postSort: 0, status: "0", remark: "" })
    const rows = ref([
      { postId: 1, postCode: "director", postName: "部门主管", postSort: 1, status: "0", createTime: "2024-08-06 15:57:29" },
      { postId: 2, postCode: "se", postName: "项目经理", postSort: 2, status: "0", createTime: "2024-08-06 15:57:29" },
      { postId: 3, postCode: "hr", postName: "人力资源", postSort: 3, status: "0", createTime: "2024-08-06 15:57:29" },
      { postId: 4, postCode: "user", postName: "普通员工", postSort: 4, status: "0", createTime: "2024-08-06 15:57:29" }
    ])
    const sideItems = computed(() => menus[top.value])
    const sideActive = computed(() => sideItems.value.some((item) => item.id === page.value) ? page.value : "")
    function findItem(id) {
      for (const children of Object.values(menus)) {
        const found = children.find((item) => item.id === id)
        if (found) return found
      }
    }
    function selectTop(id) {
      top.value = id
      const first = menus[id] && menus[id][0]
      if (first && !menus[id].some((item) => item.id === page.value)) openPage(first.id)
    }
    function filterRows() {}
    function resetRows() {
      query.postCode = ""
      query.postName = ""
      query.status = "0"
    }
    function openPage(id) {
      const item = findItem(id)
      if (!item) return
      page.value = id
      if (!tags.value.some((tag) => tag.id === id)) tags.value.push({ id, title: item.title })
      for (const [key, children] of Object.entries(menus)) {
        if (children.some((child) => child.id === id)) top.value = key
      }
    }
    function activateTag(tag) { openPage(tag.id) }
    function closeTag(tag) {
      const index = tags.value.findIndex((item) => item.id === tag.id)
      if (index < 0) return
      tags.value.splice(index, 1)
      if (page.value === tag.id) {
        const next = tags.value[index] || tags.value[index - 1]
        if (next) openPage(next.id)
      }
    }
    const viewOnly = ref(false)
    const detailOpen = ref(false)
    const detailKey = ref("")
    const indexTree = ref([{ label: "甲", children: [{ label: "甲-1" }] }, { label: "乙" }])
    function openDialog(row, view) {
      viewOnly.value = !!view
      dialogTitle.value = view ? "查看岗位" : row ? "修改岗位" : "添加岗位"
      form.postName = row ? row.postName : ""
      form.postCode = row ? row.postCode : ""
      form.postSort = row ? row.postSort : 0
      form.status = row ? row.status : "0"
      form.remark = ""
      open.value = true
    }
    const picked = ref(null)
    function selectRow(row) { picked.value = row }
    function rowClass({ row }) { return picked.value === row ? "is-on" : "" }
    function showDetail(row) {
      const key = row && (row.postId || row.postName || row.label) ? String(row.postId || row.postName || row.label) : ""
      if (detailOpen.value && detailKey.value === key) {
        detailOpen.value = false
        return
      }
      detailKey.value = key
      detailOpen.value = true
      form.postName = row && row.postName ? row.postName : (row && row.label ? row.label : "")
      form.postCode = row && row.postCode ? row.postCode : ""
    }
    function save() {
      if (!form.postName) {
        tell("请填写岗位名称", "error")
        return
      }
      tell("已保存", "success")
      open.value = false
    }
    const auditOpen = ref(false)
    function openAudit() { auditOpen.value = true }
    function savePage() { tell("已保存", "success"); auditOpen.value = false }
    return { tops, top, page, tags, sideItems, sideActive, open, dialogTitle, query, dateRange, form, rows, viewOnly, detailOpen, indexTree, picked, selectTop, openPage, activateTag, closeTag, openDialog, selectRow, rowClass, showDetail, save, savePage, auditOpen, openAudit, filterRows, resetRows }
  }
})
for (const [key, component] of Object.entries(ElementPlusIconsVue)) app.component(key, component)
app.use(ElementPlus, { locale: ElementPlusLocaleZhCn })
app.mount("#app")
