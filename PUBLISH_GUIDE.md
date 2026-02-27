# 🚀 GitHub 发布指南

## 📋 准备工作检查表

在发布到 GitHub 之前，确保已经完成以下步骤：

- [x] ✅ Skill 已创建并测试
- [x] ✅ 项目结构已准备完毕
- [x] ✅ 文档已完善 (README, LICENSE, CHANGELOG)
- [x] ✅ 预打包的 .skill 文件已生成
- [ ] 🔲 GitHub 仓库已创建
- [ ] 🔲 代码已推送到仓库
- [ ] 🔲 Release 已发布

## 🛠️ 发布步骤

### 第1步：创建 GitHub 仓库

1. 登录 GitHub，点击 "New repository"
2. 仓库名称：`file-converter-skill`
3. 描述：`A Claude Code skill for converting files (MD/DOCX/Excel) to HTML`
4. 设为 Public（让其他用户可以访问）
5. 不勾选 "Initialize with README"（我们已经有了）
6. 点击 "Create repository"

### 第2步：推送代码到 GitHub

在项目目录中执行：

```bash
cd ~/Desktop/file-converter-skill

# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 提交初始版本
git commit -m "Initial release: File Converter Skill v1.0.0

- Support Markdown, DOCX, Excel, CSV to HTML conversion
- Web service with responsive UI and QR code sharing
- CLI tool for batch processing
- Multi-device access support
- GitHub-style document styling

Created by Abble on 2026.1.27"

# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/file-converter-skill.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 第3步：创建 Release

1. 在 GitHub 仓库页面，点击 "Releases"
2. 点击 "Create a new release"
3. 填写以下信息：
   - **Tag version**: `v1.0.0`
   - **Release title**: `File Converter Skill v1.0.0`
   - **Description**:
     ```markdown
     ## 🎉 首次发布

     一个强大的 Claude Code 技能，提供本地文件转换服务。

     ### ✨ 主要功能
     - 📄 支持 Markdown、DOCX、Excel、CSV 转 HTML
     - 🌐 Web 服务界面，支持多设备访问
     - ⚡ CLI 工具，支持批量处理
     - 📱 二维码快速分享
     - 🎨 GitHub 风格样式

     ### 📥 安装方法
     1. 下载 `file-converter.skill` 文件
     2. 复制到 `~/.claude/skills/` 目录
     3. 重启 Claude Code

     ### 📖 详细说明
     请查看 [README.md](https://github.com/YOUR_USERNAME/file-converter-skill/blob/main/README.md) 和 [安装指南](https://github.com/YOUR_USERNAME/file-converter-skill/blob/main/INSTALL.md)

     **作者**: Abble
     **创建时间**: 2026.1.27
     **许可证**: MIT
     ```

4. 在 "Attach binaries" 部分，上传 `file-converter.skill` 文件
5. 点击 "Publish release"

### 第4步：更新 README 链接

发布后，编辑 README.md，将所有 `YOUR_USERNAME` 替换为你的实际 GitHub 用户名：

```bash
# 在项目目录中执行
sed -i '' 's/YOUR_USERNAME/你的GitHub用户名/g' README.md
sed -i '' 's/your-email@example.com/你的邮箱/g' README.md INSTALL.md

# 提交更改
git add README.md INSTALL.md
git commit -m "Update GitHub username and contact info"
git push
```

## 🎯 发布后的推广

### 社区分享
- Claude Code 官方 Discord/论坛（如果有）
- Reddit r/ClaudeAI 社区
- Twitter/X 使用话题 #ClaudeCode #FileConverter
- 技术博客文章

### 示例分享文案
```
🚀 刚刚发布了我的第一个 Claude Code Skill！

File Converter Skill 让 Claude 能够：
📄 将 MD/DOCX/Excel 转换为美观的 HTML
🌐 启动本地 Web 服务供多设备访问
⚡ 批量处理文档
📱 二维码快速分享

GitHub: https://github.com/你的用户名/file-converter-skill
免费开源，MIT 许可证 ✨

#ClaudeCode #OpenSource #FileConverter
```

## 🔄 后续维护

### 版本更新流程
1. 修改代码
2. 更新 CHANGELOG.md
3. 使用 `./release.sh 1.1.0` 发布新版本
4. 在 GitHub 创建新的 Release
5. 上传新的 .skill 文件

### 社区反馈
- 及时回复 GitHub Issues
- 接受并审核 Pull Requests
- 根据用户需求规划新功能

---

**恭喜！🎉** 你的 File Converter Skill 现在已经准备好与全世界分享了！