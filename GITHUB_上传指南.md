# GitHub 上传指南（小白版）

## 第一步：在 GitHub 上创建仓库

1. 打开浏览器，访问 [https://github.com](https://github.com)
2. 登录你的 GitHub 账号（如果没有账号，先注册一个）
3. 点击右上角的 "+" 号，选择 "New repository"（新建仓库）
4. 填写仓库信息：
   - **Repository name**（仓库名称）：比如 `crystal-energy-mobile`
   - **Description**（描述）：可选，比如 "水晶能量移动应用"
   - **Public/Private**（公开/私有）：选择 Public（公开）或 Private（私有）
   - **不要勾选** "Initialize this repository with a README"（因为你的项目已经有文件了）
5. 点击 "Create repository"（创建仓库）

## 第二步：上传项目到 GitHub

创建完仓库后，GitHub 会显示一个页面，上面有命令。你需要在项目文件夹中打开命令行（CMD），然后按顺序执行以下命令：

### 1. 检查 Git 状态
```cmd
git status
```
这个命令会显示你的项目当前状态。

### 2. 添加所有文件到 Git
```cmd
git add .
```
这会把所有文件添加到 Git 准备提交。

### 3. 提交文件
```cmd
git commit -m "首次提交：水晶能量移动应用"
```
这会保存你的文件到本地 Git 仓库。

### 4. 连接到 GitHub 仓库
```cmd
git remote add origin https://github.com/你的用户名/你的仓库名.git
```
**重要**：把 `你的用户名` 和 `你的仓库名` 替换成你在第一步创建的实际信息。

例如：
```cmd
git remote add origin https://github.com/zhangsan/crystal-energy-mobile.git
```

### 5. 推送到 GitHub
```cmd
git push -u origin main
```
或者如果你的分支叫 master：
```cmd
git push -u origin master
```

第一次推送时，可能会要求你输入 GitHub 的用户名和密码（或者使用 Personal Access Token）。

## 第三步：验证上传成功

1. 回到浏览器中的 GitHub 仓库页面
2. 刷新页面
3. 你应该能看到所有项目文件都已经上传了

## 常见问题

### Q1: 如何知道我的分支是 main 还是 master？
运行命令：
```cmd
git branch
```
会显示当前分支名称，前面有 * 号的就是当前分支。

### Q2: 如果提示 "remote origin already exists" 怎么办？
说明已经设置过远程仓库了，可以先删除再添加：
```cmd
git remote remove origin
git remote add origin https://github.com/你的用户名/你的仓库名.git
```

### Q3: 推送时要求输入密码，但密码不对？
GitHub 现在不支持密码登录了，需要使用 Personal Access Token（个人访问令牌）：
1. 访问 GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 "Generate new token"
3. 勾选 "repo" 权限
4. 生成后复制 token（只显示一次，要保存好）
5. 推送时用这个 token 代替密码

### Q4: 以后如何更新代码到 GitHub？
每次修改代码后，执行：
```cmd
git add .
git commit -m "描述你做了什么修改"
git push
```

## 注意事项

✅ 你的项目已经配置了 `.gitignore` 文件，会自动忽略：
- `node_modules/` 文件夹（太大了）
- `passwords.md` 文件（包含敏感信息）
- 其他临时文件和构建文件

✅ 这些文件不会被上传到 GitHub，这是正常的，也是安全的。

## 需要帮助？

如果遇到任何问题，可以：
1. 把错误信息复制给我
2. 告诉我你执行到哪一步了
3. 我会帮你解决问题
