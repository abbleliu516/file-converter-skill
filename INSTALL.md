# 安装指南

## 系统要求

- macOS / Linux / Windows
- Node.js 14.0+
- Claude Code (已安装)

## 安装方式

### 🚀 快速安装（推荐）

1. 下载预打包的 skill 文件：
   ```bash
   wget https://github.com/YOUR_USERNAME/file-converter-skill/releases/latest/download/file-converter.skill
   ```

2. 安装到 Claude Code：
   ```bash
   cp file-converter.skill ~/.claude/skills/
   ```

3. 重启 Claude Code，开始使用！

### 🔧 从源码安装

1. 克隆仓库：
   ```bash
   git clone https://github.com/YOUR_USERNAME/file-converter-skill.git
   cd file-converter-skill
   ```

2. 复制到 skills 目录：
   ```bash
   cp -r ./ ~/.claude/skills/file-converter/
   ```

3. 验证安装：
   在 Claude Code 中询问："帮我转换一个文档"，应该会自动触发此技能。

## 验证安装

安装成功后，Claude Code 会在需要文件转换时自动使用这个 skill。你可以通过以下方式测试：

1. 询问 Claude："我需要一个文件转换服务"
2. 上传一个 Markdown 或 Word 文档并请求转换
3. 请求批量处理文档

## 故障排除

### 常见问题

**Q: Skill 没有被触发？**
A: 检查 skill 文件是否在正确位置 `~/.claude/skills/`，并重启 Claude Code。

**Q: Node.js 依赖安装失败？**
A: 确保 Node.js 版本 >= 14.0，并检查网络连接。

**Q: 转换失败？**
A: 查看错误信息，通常是文件格式不支持或文件损坏。

### 获取帮助

- 📖 查看 [API 参考文档](references/api_reference.md)
- 🐛 提交 [Issue](https://github.com/YOUR_USERNAME/file-converter-skill/issues)
- 💬 联系作者：[your-email@example.com]