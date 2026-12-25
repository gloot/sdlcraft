# 澄清产物如何通过门禁

澄清没有单独门禁。产物齐了之后运行：

```text
node factory/bin/check_gate.mjs --phase discovery
```

没有 `node` 时换成 `python factory/bin/check_gate.py --phase discovery`。规则在 `factory/gates.md` 的 `## discovery`。脚本确认列出的文件有内容，并且列出的标记出现。不检查格子里的句子，也不判断行业内容对不对。

失败写在 `state/gates/discovery.yaml`。
