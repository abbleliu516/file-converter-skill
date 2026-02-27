# 📄 File Converter Skill for Claude Code

> **作者**: Abble
> **创建时间**: 2026.1.27
> **许可证**: MIT

一个强大的 Claude Code 技能，提供本地文件转换服务，支持 Markdown、DOCX、Excel 等格式转换为美观的 HTML 页面。

## ✨ 功能特性

- 🔄 **多格式支持**: Markdown、DOCX、Excel、CSV 转 HTML
- 🌐 **Web 界面**: 简洁的文件上传和管理界面
- 📱 **多设备访问**: 局域网访问支持，二维码快速连接
- 🌍 **外网访问**: 一键 ngrok 隧道，让本地服务可从互联网访问
- 🎨 **GitHub 风格**: 美观的文档样式
- ⚡ **CLI 工具**: 命令行批量转换支持
- 🚀 **即插即用**: 无需配置，启动即用

## 🚀 快速安装

### 方法 1: 使用预打包的 Skill 文件

1. 下载 `file-converter.skill` 文件
2. 将文件放到你的 Claude Code skills 目录：
   ```bash
   cp file-converter.skill ~/.claude/skills/
   ```
3. 重启 Claude Code

### 方法 2: 从源码构建

1. 克隆此仓库：
   ```bash
   git clone https://github.com/YOUR_USERNAME/file-converter-skill.git
   cd file-converter-skill
   ```

2. 复制 skill 到 Claude Code 目录：
   ```bash
   cp -r ./ ~/.claude/skills/file-converter/
   ```

3. 打包 skill（可选）：
   ```bash
   cd ~/.claude/skills
   python3 skill-creator/scripts/package_skill.py file-converter
   ```

## 📋 支持的文件格式

| 格式 | 扩展名 | 说明 |
|------|--------|------|
| Markdown | `.md`, `.markdown` | 支持代码高亮、表格、链接等 |
| Word文档 | `.docx`, `.doc` | 保持格式、图片、表格等 |
| Excel | `.xlsx`, `.xls` | 支持多工作表、表格数据 |
| CSV | `.csv` | 转换为HTML表格格式 |

## 🎯 使用方法

安装后，Claude Code 会在以下情况自动使用此技能：

- "帮我把这个 README.md 转换成 HTML"
- "我需要一个文件转换服务"
- "批量转换这些 Word 文档"
- "启动文档预览服务"

### 示例对话

**用户**: "帮我转换这个 Markdown 文件"
**Claude**: 会自动调用 file-converter skill，设置环境并转换文件

**用户**: "我想建立一个团队文档转换服务"
**Claude**: 会启动 Web 服务，提供访问地址和二维码

## 🔧 技术架构

- **后端**: Node.js + Express.js
- **转换引擎**:
  - markdown-it (Markdown 解析)
  - mammoth.js (DOCX 处理)
  - xlsx (Excel 处理)
- **前端**: 响应式 Web 界面
- **CLI**: Commander.js
- **网络**: 自动局域网发现 + 二维码生成

## 📁 项目结构

```
file-converter-skill/
├── SKILL.md                 # 主要技能文档
├── scripts/                 # 可执行脚本
│   ├── setup.sh            # 环境设置脚本
│   ├── package.json         # Node.js 依赖
│   └── src/                 # 源代码
├── assets/                  # 静态资源
│   ├── public/              # Web 前端资源
│   └── templates/           # HTML 模板
├── references/              # 参考文档
│   └── api_reference.md     # API 文档
└── file-converter.skill     # 预打包文件
```

## 🛠️ 本地开发

如果你想基于此项目进行二次开发：

1. 克隆仓库并安装依赖
2. 修改 `scripts/src/` 中的源代码
3. 测试功能
4. 重新打包：
   ```bash
   cd ~/.claude/skills
   python3 skill-creator/scripts/package_skill.py file-converter
   ```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发指南

1. Fork 此仓库
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🎉 致谢

- [markdown-it](https://github.com/markdown-it/markdown-it) - Markdown解析
- [mammoth.js](https://github.com/mwilliamson/mammoth.js) - DOCX转换
- [xlsx](https://github.com/SheetJS/sheetjs) - Excel处理
- [highlight.js](https://highlightjs.org/) - 代码高亮
- [qrcode](https://github.com/soldair/node-qrcode) - 二维码生成

## 📞 支持

如果遇到问题，请：

1. 查看 [API 参考文档](references/api_reference.md)
2. 提交 [Issue](https://github.com/YOUR_USERNAME/file-converter-skill/issues)
3. 或发送邮件至 [your-email@example.com]

---

⭐ 如果这个项目对你有帮助，请给个 star！# file-converter-skill
