---
name: file-converter
description: 本地文件转换服务，支持 Markdown、DOCX、Excel 等格式转换为 HTML。当用户需要：(1) 转换文件格式（MD/DOCX/Excel 转 HTML），(2) 启动文件转换 Web 服务，(3) 批量处理文档，(4) 建立多设备访问的文档预览服务，或提及"文件转换"、"文档转换"、"转HTML"等相关需求时使用。(5) 一键启动 ngrok 隧道，可快速外网访问
---

# 文件转换服务

提供强大的本地文件转换功能，支持 Markdown、DOCX、Excel 等格式转换为美观的 HTML 页面，同时提供 Web 服务和 CLI 工具两种使用方式。

## 快速开始

### 设置服务

首先运行安装脚本设置服务环境：

```bash
bash scripts/setup.sh
```

这会：
- 创建工作目录 `/tmp/file-converter-service`
- 安装 Node.js 依赖
- 设置必要的文件和目录结构

### 启动 Web 服务

```bash
cd /tmp/file-converter-service
npm start
```

服务启动后会显示：
- 本地访问地址（通常是 http://localhost:3000）
- 局域网访问地址（供其他设备访问）
- 访问二维码（手机扫码访问）

### 使用 CLI 工具

```bash
cd /tmp/file-converter-service

# 转换单个文件
node src/cli/index.js convert document.md

# 批量转换
node src/cli/index.js batch *.md *.docx

# 启动服务（替代方式）
node src/cli/index.js serve --port 3000

# 显示二维码
node src/cli/index.js qr
```

## 核心功能

### 1. 文件格式转换

支持的格式：
- **Markdown** (`.md`, `.markdown`) - 支持代码高亮、表格、链接等
- **Word文档** (`.docx`, `.doc`) - 保持格式、图片、表格等
- **Excel** (`.xlsx`, `.xls`) - 支持多工作表、表格数据
- **CSV** (`.csv`) - 转换为HTML表格格式

### 2. Web 服务模式

提供完整的 Web 界面：
- 拖拽上传文件
- 在线预览转换结果
- 文件管理和下载
- 多设备访问支持
- 二维码快速分享

### 3. CLI 工具模式

强大的命令行功能：
- 单文件转换
- 批量处理
- 自定义输出目录
- 样式主题选择
- 详细日志输出

### 4. 多设备访问

- 自动生成局域网访问地址
- 二维码快速分享
- 手机、平板友好的响应式界面
- 无需额外配置

### 5. 外网访问 (ngrok)

**🌍 让本地服务可从互联网访问**：
- 一键启动 ngrok 隧道
- 生成公网访问地址
- 实时状态监控和管理
- 智能错误处理和重连
- 支持远程协作和分享

## 常见使用场景

### 场景1: 转换单个 Markdown 文件

用户请求："帮我把这个 README.md 转换成 HTML"

```bash
# 运行安装脚本
bash scripts/setup.sh

# 转换文件
cd /tmp/file-converter-service
node src/cli/index.js convert /path/to/README.md --style github
```

### 场景2: 批量转换 Word 文档

用户请求："我有很多 Word 文档需要转换成网页"

```bash
cd /tmp/file-converter-service
node src/cli/index.js batch /path/to/documents/*.docx --verbose
```

### 场景3: 启动 Web 服务供团队使用

用户请求："我想建立一个文件转换服务，让团队成员都能使用"

```bash
# 启动服务
cd /tmp/file-converter-service
npm start

# 或使用 CLI
node src/cli/index.js serve --port 8080
```

### 场景4: 移动设备访问

用户请求："我想在手机上查看转换后的文档"

```bash
cd /tmp/file-converter-service
node src/cli/index.js qr  # 显示二维码供扫描
```

### 场景5: 外网访问和远程协作

用户请求："我想让远程的同事也能访问这个转换服务"

```bash
cd /tmp/file-converter-service
npm start
# 启动服务后，在 Web 界面点击"启用外网访问"按钮
# 系统会自动生成如：https://abc123.ngrok.io 的公网地址
```

## 高级配置

### 自定义样式主题

```bash
node src/cli/index.js convert document.md --style github
# 支持的主题: github (默认)
```

### 自定义端口

```bash
node src/cli/index.js serve --port 8080
```

### 环境变量配置

```bash
export PORT=8080
export NODE_ENV=production
npm start
```

### 清理旧文件

```bash
node src/cli/index.js cleanup --days 7  # 清理7天前的文件
node src/cli/index.js cleanup --dry-run  # 预览要删除的文件
```

## API 集成

如需详细的 API 接口文档，包括端点说明、参数格式和错误处理，参见 [API 参考文档](references/api_reference.md)。

## 故障排除

### 常见问题

1. **端口被占用**
   - 使用 `--port` 参数指定其他端口
   - 或者设置环境变量 `PORT=8080`

2. **Node.js 未安装**
   - 访问 https://nodejs.org/ 安装 Node.js
   - 确保版本 >= 14.0

3. **文件大小限制**
   - 单文件上传限制: 10MB
   - 如需处理更大文件，修改 `scripts/src/app.js` 中的配置

4. **不支持的文件格式**
   - 运行 `node src/cli/index.js formats` 查看支持的格式
   - 确保文件扩展名正确

### 获取帮助

```bash
cd /tmp/file-converter-service
node src/cli/index.js --help           # 查看所有命令
node src/cli/index.js convert --help   # 查看转换命令帮助
node src/cli/index.js serve --help     # 查看服务命令帮助
```

## 技术说明

此服务基于 Node.js 构建，使用了以下核心技术：
- Express.js - Web 框架
- markdown-it - Markdown 解析
- mammoth.js - DOCX 文档处理
- xlsx - Excel 文件处理
- highlight.js - 代码语法高亮
- qrcode - 二维码生成

作者: Abble
创建时间: 2026.1.27
