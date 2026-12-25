## 创建项目及模块，以及其他端的需求

### 目录结构
- 项目开发空间下有 `{app}-business`（后端业务）、`{app}-ui`（VUE3）、`{app}-mall`、`{app}-app`、`{app}-mp` 
- `{app}-business` 下才是　`{app}-api`、`{app}-modules`、`{app}-base`
- `{app}-ui`、`{app}-mall`、`{app}-app` 直接从 `D:/projects/ai-projects/claudes/ruoyi-base/weis-backend` 拷贝(忽略已安装的包，或根据.gitignore忽略)
- 参考以下内容，补充到 factory/template/backend/AGENTS.md,CLAUDE.md

### 管理后台 UI — `{app}-ui`（80，Vue 3）

```bash
cd {app}-ui && npm install
npm run dev            # Vite；登录等走 8080，商品接口 /product 与 /open 转到 8081
npm run build:prod     # 生产构建
npm run build:stage    # 预发构建
npm run preview
```

- 环境文件：`.env.development` / `.env.production` / `.env.staging`。变量前缀是 `VITE_`，代码里用 `import.meta.env` 读取。不要新增 `VUE_APP_`。
- 开发代理：`vite.config.js` 把 `/dev-api/product`、`/dev-api/open` 转到 `http://localhost:8081`，其余 `/dev-api` 转到 `http://localhost:8080`。
- **新业务模块接口**：按 `src/api/{module}/{func}.js` 放置（一模块一目录、一功能一文件），通过 `@/utils/request` 发请求。`request` 的 `baseURL` 是 `import.meta.env.VITE_APP_BASE_API`。参考 `src/api/product/category.js`。
- 页面放 `src/views/{module}/`，状态用 Pinia（`src/store/modules/`），组件用 Element Plus。

### PC 商城 `{app}-mall` / 移动 APP `{app}-app` / 小程序 `{app}-mp`

```bash
cd {app}-mall && pnpm install && pnpm dev | pnpm build | pnpm lint | pnpm preview
cd {app}-app  && flutter pub get && flutter run && flutter test
# 中国大陆镜像：PUB_HOSTED_URL=https://pub.flutter-io.cn  FLUTTER_STORAGE_BASE_URL=https://storage.flutter-io.cn
```

- `{app}-mall` 同时有 `pnpm-lock.yaml` 和 `package-lock.json`。安装时跟住已经在用的那一份锁。
- `{app}-mp` 用微信开发者工具打开工程目录。本机工具示例：
  `D:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat open --project <{app}-mp 绝对路径>`。