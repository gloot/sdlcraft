# 工具适配

## 流程正文只在 `factory/phases/` 和 `factory/commands/`。各工具只挂入口。
| 工具 | 自动注入 | 拦截 | 没有钩子时 |
| --- | --- | --- | --- |
| Cursor | `.cursor/hooks.json` 的 sessionStart、beforeSubmitPrompt、preCompact、stop。子智能体只从当前项目 `.cursor/agents/` 和用户主目录 `.cursor/agents/` 加载 | preToolUse 拒绝跳任务；beforeShellExecution 拒绝未审查的提交和推送 | 项目 `AGENTS.md` 热规则 |
| Claude Code | `factory/hooks/claude-settings.fragment.json` 合并进 `.claude/settings.json` | 同一片段里的 PreToolUse | 项目 `CLAUDE.md` 热规则 |
| ZCode | 工作区 `AGENTS.md` 热规则。命令在 `.zcode/commands` | 随 ZCode 插件钩子另行适配 | 热规则必须写在工作区 `AGENTS.md` 正文里 |
| Kimi Code | 无同等钩子 | 无 | `/skill:factory-start` 与项目 `AGENTS.md` |
| Codex | 无同等钩子 | 无 | 项目 `AGENTS.md` |
| DeepSeek Harness | 插件在提交斜杠命令时附上磁盘快照 | 插件命令必须 `agent.submit`，否则正文不进会话 | `.agents/skills` |

业务项目安装时，`scripts/install.ps1` 把 `factory/HOT.md` 追加到已有的 `CLAUDE.md` 和 `AGENTS.md`，标记为 `<!-- ai-factory:start -->`。不覆盖项目原有说明。

Cursor 用户级钩子由 `node scripts/sync-cursor.mjs` 写到用户目录 `.cursor/hooks.json`，这样未复制工厂目录的项目也会自动检查。
