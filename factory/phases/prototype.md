MUST: 先读本文件再行动。接着按本阶段技能 LOAD 读一次，从当前任务关键文件读起。窗口里已有正文的路径不整篇再读。本会话对话照常使用。
LOAD: factory/skills/prototype/SKILL.md
WRITE: openspec/{track}/prototype/
STOP-IF: design 不是 approved、未生成 prototype/index.html、或 prototype 门禁不是 PASS

# 原型

## 角色
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 角色 | 始终 | 前端设计师。派出 `frontend-designer`。 |
| 派不出 | 名称不在可派发名单，或子会话没有启动 | 停下。不创建、不改写 `prototype` 下的文件。不由主会话代写 |
| 中断 | 子会话已写过文件，返回 `Aborted` 或没有返回 | `phase_status` 写成 `BLOCKED`，`block_reason` 记下中断。Stopped 不算没启动。不跑门禁，不由主会话改 `prototype`。`next_action` 保持 `/factory-phase prototype`，按 `phase_step` 重新派出同一单位的 `frontend-designer` |

### 页面
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 数据 | 始终 | 各端共用 `prototype/mock.json`。商品图和广告图只用 `ruoyi-base.yaml` 的 `style.image_hosts` |
| 写法 | 始终 | 按 `factory/skills/prototype/SKILL.md` 的步骤和端技能写 |
| 范围 | 始终 | 页面说明里有的页都做，没有的不另造。页上的角色和用例按该页全部保留 |
| 成功跳转 | 跳转表有目标文件 | 该操作打开目标文件。成功落页不是本页时，不把 `data-go` 指回本页 |
| 版面 | 始终 | 不在本卡再写一套版面规则 |
| 位置 | 始终 | 禁止放进业务源码目录 |

## 1. 技能
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 执行 `factory/skills/prototype | 始终 | 执行 `factory/skills/prototype/SKILL.md`。 |
| 先写统一外壳 `prototype/index.html | 始终 | 脚本写 `prototype/index.html` 和 `prototype/index.md`。不派出设计师重写外壳 |
| 切包 | 始终 | 先运行 `node factory/bin/prototype_packet.mjs --root <项目空间>`。脚本写调色板、外壳、样式、导航、跳转表和 mock 图片地址 |
| 单位 | 始终 | 一端一份 `prototype/_packet/{端}.md`。全站一份 `prototype/_packet/site.md`。外壳一份 `prototype/_packet/shell.md` |
| 任务 | `change_ids` 为空 | 每个选中的端只派一次 `frontend-designer`，一次处理该端全部页面。先写完该端全部页面框架，再补这些页的内部区块。每个区块先写容器和结构，再写字段。对得上的块沿用。待造的句子按该端 token、样式、块名和字段造块 |
| 进度 | `change_ids` 为空 | `phase_step` 记端名。该端框架和内部区块都写完后，主会话运行 `node factory/bin/check_prototype_blocks.mjs --root <项目空间> --client <端>`。检查通过再派下一端。全部端写完且检查通过后跑整阶段门禁 |
| 修复 | 该端区块检查有失败 | 该端再派一次 `frontend-designer`，只改 `prototype/_packet/{端}-blocks.md` 里的区块。修完复检。同一区块修两次仍失败就停下 |
| 回改 | 成功落页上的字段和按钮没变 | 不进入原型 |
| 回改 | 当前阶段不是原型，且成功落页上的字段或按钮变了 | 只派含这些页的端。每个端只派一次。一次只改这些页，不改该端其余页。`phase_step` 记端名。写完再派下一个这样的端。不跑整阶段原型门禁，不把阶段改成原型 |
| 串页 | 始终 | 材料包的查询项、列和表单项只取该端该行 |
| 端皮肤 | 始终 | 造块只用该端样式。App、H5 用 `--app-`。PC 用 `--mall-`。管理端用 `--admin-` |
| `prototype/index.md` 的覆盖表 | 始终 | 写上每个选中的端、「功能明细」里的每个分组，以及「页面总览」的每一页。缺一页不能通过。 |

### 1.1 `prototype/index.md` 的功能点表
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 行 | 每一条 `IN_SCOPE` | 各占一行，写编号、端、菜单页面、功能点 |
| 名称 | 始终 | 只写在这张表里。不写进页面可见文字，也不写成隐藏说明，也不用脚本插成标签。页面根写 `data-fr` |
| 缺一条 | 始终 | 不能通过 |

### 1.2 工厂样例的 `gallery.html` 和 `stages/`等
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 工厂样例的 `gallery.html` 和 `stages/` | 始终 | 不复制进本轨道。 |
| 每个业务 HTML | 始终 | 被 `prototype/index.md` 或 `prototype/index.html` 引用。 |
| 场景卡的每个必要组成 | 始终 | 出现在该端页面上。 |
| 端规则 | 始终 | 管理端执行 admin-prototype。PC、App、H5 执行对应端技能。本卡不重复查询、工具栏、侧栏、抽屉、弹窗和手机框规则。 |

### 1.3 行业与端技能
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 行业码 | `design/modules.md` 写了 `- industry:` | 用该码 |
| 行业码 | 未写 | 用 `industry.yaml` 里 `default: true` 的码 |
| 资源 | 始终 | `factory/templates/prototype/{行业码}/` |
| 派发 | 本次选中的端在 `clients` 里 | 转给 `factory/skills/{行业码}-{端}-prototype/SKILL.md`。先读该技能全文，条件成立的每一行都写进该端页面 |
| 组件行 | `library` 为真 | 对得上的组件沿用 `library.md` 该行。对不上的按该端 token 和字段造块 |
| 派发 | 端不在 `clients`，且 `fallback` 有值 | 转给 `factory/skills/{fallback}-{端}-prototype/SKILL.md`。不套用另一行业的皮肤 |

### 1.4 端不在 `clients`，且没有 `fallback`等
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 端不在 `clients`，且没有 `fallback` | 始终 | 停下并记下缺口。 |
| 新增行业 | 始终 | 不在本文件加行业说明。只增加目录、`industry.yaml`、需要的端目录和对应端技能。 |

## 2. 布局与组件
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 布局 | 始终 | 按 `factory/templates/ui/patterns.md`。 |
| 广告、菜单、图标、边缘和页面切换 | 始终 | 按 `factory/templates/ui/blocks.md`。 |
| 组件 | 始终 | 只使用 `factory/templates/prototype/components.md` 的 `data-ui`。 |

### 2.1 `library` 为真的 PC等
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 链接 | 始终 | 原样复制本端样式和地区样式，页面只链接这些文件 |
| 组装 | 始终 | 再按 `library.md` 的顺序组装。每一行的元素、类、令牌和宽高照写。父级以该端 `containers.md` 为准 |
| 禁止 | 始终 | 不写色值，不改模板样式。造块用该端已有类和 token |

### 2.2 `regions`
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 非空且本次有 pc、app 或 h5 | 始终 | `data-region` 只写地区码。未选地区用 `region_default`。地区样式文件名与该码相同 |
| `rtl` | 地区在其中 | 从右向左 |
| 不写 | 管理端，或 `regions` 为空 | 不写 `data-region` |

## 3. 门禁
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 未返回 | 子会话还没返回 | `next_action` 保持 `/factory-phase prototype`。不跑门禁 |
<<<<<<< HEAD
| 区块 | 每一端页面已写完 | 主会话先运行该端的 `check_prototype_blocks.mjs`。不在子会话里跑。检查原因不写进门禁 |
=======
| 区块 | 每一端页面已写完 | 主会话先运行该端的 `check_prototype_blocks.mjs`。不在子会话里跑。三条原因不写进门禁 |
>>>>>>> origin/main
| 检查 | 全部端的区块检查都已通过 | 主会话运行 `node factory/bin/check_gate.mjs --phase prototype`。不在子会话里跑门禁。待造不阻断 |
| 页面和功能点要盖住发现里要做的页面和功能点 | 始终 | 页面和功能点要盖住发现里要做的页面和功能点。 |
| 页面内容和操作要盖住数据模型的实体、字段，以及 `ope | 始终 | 页面内容和操作要盖住数据模型的实体、字段，以及 `openapi.yaml` 的路径。 |
| 样例多于 10 条 | 始终 | 样例多于 10 条。字典、状态、枚举的查询是下拉，列表显示字典里的值。 |
| 元素在 Design Token 和组件库容器内 | 始终 | 元素在 Design Token 和组件库容器内。 |
| 样式与组件 | `library` 为真 | 样式与模板一致，地区码对得上，链接、按钮和区域带组件库标记，本次选中的端有第一页。 |
| 工具栏每个按钮有操作路径 | 始终 | 工具栏每个按钮有操作路径。不是保存却提示「已保存」，或按钮没有响应，都不能通过。 |
| 通过后 | 主会话门禁通过 | 运行 `node factory/bin/render_deliverables.mjs`。 |
| 通过后 | 主会话门禁通过 | `next_action` 写成 `/factory-phase task-plan`。 |

每回合最后写 `FACTORY_CHECKPOINT`。
