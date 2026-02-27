#!/bin/bash
# 文件转换服务安装脚本
# 作者: Abble
# 创作时间: 2026.1.27

echo "🚀 设置文件转换服务..."

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK_DIR="/tmp/file-converter-service"

# 创建工作目录
mkdir -p "$WORK_DIR"
echo "📁 创建工作目录: $WORK_DIR"

# 复制源代码
cp -r "$SCRIPT_DIR/src" "$WORK_DIR/"
cp "$SCRIPT_DIR/package.json" "$WORK_DIR/"

# 复制资源文件
mkdir -p "$WORK_DIR/public" "$WORK_DIR/templates" "$WORK_DIR/storage"
cp -r "$SCRIPT_DIR/../assets/public"/* "$WORK_DIR/public/" 2>/dev/null || true
cp -r "$SCRIPT_DIR/../assets/templates"/* "$WORK_DIR/templates/" 2>/dev/null || true

echo "📦 安装依赖..."
cd "$WORK_DIR"

# 检查是否已安装 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 需要安装 Node.js"
    echo "请访问 https://nodejs.org/ 安装 Node.js"
    exit 1
fi

# 安装依赖
npm install

echo "✅ 文件转换服务设置完成！"
echo "📍 服务目录: $WORK_DIR"
echo ""
echo "🎯 使用方法："
echo "  启动服务: cd $WORK_DIR && npm start"
echo "  CLI工具: cd $WORK_DIR && node src/cli/index.js --help"
echo ""