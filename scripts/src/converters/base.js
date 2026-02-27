/**
 * 基础转换器类
 * 作者: Abble
 * 创作时间: 2026.1.27
 */

const fs = require('fs-extra');
const path = require('path');

class BaseConverter {
  constructor(supportedExtensions = []) {
    this.supportedExtensions = supportedExtensions;
  }

  canHandle(extension) {
    return this.supportedExtensions.includes(extension.toLowerCase());
  }

  async convert(filePath, options = {}) {
    throw new Error('子类必须实现convert方法');
  }

  wrapWithTemplate(content, options = {}) {
    const templatePath = path.join(__dirname, '../../templates/document.html');
    if (fs.existsSync(templatePath)) {
      const template = fs.readFileSync(templatePath, 'utf8');
      return template
        .replace('{{content}}', content)
        .replace('{{title}}', options.title || 'Document')
        .replace('{{style}}', options.style || 'github');
    } else {
      // 如果模板不存在，使用默认HTML结构
      return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${options.title || 'Document'}</title>
  <link rel="stylesheet" href="/css/github.css">
</head>
<body>
  <div class="container">
    ${content}
  </div>
</body>
</html>`;
    }
  }

  generateOutputPath(inputPath, outputDir = 'storage/converted') {
    const basename = path.basename(inputPath, path.extname(inputPath));
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return path.join(outputDir, `${basename}-${timestamp}.html`);
  }

  async saveResult(content, outputPath) {
    await fs.ensureDir(path.dirname(outputPath));
    await fs.writeFile(outputPath, content, 'utf8');
    return outputPath;
  }
}

module.exports = BaseConverter;