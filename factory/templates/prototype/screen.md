# 原型页

- 文件：prototype/<端>/<页面>.html。一页一个文件，后缀只用 html
- 外壳：prototype/index.html 的正方形按钮把 `#stage` 打开到该文件
- 骨架：PC、App、H5 的列表用 screen.html，表单用 form.html，详情用 detail.html，整页状态用 state.html。管理端改执行 admin-prototype 技能
- 关联 US：
- 外壳不写 MOCK。业务页也不写 MOCK
- data-client：admin、pc、app、h5 之一
- data-region：该行业 `regions` 非空时，PC、App、H5 用其中的码，默认 `region_default`，可以多选。`regions` 为空和管理端不写
- data-nav：replace、push、tab 之一
- data-ui：只使用 components.md 中的名称
- mock 数据要点：
- 可切换状态：loading、ready、empty、none、error、denied
