# 行业模板形状

## 文件
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 复制 | 新增行业 | 复制 `shop-v2` 整目录，目录名改为行业码 |
| `industry.yaml` | 始终 | `code` 与目录名相同。`label` 用给用户看的名称。`default` 保持 false，除非要换成新的默认行业。`clients` 只写本次的 `pc`、`app`、`h5` |
| `tokens.md` | 始终 | 保留变量名全集。新行业只改值。语义表里的 PC 与 App、H5 成对出现 |
| `library.md` | 始终 | 七列：组件、元素、标记、令牌、宽高、父级、用于。没有的组件按该端 token、样式和字段造块 |
| `recipes.md` | 始终 | 三列：页面、端、槽位。槽位是 `data-part`，顿号表示先后 |
| `baseline.md` | 始终 | 四节：能力、页面、对象、组成 |
| 端目录 | 始终 | `pc`、`app`、`h5` 各自有 `pages/index.md`、`containers.md`、`regions.md`、皮肤 CSS 和脚本 |
| 技能 | 始终 | `factory/skills/{行业码}-pc-prototype/SKILL.md`，以及 app、h5 两份。路径改为新目录 |
| 管理端 | 始终 | 不放进该行业目录，也不改 admin 模板 |
| 已有行业 | 始终 | 不改 `shop` 和 `general` |

## 缺口
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 缺组件 | 组件库没有该块 | 按该端 token、样式和字段造块。不写色值，不换另一端的皮肤 |
| 缺顺序 | 配方没有该页 | 从组件库按页面总览自上而下选块，并把该页补进 `recipes.md` |
