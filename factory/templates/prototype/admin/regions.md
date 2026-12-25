# 管理端区域
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 容器 | 始终 | 列表、弹窗、详情和独立标签只用下面各节的容器。标记与 `containers.md` 相同 |
| 字段 | 始终 | 字段名换成该页数据模型的英文驼峰。标签换成该页页面总览里的项名。不把参考页里的字段抄进业务页 |
| 组件 | 始终 | 查询、表单、表格、分页和按钮都用 `el-` 开头的组件。不写裸 `input`、`select`、`button`。不另写控件样式。样式只用 Element Plus 自带样式 |
| 宽度 | 始终 | 查询控件用模板已有的 `w-200`、`w-308`。这不是新样式 |
| 页标签 | 始终 | 用 `el-tag`，不用 `span` |
| 顶栏 | 始终 | 外壳参照 `RuoYi-Vue3` 的 `src/components/TopNav/index.vue`。顶部菜单是模块 |
| 侧栏 | 始终 | 只渲染当前顶部项的子菜单。一项是一个业务对象 |
| 状态操作 | 始终 | 留在这一页。行内只显示该行状态允许的动作。工具栏按钮在选中行允许时才可点。点后留在本页并改这一行的状态。不按状态另做菜单 |
| 切换顶部项 | 点击另一个顶部项 | 侧栏换成该组子菜单，并打开该组第一页 |
| 侧栏禁止 | 始终 | 不写 `el-sub-menu v-for="group in menu"`。不写 `default-openeds` 把所有顶部项一起展开 |

## 查询
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制本节代码块的标签层级。只换该项名和字段名。代码块里的「项名称」「状态」不进业务页 |
| 来源 | 始终 | 查询、列和表单字段只取该页页面总览、该页数据模型和该页界面说明。不从别的页面抄。查询标签取该行「查询项」 |
| 嵌套 | 始终 | 控件放在 `el-form-item` 里。标题写在该项的 `label` 上。不把标题写在控件上。不用 `prepend` 当标题。不用注释把控件隔开 |
| 间隔 | 始终 | 用模板里 `.el-form-item` 的外边距 |
| 控件 | 始终 | 只用单行 `el-input`、`el-select`、`el-date-picker`、`el-input-number`。不用 `textarea`，也不给 `el-input` 写 `type="textarea"` |
| 尺寸 | 始终 | Element Plus 默认尺寸。不写 `size`，不写 `size="small"` |
| 宽度 | 始终 | 输入、下拉、数字和单日选择用 `w-200`。日期范围用 `w-308`。不新造宽度类，不写 `style`。分列后仍带这些宽度类 |
| 字典 | 字典、状态、枚举 | `el-select`。`v-model` 初值等于第一条 `el-option` 的 `value`。打开时框内是该条的标签。查询下拉不写 `clearable`，不用 placeholder 代替选中值 |
| 初值 | 样例里的状态下拉 | 页面数据里 `queryParams.status` 的初值是 `enabled`。打开时框内显示「启用」 |
| 排列 | 一项能排开 | 用下面的单行代码块 |
| 排列 | 放不下 | 用下面的多行代码块。一行四项。每个查询项一个 `el-col`，`span` 为 6。查询和重置只占最后一个 `el-col` |
| 按钮 | 始终 | 查询和重置放在全部查询项之后，不插在查询项中间 |

单行代码块：

```html
<el-form data-part="query" :model="queryParams" ref="queryForm" :inline="true" label-width="70px">
  <el-form-item label="项名称" prop="itemName">
    <el-input v-model="queryParams.itemName" class="w-200" clearable></el-input>
  </el-form-item>
  <el-form-item label="状态" prop="status">
    <el-select v-model="queryParams.status" class="w-200">
      <el-option label="启用" value="enabled"></el-option>
      <el-option label="停用" value="disabled"></el-option>
    </el-select>
  </el-form-item>
  <el-form-item>
    <el-button type="primary" data-action="filter">查询</el-button>
    <el-button data-action="filter">重置</el-button>
  </el-form-item>
</el-form>
```

多行代码块：

```html
<el-form data-part="query" :model="queryParams" ref="queryForm" :inline="true" label-width="70px">
  <el-row :gutter="10">
    <el-col :span="6">
      <el-form-item label="项名称" prop="itemName">
        <el-input v-model="queryParams.itemName" class="w-200" clearable></el-input>
      </el-form-item>
    </el-col>
    <el-col :span="6">
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="w-200">
          <el-option label="启用" value="enabled"></el-option>
          <el-option label="停用" value="disabled"></el-option>
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="6">
      <el-form-item>
        <el-button type="primary" data-action="filter">查询</el-button>
        <el-button data-action="filter">重置</el-button>
      </el-form-item>
    </el-col>
  </el-row>
</el-form>
```

## 工具栏
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制下面代码块的标签层级。每个按钮一个 `el-col`，`span` 为 1.5 |
| 位置 | 列表 | 一行，放在查询之后、表格之前。不换行 |
| 按钮 | 始终 | 只放该页页面操作里写了的按钮。没写的不放 |

```html
<el-row data-part="toolbar" class="mb8" :gutter="10">
  <el-col :span="1.5">
    <el-button type="primary" plain data-action="open-dialog">新增</el-button>
  </el-col>
</el-row>
```

## 列表和分页
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制本节代码块。只换项名和字段名。代码块里的「项名称」「操作名」不进业务页 |
| 列 | 页面总览写了列 | 按结果重复普通列代码块。根占满所在父级，不写整页像素宽 |
| 行点击 | 始终 | `selectRow(row)` 把该行记到 `picked`。`rowClass` 在该行返回 `is-on` |
| 状态列 | 该列是状态字典 | 用状态列代码块，不用 `span`。标签文字换成该字典值，`type` 按该值的色调 |
| 操作列 | 操作里有查看或状态动作 | 用操作列代码块，放在最后。动作用 `el-link`。`操作名` 换成该页操作 |
| 删除 | 页面操作含删除 | 表格最前加一列 `type="selection"`。没写删除就不加 |
| 分页 | 始终 | 用分页代码块，放在表格下面 |

普通列：

```html
<el-table :data="rows" data-part="table" @row-click="selectRow" :row-class-name="rowClass">
  <el-table-column label="项名称" prop="itemName" align="center"></el-table-column>
</el-table>
```

状态列：

```html
<el-table-column label="项名称" align="center">
  <template #default="scope">
    <el-tag :type="scope.row.tone">项名称</el-tag>
  </template>
</el-table-column>
```

操作列：

```html
<el-table-column label="操作" align="center">
  <template #default="scope">
    <el-link type="primary" :data-when="scope.row.status">操作名</el-link>
  </template>
</el-table-column>
```

分页：

```html
<div data-part="pagination">
  <el-pagination background layout="total, sizes, prev, pager, next, jumper" :total="0"></el-pagination>
</div>
```

## 弹窗表单
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制本节代码块。只换项名和字段名。代码块里的「项名称」不进业务页 |
| 使用 | 没有同名编辑页 | 新增、修改、查看用本节代码块。查看时控件不可编辑 |
| 网格 | 始终 | 每个表单项重复半行槽，`span` 为 12。标题写在 `el-form-item` 的 `label` 上 |
| 长文本 | 需要长文本 | 改用整行槽，`type="textarea"`，`span` 为 24 |
| 按钮 | 始终 | 放在 `template #footer` |
| 宽度 | 始终 | 弹窗宽 680。字段占满所在列，不写整页像素宽 |

```html
<el-dialog v-model="open" width="680px" data-part="dialog">
  <el-form label-width="80px">
    <el-row :gutter="16">
      <el-col :span="12">
        <el-form-item label="项名称" prop="itemName">
          <el-input v-model="form.itemName"></el-input>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="项名称" prop="itemText">
          <el-input v-model="form.itemText" type="textarea"></el-input>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
  <template #footer>
    <el-button type="primary" data-action="save">确定</el-button>
    <el-button data-action="close">取消</el-button>
  </template>
</el-dialog>
```

## 详情
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制本节代码块。只换项名。代码块里的「项名称」不进业务页 |
| 使用 | 页面总览写了抽屉 | 用本节代码块。正文表格占满抽屉 |
| 未写 | 页面总览没写抽屉 | 不放 |

```html
<el-drawer v-model="detailOpen" direction="rtl" data-part="detail">
  <el-table :data="detailRows">
    <el-table-column label="项名称" prop="label"></el-table-column>
    <el-table-column label="值" prop="value"></el-table-column>
  </el-table>
</el-drawer>
```

## 独立标签
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 骨架 | 始终 | 复制本节代码块。只换项名和字段名。代码块里的「项名称」不进业务页 |
| 使用 | 同一表单超过 30 项且用户同意，或写了「独立标签」 | 用本节代码块。本页没有列表 |
| 网格 | 始终 | 每个表单项重复半行槽，`span` 为 12。标题写在 `el-form-item` 的 `label` 上 |
| 长文本 | 需要长文本 | 仍用 `span` 为 12 的槽，`type="textarea"` |
| 保存 | 始终 | 放在字段之后的 `.form-actions`，不放进工具栏 |
| 宽度 | 始终 | 表单占满所在父级，不写整页像素宽 |

```html
<section data-layout="config" data-part="form-page" data-form="tab">
  <el-card shadow="never">
    <template #header>项名称</template>
    <el-form label-width="80px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="项名称" prop="itemName">
            <el-input v-model="form.itemName"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </el-card>
  <div class="form-actions">
    <el-button type="primary" data-action="save">保存</el-button>
  </div>
</section>
```

## 实现对照
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 时机 | 实现阶段 | 把同一区域写成 Vue 页面时对照下面的组件。原型仍用上面的 Element Plus 结构。不把系统管理页的字段带进业务页 |
| 列表区域 | 查询、工具栏、表格、分页 | `src/views` 里的列表页。只取这几块区域的结构，不抄字段 |
| 顶栏菜单 | 始终 | `src/components/TopNav/index.vue` |
| 分页 | 始终 | `src/components/Pagination/index.vue` |
| 工具栏右侧 | 始终 | `src/components/RightToolbar/index.vue` |
| 状态列 | 始终 | `src/components/DictTag/index.vue`。原型仍按色调上色，不用 `dict-text` |
| 富文本 | 始终 | `src/components/Editor/index.vue`。原型用文本域，并写 `data-editor="tinymce"` |
| 图片 | 始终 | `src/components/ImageUpload/index.vue` |
| 文件 | 始终 | `src/components/FileUpload/index.vue` |
| 树选择 | 始终 | `src/components/TreeSelect/index.vue` |

## 扩展
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 加一节 | 人工新增一种区域 | 新起一个 `##` 标题。下一行就是本文件这种三列表。代码块放在该表后面，不插在标题和表之间 |
| 骨架 | 始终 | 标签层级、控件和间距只写在该节。代码块里的「项名称」「状态」只说明写法，业务页换成该页页面总览的项名 |
| 引用 | 技能、区块或页面索引要提到同一区域 | 只写「按 `regions.md` 的该节」。不把控件、间距、按钮顺序再写一遍 |
| 门禁 | 新节要被机器核对 | 人再补 `check_gate` 的一条失败。模型不改已通过的需求规格和界面说明 |
| 反复违规 | 同一结构多次生成仍错，而该节没写 | 人补该节的一行，再重新生成。不把原型倒写进需求规格或界面说明 |
