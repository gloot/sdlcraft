## 1. 项目
| 目录 | 作用 |
| --- | --- |
| 说明 | {{项目描述}} |
| `{{app}}-business` | 后端业务。其下才是 `{{app}}-api`、`{{app}}-modules`、`{{app}}-base` |
| `{{app}}-ui` | 管理后台，Vue 3，端口 80 |
| `{{app}}-mall` | PC 商城 |
| `{{app}}-app` | 移动 App |
| `{{app}}-mp` | 微信小程序 |

稳定后端在 `D:/projects/ai-projects/claudes/ruoyi-base/weis-backend`。模拟登录用这里的管理端，不把业务写进该目录。

## 2. 后端

在 `{{app}}-business` 执行。先加载项目空间的 `.env`。

```bash
mvn clean package -DskipTests
mvn spring-boot:run -pl {{app}}-modules/{{app}}-{{module}}
```

稳定后端：

```bash
cd D:/projects/ai-projects/claudes/ruoyi-base/weis-backend
mvn spring-boot:run -pl weis-manage/weis-admin
```

默认账号 `admin/admin123`。验证码为数学计算。

## 3. 管理后台 UI — `{{app}}-ui`（80，Vue 3）

```bash
cd {{app}}-ui && npm install
npm run dev
npm run build:prod
npm run build:stage
npm run preview
```

- 环境文件：`.env.development`、`.env.production`、`.env.staging`。变量前缀是 `VITE_`。admin 模块保持 `VITE_APP_BASE_API`，用 `import.meta.env` 读取。不要新增 `VUE_APP_`。
- 开发代理：`vite.config.js` 把 `/dev-api/product`、`/dev-api/open` 转到 `http://localhost:8081`，其余 `/dev-api` 转到 `http://localhost:8080`。
- 页面放 `src/views/{module}/`，状态用 Pinia（`src/store/modules/`），组件用 Element Plus。

### 3.1 前端接口
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 范围 | 始终 | 只用于 `{{app}}-ui`。不用于商城、App、小程序 |
| admin 模块 | 始终 | 保持 `VITE_APP_BASE_API`。系统接口仍走原有 `baseURL` |
| 其他业务模块 | 始终 | 每个环境定义文件写 `VITE_APP_{模块码大写}_API`。`src/api/{模块码}/{业务接口}.js` 写 `export const hostPort = process.env.VITE_APP_{模块码大写}_API`。`url` 写成 `hostPort + '/方法路径'` |

## 4. PC 商城 `{{app}}-mall` / App `{{app}}-app` / 小程序 `{{app}}-mp`

```bash
cd {{app}}-mall && pnpm install && pnpm dev
cd {{app}}-app && flutter pub get && flutter run && flutter test
```

- 大陆镜像：`PUB_HOSTED_URL=https://pub.flutter-io.cn`，`FLUTTER_STORAGE_BASE_URL=https://storage.flutter-io.cn`。
- `{{app}}-mall` 若同时有 `pnpm-lock.yaml` 和 `package-lock.json`，安装跟住已经在用的那一份锁。金额用 `decimal.js`。
- `{{app}}-mp` 用微信开发者工具打开工程目录。本机示例：`D:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat open --project <{{app}}-mp 绝对路径>`。

## 5. 约束

- 新模块按 `factory/templates/backend/module.md`。实现路径是 `{{app}}-business/{{app}}-modules/{{app}}-{{module}}`。
- 依赖按 `factory/templates/backend/baseline.md` 按需添加。实体继承 `com.weis.common.core.domain.BaseEntity`。
- 端口、数据库、Redis、上传目录只写在 `.env`。`.env` 不提交。
- 契约与实现分开。实现模块独立启动。
- 表变更留下可执行脚本，并写升级与回滚。
- 业务代码禁止 mock 和注释占位。
- 创建和合并 PR ⇒ 调用 Gitea API。token 只读仓库根 `gitea.local` 的 `GITEA_TOKEN`。
- `gitea.local` ⇒ 写入 `.gitignore`。禁止把 token 写入本文件或提交。

## 6. 验证

- 单元测试：`node factory/bin/run_test.mjs --root <项目空间> --cwd <项目空间>/{{app}}-business -- mvn -pl {{app}}-modules/{{app}}-{{module}} test "-Dtest=*Test"`。
- 集成测试：同一脚本，`"-Dtest=*IT"`。不重跑单元测试，不监听端口。
- 脚本载入项目空间 `.env`。不把值写入文档。业务端口 `8081`，管理端端口 `8080`。
- 需要登录的接口，先启动 `weis-backend` 的管理端，再调业务模块。
- 失败记失败项，不改用另一套启动命令重试。
