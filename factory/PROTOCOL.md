# AI工厂协议

- 热规则 ⇒ 以 `factory/HOT.md` 为准。
- 本文件 ⇒ 只保留流程索引。
- 阶段细节 ⇒ 只读当前阶段卡，禁止为了上下文完整加载其他阶段。

## 阶段
| 阶段 | 阶段卡 | 门禁 |
| --- | --- | --- |
| discovery | `factory/phases/discovery.md` | `node factory/bin/check_gate.mjs --phase discovery` |
| design | `factory/phases/design.md` | `--phase design` |
| prototype | `factory/phases/prototype.md` | `--phase prototype` |
| task-plan | `factory/phases/task-plan.md` | `--phase task-plan` |
| implement | `factory/phases/implement.md` | 任务环，见下 |
| test | `factory/phases/test.md` | `--phase task --task T1` |
| code-review | `factory/phases/code-review.md` | `--phase code-review` |
| release | `factory/phases/release.md` | `--phase release` |

<<<<<<< HEAD
## 其他栈
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 阶段卡 | `state/project.md` 的判定是其他栈，且阶段是 design、implement 或 test | 读 `factory/phases/<阶段>-other.md` |
| 阶段卡 | 判定是新项目或工作流栈 | 仍读上表阶段卡 |
| 基线 | 判定是其他栈 | 设计、实现和测试读 `existing/`。不改写成工作流栈的包名和命令 |

=======
>>>>>>> origin/main
- 没有 `node` ⇒ 把命令换成 `python factory/bin/check_gate.py`，参数相同。
- `implement` 与 `test` ⇒ 按任务串行循环。
- 当前任务测试门禁 `PASS` 之后 ⇒ 才进入下一任务。
- 全部任务 `passed` 之后 ⇒ 才进入 `code-review`。
- 程序清单有两个及以上模块 ⇒ 模块轨道停在测试通过。整合轨道见下表。单模块不读这张表。

## 程序
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 阶段 | 模块都已 tested | `integrate`，阶段卡 `factory/phases/integrate.md`，命令 `node factory/bin/program.mjs check --root <项目空间> --write` |
| 审查 | 整合核对通过 | 进入本文件第一张表的 `code-review`，只走一次 |

- `resume.md` 的 `next_action` ⇒ 写成一条命令，例如 `/factory-phase discovery`。
- 新增行业 ⇒ 只增加行业目录、`industry.yaml`、需要的端目录和对应端技能。不改 `factory/phases/prototype.md`，也不改 `factory/skills/prototype/SKILL.md`。规则在 `factory/HOT.md`。

## 书写
| 事项 | 条件 | 做法 |
| --- | --- | --- |
| 增补 | 阶段卡、技能、协议、热规则或模板说明 | 严格按 `factory/HOT.md` 的「9. 书写」 |
