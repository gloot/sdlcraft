# 管理端容器
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 落位 | 始终 | 组件必须落在下表的容器里。对不上、且本文件没有该容器时，停下并记下缺口。不要新造容器，也不要写 `style`。标签层级按 `regions.md` 的同名节，不在本文件重写 |

## 容器
| 组件 | 容器 |
| --- | --- |
| 查询输入、下拉 | `data-part="query"`。结构按 `regions.md` 的「查询」节 |
| 该管理端页面操作里写了的新增、修改、删除、导入、导出 | `data-part="toolbar"`。结构按 `regions.md` 的「工具栏」节。这些按钮不抄到 `pc`、`app`、`h5`。查看和状态动作不放这里 |
| 行内修改、查看、状态切换 | 按 `regions.md` 的「列表和分页」操作列。只放该行状态允许的动作，写 `data-when`。醒目动作用 `data-tone="danger"` |
| 工具栏里的状态动作 | 同一动作一个按钮，写 `data-when` 和 `:disabled`。未选中，或选中行状态不允许时不可点 |
| 页面操作含删除 | 表格首列 `type="selection"`，工具栏有「删除」，`data-action="remove"`。没写删除就不放这两处 |
| 新增、编辑、查看 | 没有同名编辑页时按 `regions.md` 的「弹窗表单」。查看时控件不可编辑 |
| 已有编辑页 | 列表的新增、修改用 `data-action="open-tab"` 打开该页新标签。列表不再放同一张弹窗 |
| 弹窗里的文本域 | 按 `regions.md` 的「弹窗表单」整行槽。最低高度 75px |
| 独立标签页里的文本域 | 按 `regions.md` 的「独立标签」。最低高度 75px |
| 富文本 | 文本域加 `data-editor="tinymce"`。页面不写编辑器说明 |
| 行选中 | `@row-click="selectRow"` 和 `:row-class-name="rowClass"`。`selectRow(row)` 把该行记到 `picked`。`rowClass` 在该行返回 `is-on`，背景 `--admin-row-on`。不打开抽屉或弹窗。只改布尔值不算选中 |
| 需要抽屉时 | 页面总览写了抽屉才按 `regions.md` 的「详情」。浅实线和项名列浅底由 `layout.css` 承担。表格与相邻文字间距 `--admin-drawer-gap` |
| 一对多组成 | 编辑页内可编辑。用 `data-part="many"` 的 `el-table`，格内是输入或下拉。至少一行写 `data-keep="1"`，该行没有删除。其余行可追加、可删除。多图用 `el-carousel`，并有添加和删除 |
| 独立标签表单 | 按 `regions.md` 的「独立标签」。不放进列表，也不放进弹窗。列表的新增、修改、查看默认弹窗。超过 30 个表单项且用户同意，或写了「独立标签」，才用本行。没有这个标记就继续用弹窗 |
| 左栏索引或树 | `data-part="index"` |
| 右栏或中栏 | `data-part="main"`。左中右的右栏用 `data-part="side"` |
| 指标 | `.metric-card`，一行四列，`span` 为 6 |
| 图表 | `data-part="chart"` 的 `.chart` |
| 审核 | `data-part="audit"` 的弹窗。结果半行，原因整行 |
| 短提示 | `p.op-hint`，`title="非实现界面"`。可见文字只有提示语。圆角，12 号字 |
| 当页名称 | 标签。主区顶部不写 `h1` 或 `h2` |

## 宽高
| 名称 | 标记 | 宽 | 高 |
| --- | --- | --- | --- |
| 指标 | `.metric-card` | 一行四列 | 最低 88，不是方块 |
| 图表 | `.chart` `data-span="chart"` | 主区全宽 | 高随宽，16:7 |
| 弹窗 | `data-part="dialog"` | 680 | 随字段 |
| 半行字段 | `el-col` `span` 12 | 半行 | 控件高 32 |
| 整行字段 | `el-col` `span` 24 | 整行 | 文本域最低 75 |

按钮高、主色和外壳尺寸以 `layout.css` 与 Element Plus 为准。
