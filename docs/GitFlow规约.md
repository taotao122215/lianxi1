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

## 3.5 发布流程（dev → PR → main）

功能在 dev 上稳定后，**不直接 push main**，而是走 PR：

1. **确认 dev 已推送**
   ```bash
   git checkout dev && git pull origin dev
   git push origin dev
   ```
2. **在 GitHub 发起 PR**
   - base 分支：`main`  ←  compare 分支：`dev`
   - 标题示例：`release: 发布 xxx 功能`
3. **Review 后合并**：在 GitHub 页面点 Merge（GitHub 端强制走这一步）。
4. 合并完成后，本地同步：
   ```bash
   git checkout main && git pull origin main
   git checkout dev && git pull origin dev
   ```

> ⚠️ main 只能通过这个 PR 流程更新，任何 `git push origin main` 都会被远程拒绝。

---

## 4. 本地强制保护（已配置 git hook）

为了物理上防止误提交 `main`，仓库已安装 `pre-commit` 钩子（见 `.git/hooks/pre-commit`）：
- 当尝试在 `main` 上 `git commit` 时，脚本会**直接拒绝并报错退出**。
- 这是对规则 1 的兜底，Agent 与人工都受此约束。

---

## 5. 远程保护规则（GitHub 端 · main 分支）

仓库 `taotao122215/lianxi1` 对 **main** 配置 Branch protection：

| 规则项 | 设置 | 含义 |
|--------|------|------|
| Require a pull request before merging | ✅ 开启 | 必须通过 PR 才能合并到 main |
| Require approvals | 可选 | 至少 1 人 approve |
| Require status checks | 可选 | CI 通过后才能合并 |
| Restrict pushes that create matching branches | ✅ 开启 | **禁止任何人直接 push 到 main** |
| Allow force pushes | ❌ 关闭 | 禁止强制推送 |
| Allow deletions | ❌ 关闭 | **禁止删除 main 分支** |

配置入口：GitHub 仓库 → Settings → Branches → Branch protection rules → Add rule → Branch name pattern 填 `main`。

> 这些规则与本地 hook 双保险：本地拦截"误提交"，远程拦截"误推送/误删除"。