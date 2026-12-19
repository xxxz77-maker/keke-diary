# GitHub 上传与作业提交指引

这份指南帮助你把 **壳壳日记** 上传为公开 GitHub 仓库，并开启 GitHub Pages，得到可直接提交给老师的三个链接：

| 作业要求 | 你会得到的链接 |
| --- | --- |
| ① GitHub 项目页面链接 | `https://github.com/<你的用户名>/keke-diary` |
| ② 产品宣传网页链接 | `https://<你的用户名>.github.io/keke-diary/` |
| ③ 作品体验 / 演示入口 | `https://<你的用户名>.github.io/keke-diary/daily/` |

> 仓库根目录的 `index.html` 是产品宣传网页；`daily/index.html` 是壳壳日记 PWA 体验入口；`keke-auth/` 是账号与云同步后端。
>
> **在线 GitHub Pages 只能运行静态前端**：所有本地功能（日历、拍照记餐、趋势、衣橱、食谱、计划、蛋蛋互动、演示数据）都能在线体验；**手机号验证码登录与云端同步需要按 README 在本地启动 `keke-auth` 后端**。作业提交时可以在正文里说明这一点。

---

## 一、上传前 3 分钟检查

- [ ] 打开根目录 `README.md`，把「成员 A–E」替换成**真实姓名**，按实际分工修改「实际贡献」；如需要，可补充学号。
- [ ] 打开根目录 `README.md` 第五节「使用的 AI 工具」，按你们实际使用的工具如实补充/调整（当前写的是 DeepSeek AI 编程助手 + 产品内本地规则 AI）。
- [ ] 不要上传 `node_modules/`、`dist/`、`.env`、`data/`（数据库文件）、`keke-verify-auth/`、原始 `keke-diary.zip` 等；仓库里的 `.gitignore` 已忽略这些目录（`keke-auth/.gitignore` 也会生效）。
- [ ] 本机确认页面可用：双击 `/index.html` 看宣传页，双击 `/daily/index.html` 看应用；或在仓库根运行 `python -m http.server 8080`，打开 `http://localhost:8080/` 和 `http://localhost:8080/daily/`。
- [ ] 确认 `daily/assets/fonts/` 和 `docs/screenshots/` 已随仓库上传（否则字体和宣传页图片会缺失）。

> 当前仓库约 20 MB（主要是字体与 PNG 截图）。GitHub 网页拖拽上传一次最多支持 100 个文件，本仓库文件数较多，**推荐用 Git 命令或 GitHub Desktop 上传**。

---

## 二、创建 GitHub 仓库

1. 登录 [GitHub](https://github.com)，右上角 **+ → New repository**。
2. 仓库名建议：`keke-diary`；可见性选 **Public**（老师才能直接访问）。
3. **不要**勾选「Add a README file」「.gitignore」「Choose a license」，保持空仓库（否则推送时容易冲突）。
4. 点击 **Create repository**，复制仓库地址，如 `https://github.com/<你的用户名>/keke-diary.git`。

---

## 三、用 Git 上传

在仓库文件夹 `keke-diary-repo/` 内打开 PowerShell / 终端（本目录如果已由我们初始化并提交，可直接从第 4 步开始；没有 `.git` 就从第 1 步做）：

```powershell
# 1. 可选：设置提交身份（只对本仓库生效也可用 git config --local）
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"

# 2. 初始化并提交（如果目录里没有 .git）
git init -b main
git add .
git commit -m "壳壳日记：健康手账 PWA + 账号同步后端 + 产品宣传页"

# 3. 关联远端（把地址换成你自己的仓库）
git remote add origin https://github.com/<你的用户名>/keke-diary.git

# 4. 推送到 GitHub
git push -u origin main
```

如果推送时提示登录，请按 GitHub 的提示使用浏览器登录；或安装 [GitHub Desktop](https://desktop.github.com/) 后：
**File → Add local repository → 选择 `keke-diary-repo` → Publish repository → 取消勾选 Keep this code private（公开）**。

推送完成后打开 `https://github.com/<你的用户名>/keke-diary`，确认能看到 README、`daily/`、`keke-auth/`、`docs/`、`index.html`。

---

## 四、开启 GitHub Pages（得到宣传网页和体验入口链接）

1. 打开仓库页面 → **Settings** → 左侧 **Pages**。
2. **Build and deployment → Source** 选 **Deploy from a branch**。
3. **Branch** 选 `main`，文件夹选 `/ (root)`，点 **Save**。
4. 等待 1–3 分钟，刷新 Pages 页面，顶部会出现：
   `Your site is live at https://<你的用户名>.github.io/keke-diary/`
5. 打开验证：
   - 宣传页：`https://<你的用户名>.github.io/keke-diary/`
   - 体验入口：`https://<你的用户名>.github.io/keke-diary/daily/`
6. 如果出现 404：确认选的是 `main` + `/ (root)`；Push 后再等 1 分钟；确认 `index.html` 在仓库根目录，`daily/index.html` 在 `daily/` 目录。

---

## 五、提交前确认老师能访问

- [ ] 用**无痕/隐私窗口**（未登录 GitHub）打开宣传页和体验入口，确认能正常显示。
- [ ] 用**手机流量**（关闭 Wi-Fi）再打开一次，确认没有被校园网/代理干扰。
- [ ] 宣传页：字体、图片、蛋壳小狗是否显示完整；点击「打开壳壳日记」能否进入 `daily/`。
- [ ] 体验入口：6 个 Tab 能否切换；日历页「+ 记一餐」、蛋蛋页点击壳壳能否互动。
- [ ] 如果老师只在手机上看：宣传页是响应式布局，体验入口也做了移动端适配。
- [ ] 把链接发给不在本机的同学/老师点一次确认可访问。

---

## 六、作业提交正文模板

把下面的占位符替换成你的信息，按作业表单要求粘贴：

```text
作品名称：壳壳日记 · SHELL DIARY
GitHub 项目链接：https://github.com/<你的用户名>/keke-diary
产品宣传网页：https://<你的用户名>.github.io/keke-diary/
作品体验/演示入口：https://<你的用户名>.github.io/keke-diary/daily/

作品简介（可选）：
壳壳日记是一款移动端优先、本地优先的健康手账 PWA，6 个 Tab 覆盖
日历贴纸记饮食、趋势与周报、衣橱穿搭与体型、食谱推荐、一周启动计划和
蛋壳小狗陪伴；支持手机号验证码登录与多端云同步（需本地启动 keke-auth 后端）。

说明：
1. 在线版（GitHub Pages）可直接体验全部本地功能与内置演示数据；
2. 账号登录与云同步因需要 Node 服务，请按 README 在本地启动 keke-auth；
3. 成员分工、AI 工具、测试与改进详见仓库 README。
```

> 如果作业表单还要求「产品宣传网页可访问链接」，填 `https://<你的用户名>.github.io/keke-diary/`；要求「作品体验入口」填 `.../daily/`；要求「GitHub 项目链接」填仓库地址。若只能填一个链接，优先填宣传网页链接，并在正文里附上仓库地址和体验入口。

---

## 七、备用方案（无法使用 GitHub Pages 时）

1. 若只是网络访问受限：让老师通过仓库页面（`https://github.com/<用户名>/keke-diary`）下载 ZIP 解压后双击 `index.html` 查看宣传页，双击 `daily/index.html` 体验应用（本地打开无需联网）。
2. 可在课程平台/网盘上传我们提供的提交包 `壳壳日记-作业提交包.zip`（解压后是 `keke-diary/` 文件夹，含宣传页、前端、后端和文档，可直接打开 `index.html`）；如平台要求“上传可直接打开的网页文件”，上传解压后的 `index.html`、`daily/`、`docs/`、`keke-auth/` 保持相对结构，或直接上传 zip 并说明解压方式。
3. README 中已经写清所有内容（用途 / 功能 / 运行方法 / AI 工具 / 测试与改进 / 成员分工），老师即使只看到仓库页面也能完成评审。

---

## 八、常见问题

**Q：Push 后宣传页字体变丑了？**
A：检查 `daily/assets/fonts/SIMYOU.TTF` 与 `STHUPO.TTF` 是否已上传，以及 `index.html` / `pink-theme.css` 中路径是否为 `daily/assets/fonts/...`。本机直接打开正常、线上不正常通常是字体文件没随仓库上传。

**Q：在线版本登录按钮点了提示本地演示模式？**
A：GitHub Pages 只有静态文件，后端 `keke-auth` 需要 Node 运行环境；按 `README.md` 第四节「方式二」在本地启动后端，再打开 `http://localhost:8080` 即可体验完整登录、验证码和多端同步。这在作业说明里如实写清即可。

**Q：登录后真的能在手机和电脑之间同步吗？**
A：能。启动 `keke-auth`（默认 `http://localhost:3000`）并让前端通过同一局域网地址访问（如 `http://<电脑局域网IP>:8080`，需配置后端 CORS/允许来源，详见 `keke-auth/README.md`）时，同一手机号在两端登录即可同步。公开互联网部署需把后端部署到支持 Node 的服务器/数据库并启用 HTTPS，见后端 README。

**Q：图片/截图太大导致 Push 慢？**
A：仓库已经同时提供 PNG 与 WebP，宣传页使用 WebP；PNG 为原图存档。若无需原图可删除 `docs/screenshots/*.png` 中不用的部分，但保留 README 引用的图片。

**Q：要改仓库名怎么办？**
A：Pages 链接会跟随仓库名变化（`https://<用户名>.github.io/<新仓库名>/`），记得同步更新 README 和提交表单中的链接。
