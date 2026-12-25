# 后端项目与模块
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 说明 | 始终 | 稳定工程在 `D:/projects/ai-projects/claudes/ruoyi-base/weis-backend`。发布 `com.weis:shopz:1.0-SNAPSHOT`、`weis-common`、`weis-framework`、`weis-manage`。仓库镜像用本机 Maven `settings.xml` 的阿里云配置。业务工程不引用该目录的源码路径。 |

## 1. 新建项目（B1）

- 源码目录 ⇒ 建立 `{app}-business`、`{app}-ui`、`{app}-mall`、`{app}-app`、`{app}-mp`。
- `{app}-api`、`{app}-modules`、`{app}-base` ⇒ 只放在 `{app}-business` 下。
- 这三个骨架 ⇒ 从 `factory/templates/backend/` 的 `app-api`、`app-modules`、`app-base` 拷贝，再把 `app` 换成项目名。
- `{app}-ui` ⇒ 从 `D:/projects/ai-projects/claudes/ruoyi-base/RuoYi-Vue3` 拷贝。
- `{app}-mall` ⇒ 从 `D:/projects/ai-projects/claudes/ruoyi-base/weis-mall` 拷贝。
- `{app}-app` ⇒ 从 `D:/projects/ai-projects/claudes/ruoyi-base/weis-app` 拷贝。
- 拷贝 ⇒ 跳过 `node_modules`、`dist`、`build`、`.dart_tool`，以及源目录 `.gitignore` 已忽略的安装产物。
- 基线没有小程序目录 ⇒ 按微信小程序基础组件新建 `{app}-mp`，不从 `weis-backend` 拷贝。
- 父 POM ⇒ `com.weis:shopz:1.0-SNAPSHOT`。
- 项目空间根 ⇒ 同时写入 `AGENTS.md` 和 `CLAUDE.md`，内容按 `factory/templates/backend/AGENTS.md`，各不超过 200 行。
- 同时 ⇒ 按 `factory/templates/backend/.env.example` 写 `.env.example`。真实值只写在 `.env`。
- `.gitignore` ⇒ 加入 `gitea.local`。该文件只放本机 `GITEA_TOKEN`，不创建内容，不提交。

## 2. 契约模块（B2）

- 路径 ⇒ `{app}-business/{app}-api/{app}-api-{module}`。
- Java 包 ⇒ `{basePackage}.api.{module}`。禁止写成 `{basePackage}.{module}`。仓库里已有直接包名也不沿用。
- `parent` ⇒ `{app}-api`，`groupId` `com.weis`，`version` `1.0-SNAPSHOT`。
- `modelVersion` ⇒ `4.0.0`。
- `artifactId` ⇒ `{app}-api-{module}`。
- `dependencies` ⇒ 按 `factory/templates/backend/baseline.md` 按需添加。契约模块必选 `lombok` 和 `weis-common`。不依赖 `weis-framework`。
- 没有打包插件 ⇒ 不写 `build`。
- 包内 ⇒ `entity`、`vo`、`dto`、`feign`。
- 写完 ⇒ 在 `{app}-business/{app}-api/pom.xml` 增加 `<module>`。

## 3. 实现模块（B3）

- 路径 ⇒ `{app}-business/{app}-modules/{app}-{module}`。
- Java 包 ⇒ `{basePackage}.modules.{module}`。禁止写成 `{basePackage}.{module}`。仓库里已有直接包名也不沿用。
- `parent` ⇒ `{app}-modules`，`groupId` `com.weis`，`version` `1.0-SNAPSHOT`。
- `modelVersion` ⇒ `4.0.0`。
- `artifactId` ⇒ `{app}-{module}`。
- `dependencies` ⇒ 按 `factory/templates/backend/baseline.md` 按需添加。必选 `weis-framework`、`{app}-base`、对应的 `{app}-api-{module}`、`mysql-connector-java`、`springfox-boot-starter`、`swagger-models` `1.6.2`、`spring-boot-devtools`（`optional`）。有定时任务才加 `weis-quartz`。不依赖 `weis-admin`、`weis-generator`。
- 实现模块 ⇒ Spring Web 来自 `weis-framework`。都提供端点与外部对接。不做成没有端点的库模块。不重复声明 `spring-boot-starter-web`。
- `build` ⇒ 保留 `spring-boot-maven-plugin`（`repackage`）和 `maven-war-plugin`。
- 包内 ⇒ `controller`、`mapper`、`service`、`utils`。控制器以 Controller 结尾。数据接口以 Mapper 结尾并继承 `BaseMapper`，不用 Repository。服务先写 `IXxxxService` 并继承 `IService`，再在 `service/impl` 写 `IXxxxServiceImpl` 并继承 `ServiceImpl`。其他类放进语义相符的包，没有则按常用包新建。基线第 2 节已有的类直接用，业务异常用 `ServiceException`，不另写一套。建表、更新表、数据迁移、菜单、角色、权限、用户和关联脚本写在轨道 `openspec/{track}/tasks/sqls`，全轨道共用 `schema.sql`、`data.sql`、`auth.sql`、`user.sql`，不以任务编号分文件。不放进本模块。菜单先写模块菜单，再写其下子菜单。
- 写完 ⇒ 在 `{app}-business/{app}-modules/pom.xml` 增加 `<module>`。
- 实现模块 ⇒ 独立启动，不依赖管理后台入口模块。
- `application.yml` ⇒ 写 `server.servlet.context-path: /{module}`。`{module}` 是模块码。上下文和接口路径都不以 `/admin` 开头。

## 4. 运行值（B4）

- 端口、数据库、Redis、上传目录、Druid 控制台 ⇒ 只从 `.env` 读取。
- `.env` ⇒ 不提交。
- 业务工程要扩展匿名路径 ⇒ `weis.security.framework-config=false`，由 `{app}-base` 继承 `SecurityConfig` 并实现 `extraPermitAll`。

## 5. 前端接口（B5）
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 范围 | 始终 | 只用于管理平台 `{app}-ui`。不用于 `{app}-mall`、`{app}-app`、`{app}-mp` |
| admin 模块 | 始终 | 保持 `VITE_APP_BASE_API` |
| 其他业务模块 | 始终 | 每个环境定义文件写 `VITE_APP_{模块码大写}_API`。`src/api/{模块码}/{业务接口}.js` 写 `export const hostPort = process.env.VITE_APP_{模块码大写}_API`。`url` 写成 `hostPort + '/方法路径'` |
