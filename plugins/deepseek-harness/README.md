# DeepSeek Harness 插件

本插件把 AI 工厂接到 DeepSeek Harness（`dsh`）0.2。它注册斜杠命令，并把 `factory/skills/` 里的技能交给 `ctx.skills`。命令通过 `agent.followup` 进入当前会话。本宿主没有 Cursor 子会话，派出的角色改为在本会话加载对应技能。

命令：`/factory-start`、`/factory-resume`、`/factory-status`、`/factory-gate`、`/factory-next`、`/factory-reload`、`/factory-phase`。

## 安装

桌面版的配置名是 `desktop`，数据在用户目录 `.dsh`。不要用 `dsh web`，那是浏览器那一套。先完全退出桌面程序，再用安装目录里自带的命令。本机这一份是：

```powershell
& "D:\Users\gloot\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "link:D:/projects/ai-projects/claudes/ai-framework/plugins/deepseek-harness"
```

`link:` 指向仓库，工厂规则改了不用重装。装完重新打开桌面程序。

移除：

```powershell
& "D:\Users\gloot\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop remove ai-factory-harness
```

入口是 JavaScript，不需要先编译。不要给这个包声明 `@deepseek-ai/dsh-*` 的 peer 范围，安装器会按范围拒绝安装。

## 使用

在桌面版输入框执行：

```text
/factory-start 一句话需求
```

已有轨道时用 `/factory-resume`。技能按描述按需加载，名称与 `factory/skills/` 的目录名相同。产物写在当前项目的 `openspec/`。

## 和旧配置的差别

补丁是顶层的 `insert` 数组，不再写 `plugins:`。插件文件是 `src/index.js`。命令结果不再只回显文本：有 `followup` 时把命令正文交给当前会话。
