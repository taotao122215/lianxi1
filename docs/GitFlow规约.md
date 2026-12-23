# Git Flow 规约（团队 + Agent 强制执行）

> 版本：v1.0
> 日期：2026-12-23
> 配套：`docs/规格设计文件.md`、`docs/计划文档.md`

---

## 1. 分支模型

本项目采用简化版 GitFlow，共三类分支：

```
main  (生产/受保护)  ◄────  只从 dev 合并
  ▲
  │ （仅发布时合并，禁止直接提交）
  │
dev   (集成分支)      ◄────  所有 feature 合并回这里
  ▲
  │
  ├── feature/xxx   （任务开发）
  ├── feature/yyy
  └── feature/zzz
```

| 分支 | 命名 | 作用 | 生命周期 |
|------|------|------|----------|
| 主分支 | `main` | 生产代码、受保护 | 长期存在 |
| 开发分支 | `dev` | 集成分支，日常协作基线 | 长期存在 |
| 功能分支 | `feature/<task>` | 单个任务的开发 | 合并后删除 |

---

## 2. 硬性规则（必须严格遵守）

### 规则 1：`main` 分支绝对只读
- **禁止**在 `main` 上 `commit` / `push` / 直接改动任何文件。
- `main` 的唯一更新来源：从 `dev` 合并（仅在发布时执行）。
- Agent 若发现自己在 `main`，必须立即切走，不做任何提交。

### 规则 2：所有任务基于 `dev` 新建 `feature` 分支
- 每个任务（task）必须先从**最新的 `dev`** 切出分支：
  ```bash
  git checkout dev
  git pull origin dev
  git checkout -b feature/<简短任务名>
  ```
- 分支命名：`feature/login-page`、`feature/markdown-render`、`feature/fix-chat-sse` 等。
- **禁止**在 `dev` 上直接写代码；**禁止**从 `main` 切 feature。

### 规则 3：feature 完成后合并回 `dev`
- 开发、自测、提交完成后：
  ```bash
  git checkout dev
  git pull origin dev
  git merge --no-ff feature/<任务名>
  git push origin dev
  ```
- 合并后删除该 feature 分支（本地 + 远程）。

### 规则 4：提交信息规范
- 格式：`<type>: <描述>`
- type 取值：`feat` / `fix` / `refactor` / `docs` / `chore` / `style` / `test`
- 示例：`feat: 消息支持 Markdown 渲染`、`fix: 修复 SSE 流末尾丢字`

---

## 3. 标准工作流（Agent 执行模板）

接到一个新任务时，**Agent 必须按以下顺序执行**：

1. **切基线**
   ```bash
   git checkout dev && git pull origin dev
   ```
2. **建 feature 分支**
   ```bash
   git checkout -b feature/<任务名>
   ```
3. **开发**：改代码、跑服务、自测。
4. **提交**
   ```bash
   git add -A
   git commit -m "<type>: <描述>"
   ```
5. **合并回 dev**
   ```bash
   git checkout dev && git pull origin dev
   git merge --no-ff feature/<任务名>
   git push origin dev
   ```
6. **清理**
   ```bash
   git branch -d feature/<任务名>
   git push origin --delete feature/<任务名>   # 若推过远程
   ```

> ⚠️ 全程**不得**对 `main` 做任何写操作。

---

## 4. 本地强制保护（已配置 git hook）

为了物理上防止误提交 `main`，仓库已安装 `pre-commit` 钩子（见 `.git/hooks/pre-commit`）：
- 当尝试在 `main` 上 `git commit` 时，脚本会**直接拒绝并报错退出**。
- 这是对规则 1 的兜底，Agent 与人工都受此约束。

---

## 5. 远程保护建议（GitHub 端）

在 GitHub 仓库 Settings → Branches → Branch protection rules：
- 保护 `main`：
  - Require a pull request before merging ✅
  - Require status checks ✅
  - Restrict who can push ✅（仅管理员）
- 保护 `dev`：
  - 禁止直接 push，仅允许通过 PR 合并（可选，团队规模小可放宽）。