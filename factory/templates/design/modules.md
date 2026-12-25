# 模块与包

## 模块名
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 列 | 始终 | 模块、目录、职责 |
| 行 | 始终 | 一行一个模块。模块码与发现文档「模块分组」相同 |

## 包名
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 列 | 始终 | 模块、实现包、契约包 |
| 实现包 | 始终 | `{basePackage}.modules.{模块码}` |
| 契约包 | 始终 | `{basePackage}.api.{模块码}`。两列都是 Java 包，不写目录名，也不写成 `{basePackage}.{模块码}` |

## 行业

- industry: shop

行业码对应 `factory/templates/prototype/` 下的目录。默认 `shop`。

## 端
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 保留 | 始终 | 只保留本需求要做的端 |
| 管理后台 | 始终 | 写成 `- id: admin`。这是原型目录用的机器标识 |
| 其他端 | 始终 | `pc`、`app`、`h5` 照写 |
| 用词 | 功能名称和接口路径 | 不写 admin |

- id: admin
- id: pc

## 地区
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 多行 | `regions` 非空且含 PC、App 或 H5 | 可以多行。取值来自 `regions` |
| 未选 | 同上 | 写 `region_default` |
| 不区分 | `regions` 为空，或只有管理端 | 删掉 `- region:`，改写「不区分地区。」 |

- region: eu

## 上下文
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 列 | 始终 | 模块、context-path |
| 行 | 每个实现模块 | 一行 |
| 路径 | 始终 | `context-path` 写成 `/{模块码}`，并写入该模块 `application.yml` 的 `server.servlet.context-path` |
| 禁止 | 始终 | 不以 `/admin` 开头 |

## 栈

- 基线：ruoyi-base 或用户指定
- 管理端：{app}-ui（从 RuoYi-Vue3 拷贝，Vue 3 + Vite + Element Plus + Pinia）
- 验证命令：
