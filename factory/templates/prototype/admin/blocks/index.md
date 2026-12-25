# 管理端区块
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 标记 | 始终 | 需求里出现下表的词时，复制总参考页里的对应标记。不另画容器。查询、工具栏、表格、弹窗的标签层级只按 `regions.md` 的同名节 |

## 区块
| 需求里的词 | 标记 | 来源 |
| --- | --- | --- |
| 查询、筛选、重置 | `data-part="query"` | `regions.md` 的「查询」节 |
| 页面操作里写了的新增、修改、删除、导入、导出 | `data-part="toolbar"` | 岗位管理。同一行，一个动作一个按钮。每个按钮有 `data-action`。查看和状态动作不放这里 |
| 表格、状态、行操作 | `data-part="table"` | `regions.md` 的「列表和分页」。字典列显示字典值。状态按色调上色。页面操作含删除时首列才是选择列 |
| 分页 | `data-part="pagination"` | 岗位管理 |
| 新增、编辑、查看、弹窗 | `data-part="dialog"` | 没有同名编辑页时按 `regions.md` 的「弹窗表单」。查看时不可编辑 |
| 选中行 | `is-on` | `@row-click="selectRow"` 和 `:row-class-name="rowClass"`。`selectRow(row)` 把该行记到 `picked`。`rowClass` 返回 `is-on`，背景用 `--admin-row-on`。不打开抽屉或弹窗。只改布尔值不算选中 |
| 抽屉 | `data-part="detail"` | 页面总览写了抽屉才按 `regions.md` 的「详情」 |
| 独立标签 | `data-part="form-page"` `data-form="tab"` | 按 `regions.md` 的「独立标签」。列表的新增和修改打开这一页，不再放同一张弹窗 |
| 一对多、多图 | `data-part="sku"`、`el-carousel` | 编辑页内可编辑。不能只读，也不能省略 |
| 看板、指标、图表、报表 | `page === 'board'` | 经营看板 |
| 左索引、右侧列表或配置 | `page === 'split'` | 左右 |
| 三栏联动 | `page === 'triple'` | 左中右 |
| 图表 | `data-part="chart"` | 经营看板 |
| 审核、通过、驳回 | `page === 'audit'`、`data-part="audit"` | 审核 |
| 日期、按钮、下拉 | `page === 'form'` | 表单样例 |
| 暂无数据、无权限 | 原列表区域 | 不单独做空状态页，也不做切换。由该页查询操作呈现 |
