# 原型外壳
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 生成 `prototype/index.html` 时复制 `shell.html`，只填 `first` 里各端的第一页。不写顶栏。不写 `MOCK`。 |

## 布局

1. 左侧 `aside data-shell="side"` 宽 76px。从上到下四个 60px 正方形按钮：
   - `data-client="admin"`：管理后台
   - `data-client="pc"`：PC Web
   - `data-client="app"`：APP
   - `data-client="h5"`：H5小程序
2. 端菜单右侧是 `aside data-shell="region"`。本次有两个及以上地区，且当前端是 `pc`、`app` 或 `h5` 时显示。按钮的 `data-region` 是地区码，文字是该行业已有的地区名。默认地区带 `is-on`。管理端、没有地区或只有一个地区时，这一栏保持 `hidden`，里面不放按钮。点击后向 `#stage` 发送 `{ type: "region", region }`，由页面里的 `copy.js` 切换全部 `data-copy`。业务页不放地区按钮，也不放文案表。
3. 右侧 `iframe id="stage" name="stage"`。点击正方形只更换这个框架的地址，并设置 `data-frame`。`admin`、`pc` 用 `desktop`。`app`、`h5` 用 `phone`。
4. 样式只链接 `ui.css`。有文案的业务页再链接 `copy.js`。`COPY` 的键来自界面说明的文案表，值是 `{ default: 默认文案 }`。页面上的句子写在原按钮或提示里，并加 `data-copy="键"`。可见文字用默认文案。不把文案表、键名或「文案」放进页面。

## 页面文件

页面总览的每一页写成 `prototype/{端}/{页面名}.html`。后缀只用 `html`。一个文件只放这一页，不用多个 `section` 表示多页，也不用地址哈希切换页面。页与页的跳转写目标文件名。

`first` 的值是该端页面总览第一页的相对路径。本次没有的端留空字符串，舞台显示「本次无此端」。本次选中的端必须填已有页面，不得留空。地区按钮的 `data-region` 只写地区码。禁止为了填满四个按钮而编造页面。
