# 文件转换服务 API 参考

## 支持的文件格式

| 格式 | 扩展名 | 说明 |
|------|--------|------|
| Markdown | `.md`, `.markdown` | 支持代码高亮、表格、链接等 |
| Word文档 | `.docx`, `.doc` | 保持格式、图片、表格等 |
| Excel | `.xlsx`, `.xls` | 支持多工作表、表格数据 |
| CSV | `.csv` | 转换为HTML表格格式 |

## Web API 接口

### 文件转换

#### POST /api/convert
上传并转换单个文件

**请求参数:**
- `file`: 文件（multipart/form-data）
- `title`: 自定义文档标题（可选）
- `style`: 样式主题，默认 'github'（可选）

**响应格式:**
```json
{
  "success": true,
  "outputPath": "/converted/document-2026-01-27.html",
  "url": "/converted/document-2026-01-27.html",
  "title": "Document Title",
  "size": 12345
}
```

#### POST /api/convert-batch
批量转换多个文件

**请求参数:**
- `files`: 文件数组（multipart/form-data）
- `style`: 样式主题（可选）

### 文件管理

#### GET /api/files
获取已转换文件列表

**响应格式:**
```json
{
  "success": true,
  "files": [
    {
      "name": "document.html",
      "url": "/converted/document.html",
      "size": 12345,
      "modified": "2026-01-27T10:30:00Z"
    }
  ]
}
```

#### DELETE /api/files/:filename
删除转换后的文件

### 系统信息

#### GET /api/status
获取系统状态和网络信息

#### GET /api/formats
获取支持的文件格式

## 外网访问 API

### ngrok 隧道管理

#### POST /api/ngrok/start
启动 ngrok 隧道，获取公网访问地址

**响应格式:**
```json
{
  "success": true,
  "publicUrl": "https://abc123.ngrok.io",
  "status": "running"
}
```

#### POST /api/ngrok/stop
停止 ngrok 隧道

**响应格式:**
```json
{
  "success": true,
  "message": "Ngrok隧道已停止"
}
```

#### GET /api/ngrok/status
获取 ngrok 隧道状态

**响应格式:**
```json
{
  "success": true,
  "status": {
    "isRunning": true,
    "status": "running",
    "publicUrl": "https://abc123.ngrok.io",
    "uptime": 1234
  }
}
```

## CLI 命令参考

### 基本命令

```bash
# 启动 Web 服务
node src/cli/index.js serve [--port 3000]

# 转换单个文件
node src/cli/index.js convert <file-path> [--output dir] [--style github]

# 批量转换
node src/cli/index.js batch <file1> <file2> ... [options]

# 显示访问二维码
node src/cli/index.js qr [--port 3000]

# 查看支持格式
node src/cli/index.js formats

# 清理旧文件
node src/cli/index.js cleanup [--days 7] [--dry-run]
```

### 选项说明

- `--port, -p`: 指定端口号（默认: 3000）
- `--output, -o`: 输出目录（默认: converted）
- `--style, -s`: 样式主题（默认: github）
- `--title, -t`: 自定义文档标题
- `--verbose`: 显示详细信息
- `--no-qr`: 不显示二维码
- `--dry-run`: 仅显示操作，不实际执行

## 环境配置

### 环境变量

- `PORT`: 服务端口（默认: 3000）
- `NODE_ENV`: 运行环境（development/production）

### 文件大小限制

- 单文件上传限制: 10MB
- 支持的最大并发转换: 10个文件

## 错误处理

### 常见错误码

- `400`: 请求参数错误
- `413`: 文件过大
- `415`: 不支持的文件类型
- `500`: 服务器内部错误

### 错误响应格式

```json
{
  "success": false,
  "error": "错误描述信息"
}
```
