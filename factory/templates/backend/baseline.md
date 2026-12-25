# 基线能力
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 稳定工程在 `D:/projects/ai-projects/claudes/ruoyi-base/weis-backend`。父坐标 `com.weis:shopz:1.0-SNAPSHOT`。业务工程通过 Maven 使用这些构件，不引用该目录源码，不把业务写进这些模块。 |

## 1. 构件（C1）
| 构件 | 作用 | 业务子模块 |
| --- | --- | --- |
| `weis-common` | 实体基类、返回体、控制器基类、工具、注解 | 契约模块必选 |
| `weis-framework` | Web、安全、数据源、全局异常。已含 `spring-boot-starter-web` 和 `weis-common` | 实现模块必选 |
| `weis-api-system` | 系统契约 | 已由 `weis-framework` 带入。业务契约不直接依赖 |
| `weis-system` | 用户、角色、部门、菜单、字典、参数、日志 | 已由 `weis-framework` 带入。只调用，不修改 |
| `weis-quartz` | 定时任务 | 本任务有定时任务才加入实现模块 |
| `weis-generator` | 代码生成 | 业务子模块不依赖 |
| `weis-admin` | 管理端入口，端口 8080 | 业务子模块不依赖 |

## 2. 关键类（C2）

- 实体基类 ⇒ `com.weis.common.core.domain.BaseEntity`。落表字段是 `createBy`、`createTime`、`updateBy`、`updateTime`、`remark`。`searchValue`、`params` 不是表字段。
- 对应列 ⇒ `create_by varchar(64)`、`create_time datetime`、`update_by varchar(64)`、`update_time datetime`、`remark varchar(500)`。`id` 不在基类，由业务表定义类型。
- 树 ⇒ `com.weis.common.core.domain.TreeEntity`，继承 `BaseEntity`。
- 控制器 ⇒ 继承 `com.weis.common.core.controller.BaseController`。
- 列表 ⇒ `com.weis.common.core.page.TableDataInfo`。分页用 `com.weis.common.utils.PageUtils`。
- 写操作 ⇒ `com.weis.common.core.domain.AjaxResult`。
- 服务间 ⇒ `com.weis.common.core.domain.R`。
- 当前用户 ⇒ `com.weis.common.utils.SecurityUtils`。登录对象是 `com.weis.common.core.domain.model.LoginUser`。
- 业务异常 ⇒ `com.weis.common.exception.ServiceException`。全局处理是 `com.weis.framework.web.exception.GlobalExceptionHandler`。
- 匿名接口 ⇒ `com.weis.common.annotation.Anonymous`。操作日志用 `com.weis.common.annotation.Log`。
- 导出 ⇒ `com.weis.common.utils.poi.ExcelUtil`。
- 缓存 ⇒ `com.weis.common.core.redis.RedisCache`。
- 令牌 ⇒ `com.weis.framework.web.service.TokenService`。
- 安全链 ⇒ `com.weis.framework.config.SecurityConfig`。业务匿名路径由 `{app}-base` 的 `BaseSecurityConfig.extraPermitAll` 扩展。
- 系统对象 ⇒ `com.weis.common.core.domain.entity` 下的 `SysUser`、`SysRole`、`SysDept`、`SysMenu`、`SysDictData`。服务在 `com.weis.system.service`。只在任务需要时调用。

## 3. 按需依赖（C3）

- `{app}-business/{app}-api/{app}-api-{module}` ⇒ 必选 `weis-common` 和 `lombok`。不依赖 `weis-framework`、`weis-system`、`weis-admin`、`weis-quartz`、`weis-generator`。
- `{app}-business/{app}-modules/{app}-{module}` ⇒ 必选 `weis-framework`、`{app}-base`、对应契约模块、`mysql-connector-java`、`springfox-boot-starter`、`swagger-models` `1.6.2`、`spring-boot-devtools`（`optional`）。
- Spring Web ⇒ 来自 `weis-framework` 已有的 `spring-boot-starter-web`。实现模块不重复声明。每个实现模块都提供端点。
- 定时任务 ⇒ 才加 `weis-quartz`。
- 业务子模块 ⇒ 不依赖 `weis-admin` 和 `weis-generator`。
