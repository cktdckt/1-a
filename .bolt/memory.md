# Project memory

## Product intent & audience

- 用户希望构建一个“信息收集 + 提交结果 + 后续导出/排盘”类应用（README 提及“可以收集信息但是还不能导出”）。
- 用户工作语言为中文，期望先审计现状、逐步搭建，每次等待明确指令后再行动。

## Brand personality & voice

- 尚无品牌信息。响应宜简洁、核对式、按用户列点逐项回答。

## Visual design & UX direction

- 尚无任何 UI 代码，无设计/组件/交互约束可推断。

## Decisions, constraints & rationale

- 只读审计阶段：未经指令不得修改代码。
- 项目当前为空壳：仅 `README.md`、`.gitignore`、空 `package-lock.json`；无 `package.json`、无 `src`/`public`/`index.html`。
- 确认不存在任何表单组件、“提交结果”卡片、状态保存逻辑，也无导出、排盘、AI、后端（含 Supabase）或数据库代码。
- README 的描述与实际代码不符（连收集信息的功能都不存在），后续搭建需从零开始。
- 用户会分步下达指令；完成审计后应等待而非自行推进。

## Open questions & assumptions

- 假设：目标是信息收集表单 → 提交结果展示 → 导出/排盘（细节未确认）。
- 未确认：具体收集哪些字段、“排盘”功能的具体含义（可能是命理/排盘类工具）、导出格式、是否需要后端/数据库或纯前端实现。
- 后续需先创建 `package.json` 与基础项目结构。