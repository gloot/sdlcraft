# 运行清单
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 实现交给测试前写好。创建时只读目标仓库已有的配置和启动说明，把命令写入下表。`{app}`、`{module}`、`<项目空间>` 必须换成实际值。测试只执行表内命令，不得再改命令。没有的依赖写「不适用」。 |

## 依赖
| 依赖项 | 用途 | 推荐方式 | 默认值 | 检查或启动命令 | 由谁准备 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| JDK | 后端 | 本机已装 | 8 | java -version | 机器已有 | 待检查 |
| Maven | 后端构建 | 本机已装 | 3 | mvn -version | 机器已有 | 待检查 |
| MySQL | 库 | 已有本机实例。没有时用 Docker | localhost:3306 / ry-cloud | 本任务要连库时，先确认 .env 行已就绪 | 用户 | 待检查 |
| Redis | 缓存 | 已有本机实例。没有时用 Docker | localhost:6379 / database 8 | 本任务要连库时，先确认 .env 行已就绪 | 用户 | 待检查 |
| .env | 测试与启动变量 | 对照 .env.example 查键，不记录值 | 键名以 .env.example 为准 | node factory/bin/check_env.mjs --root <项目空间> | 用户 | 待检查 |
<<<<<<< HEAD
| 管理端 | 登录与权限 | 稳定后端 weis-admin | 端口 8080 | 仅界面为要且登录为要时，按目标仓库启动说明 | 机器已有 | 待检查 |
| 业务服务 | 业务接口 | 目标仓库已有启动命令 | 端口 8081 | 仅界面为要且登录为要时，按目标仓库启动说明 | 机器已有 | 待检查 |
=======
| 管理端 | 登录与权限 | 稳定后端 weis-admin | 端口 8080 | 仅 ui-only 且登录为要时，按目标仓库启动说明 | 机器已有 | 待检查 |
| 业务服务 | 业务接口 | 目标仓库已有启动命令 | 端口 8081 | 仅 ui-only 且登录为要时，按目标仓库启动说明 | 机器已有 | 待检查 |
>>>>>>> origin/main
| 单元测试 | 当前实现模块的 *Test | run_test 载入 .env 后执行 Maven | 在 {app}-business | node factory/bin/run_test.mjs --root <项目空间> --cwd <项目空间>/{app}-business -- mvn -pl {app}-modules/{app}-{module} test "-Dtest=*Test" | 机器已有 | 待检查 |
| 集成测试 | 当前实现模块的 *IT | run_test 载入 .env 后执行 Maven | 在 {app}-business | node factory/bin/run_test.mjs --root <项目空间> --cwd <项目空间>/{app}-business -- mvn -pl {app}-modules/{app}-{module} test "-Dtest=*IT" | 机器已有 | 待检查 |
| Node | 管理端页面 | 本机已装 | 18 | node -v | 机器已有 | 待检查 |
| pnpm | 管理端页面 | 本机已装 | 9 | pnpm -v | 机器已有 | 待检查 |
| {app}-ui | 管理端页面 | 在 {app}-ui 目录启动 | 端口 80，VITE_APP_BASE_API=/dev-api | npm run dev | 机器已有 | 待检查 |

状态只用：待检查、已就绪、不适用。由谁准备只用：机器已有、用户。
