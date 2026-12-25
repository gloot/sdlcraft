# gates

## discovery

<<<<<<< HEAD
file: state/project.md
=======
>>>>>>> origin/main
file: requirements/raw-requirement.md
file: requirements/discovery.md
file: requirements/clarification.md
file: requirements/checklist.md
file: requirements/requirement-spec.md
file: requirements/user-stories.md
file: requirements/review.md
file: requirements/pages.md
needle: requirements/pages.md :: ### 功能
needle: requirements/pages.md :: ### 用例
needle: requirements/pages.md :: ### 页面关联
needle: requirements/discovery.md :: ## 业务树
needle: requirements/discovery.md :: ## 数据菜单
needle: requirements/discovery.md :: ## 模块树
needle: requirements/discovery.md :: ## 买点
file: state/approval.yaml
needle: requirements/discovery.md :: ## 同类产品
needle: requirements/discovery.md :: ## 扩展
needle: requirements/discovery.md :: ## 对象组成
needle: requirements/discovery.md :: ## 覆盖
needle: requirements/discovery.md :: ## 四槽
needle: requirements/discovery.md :: ## 问题陈述
needle: requirements/discovery.md :: ## 角色
needle: requirements/discovery.md :: ## 旅程
needle: requirements/discovery.md :: ## 五维
needle: requirements/discovery.md :: ## 状态机
needle: requirements/discovery.md :: ## 状态动作
needle: requirements/discovery.md :: ## 字典
needle: requirements/discovery.md :: ## 主线
needle: requirements/discovery.md :: ## 模块分组
needle: requirements/discovery.md :: ## 组成部分
needle: requirements/clarification.md :: ## 引导
needle: requirements/clarification.md :: ### 交付页
needle: requirements/clarification.md :: ## 缺口
needle: requirements/clarification.md :: ## 扩展确认
needle: requirements/clarification.md :: ### 覆盖
needle: requirements/clarification.md :: 原话
needle: requirements/checklist.md :: ## 组成
needle: requirements/checklist.md :: ## 功能点
needle: requirements/checklist.md :: ## 操作
needle: requirements/requirement-spec.md :: ## 功能需求
needle: requirements/requirement-spec.md :: ## 功能闭环
needle: requirements/requirement-spec.md :: ## 功能明细
needle: requirements/requirement-spec.md :: ## 功能清单
needle: requirements/requirement-spec.md :: ## 场景
needle: requirements/requirement-spec.md :: ## 问题陈述
needle: requirements/requirement-spec.md :: ## 关键流程
needle: requirements/requirement-spec.md :: ## 状态机
needle: requirements/requirement-spec.md :: ## 状态动作
needle: requirements/requirement-spec.md :: ## 主线
needle: requirements/requirement-spec.md :: ## 数据流
needle: requirements/requirement-spec.md :: ## 完整性
needle: requirements/requirement-spec.md :: ## 待确认
needle: requirements/requirement-spec.md :: ## 外部依赖
needle: requirements/requirement-spec.md :: ## 假设
needle: requirements/requirement-spec.md :: 业务目标
needle: requirements/requirement-spec.md :: FR-
<<<<<<< HEAD
needle: requirements/requirement-spec.md :: AC-
=======
>>>>>>> origin/main
needle: requirements/user-stories.md :: US-
needle: requirements/user-stories.md :: ## 验收
needle: requirements/user-stories.md :: FR-
needle: requirements/review.md :: 结论：通过
<<<<<<< HEAD
needle: state/project.md :: 判定:
=======
>>>>>>> origin/main
needle: state/approval.yaml :: requirement: approved

## design

file: design/modules.md
file: design/data-model.md
file: design/dictionaries.md
file: design/database.md
file: design/migration.md
file: design/openapi.yaml
file: design/ui-spec.md
file: design/coverage.md
file: state/approval.yaml
needle: design/modules.md :: ## 行业
needle: design/modules.md :: ## 模块名
needle: design/modules.md :: ## 包名
needle: design/modules.md :: ## 端
needle: design/modules.md :: ## 地区
needle: design/modules.md :: ## 上下文
needle: design/data-model.md :: ## 实体
needle: design/data-model.md :: ## 状态
needle: design/dictionaries.md :: ## 字典
needle: design/data-model.md :: ## 联动
needle: design/database.md :: ## 表
needle: design/database.md :: ## 固定字段
needle: design/data-model.md :: BaseEntity
needle: design/database.md :: ## 索引
needle: design/migration.md :: ## 升级
needle: design/migration.md :: ## 回滚
needle: design/openapi.yaml :: openapi: 3
needle: design/ui-spec.md :: ## 页面路由与权限
needle: design/ui-spec.md :: ## 组件树
needle: design/ui-spec.md :: ## 页面字段
needle: design/ui-spec.md :: ## 核心交互流
needle: design/ui-spec.md :: ## 状态处理
needle: design/ui-spec.md :: ## 状态动作
needle: design/ui-spec.md :: 初始/加载中
needle: design/ui-spec.md :: 正常数据
needle: design/ui-spec.md :: 空数据
needle: design/ui-spec.md :: 操作反馈
needle: design/ui-spec.md :: 短提示
needle: design/ui-spec.md :: 整页结果
needle: design/ui-spec.md :: 权限受限
needle: design/ui-spec.md :: 业务状态：
needle: design/ui-spec.md :: 可操作状态
needle: design/ui-spec.md :: 不可操作状态
needle: design/ui-spec.md :: 成功页面
needle: design/ui-spec.md :: 失败停留
needle: design/ui-spec.md :: ## 页面区块
needle: design/ui-spec.md :: ## 文案
needle: design/coverage.md :: FR-
needle: design/coverage.md :: US-
needle: design/coverage.md :: 状态迁移
needle: design/coverage.md :: 字段
needle: state/approval.yaml :: design: approved

## prototype

file: prototype/index.md
file: prototype/index.html
file: design/modules.md
needle: prototype/index.md :: ## 端
needle: prototype/index.md :: ## 覆盖
needle: prototype/index.md :: ## 功能点
needle: prototype/index.html :: data-client="admin"
needle: prototype/index.html :: data-client="pc"
needle: prototype/index.html :: data-client="app"
needle: prototype/index.html :: data-client="h5"
needle: prototype/index.html :: id="stage"
needle: prototype/index.html :: data-shell="side"

## task-plan

file: tasks/task-plan.md
file: tasks/current-task.md
file: state/approval.yaml
needle: tasks/task-plan.md :: ## 任务索引
needle: tasks/task-plan.md :: ## 当前任务
needle: tasks/task-plan.md :: task_detail_T
needle: tasks/current-task.md :: ## 任务
needle: tasks/current-task.md :: ## 状态
needle: state/approval.yaml :: task_plan: approved
detail-links: true

## task

file: tasks/task_detail_{task}.md
file: tasks/test_result_{task}.md
file: state/runtime.md
needle: state/runtime.md :: ## 依赖
needle: state/runtime.md :: 推荐方式
needle: state/runtime.md :: 默认值
needle: state/runtime.md :: .env
needle: state/runtime.md :: check_env.mjs
needle: tasks/task_detail_{task}.md :: ## 实现包
needle: tasks/task_detail_{task}.md :: ## 规格摘录
needle: tasks/task_detail_{task}.md :: ## 用例摘录
needle: tasks/task_detail_{task}.md :: ## 材料
needle: tasks/task_detail_{task}.md :: ## 开发说明
needle: tasks/task_detail_{task}.md :: ## 实现规则
needle: tasks/task_detail_{task}.md :: 样例数据
needle: tasks/task_detail_{task}.md :: ## 门禁清单
needle: tasks/test_result_{task}.md :: result: PASS
needle: tasks/test_result_{task}.md :: ## TDD
needle: tasks/test_result_{task}.md :: ## 单元测试
needle: tasks/test_result_{task}.md :: ## 集成测试
needle: tasks/test_result_{task}.md :: ## 黑盒测试
needle: tasks/test_result_{task}.md :: ## 功能点
needle: tasks/task_detail_{task}.md :: ## 验证
<<<<<<< HEAD
needle: tasks/task_detail_{task}.md :: ## 验收
needle: tasks/task_detail_{task}.md :: ## 就绪
=======
>>>>>>> origin/main
needle: tasks/task_detail_{task}.md :: 先失败：
prior-tasks-passed: true

## code-review

file: tasks/code-review.md
file: tasks/task-plan.md
<<<<<<< HEAD
file: tasks/journey.md
needle: tasks/journey.md :: result: PASS
=======
>>>>>>> origin/main
needle: tasks/code-review.md :: result: PASS
needle: tasks/code-review.md :: ## 需求一致性
needle: tasks/code-review.md :: 实现位置
needle: tasks/code-review.md :: ## 安全
all-tasks-passed: true

## release

file: tasks/release.md
file: tasks/code-review.md
needle: tasks/release.md :: result: READY
needle: tasks/release.md :: ## PR
<<<<<<< HEAD
needle: tasks/release.md :: ## 部署
needle: tasks/release.md :: 回滚
=======
>>>>>>> origin/main
needle: tasks/code-review.md :: result: PASS
