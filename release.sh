#!/bin/bash
# GitHub 发布脚本
# 作者: Abble
# 用法: ./release.sh [version]

VERSION=${1:-"1.0.0"}
REPO_NAME="file-converter-skill"

echo "🚀 准备发布 $REPO_NAME v$VERSION"

# 检查 git 状态
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  工作目录有未提交的更改，请先提交所有更改"
    git status --short
    exit 1
fi

# 更新版本标签
echo "📝 创建版本标签 v$VERSION"
git tag -a "v$VERSION" -m "Release version $VERSION"

# 推送到远程仓库
echo "📤 推送到 GitHub..."
git push origin main
git push origin --tags

echo "✅ 发布完成！"
echo ""
echo "📋 后续步骤："
echo "1. 前往 GitHub 仓库页面"
echo "2. 点击 'Releases' → 'Create a new release'"
echo "3. 选择标签 v$VERSION"
echo "4. 上传 file-converter.skill 文件作为 release asset"
echo "5. 填写 release notes"
echo ""
echo "🔗 GitHub 仓库: https://github.com/YOUR_USERNAME/$REPO_NAME"