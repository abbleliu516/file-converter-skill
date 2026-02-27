const BaseConverter = require('./base');
const fs = require('fs-extra');
const mammoth = require('mammoth');
const path = require('path');

class DocxConverter extends BaseConverter {
  constructor() {
    super(['docx', 'doc']);
  }

  async convert(filePath, options = {}) {
    try {
      const buffer = await fs.readFile(filePath);

      const result = await mammoth.convertToHtml(buffer, {
        convertImage: mammoth.images.imgElement(async (image) => {
          // 保存图片并返回相对路径
          const imageBuffer = await image.read();
          const imageName = `image-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${image.contentType.split('/')[1]}`;
          const imagePath = path.join('storage/converted/images', imageName);

          await fs.ensureDir(path.dirname(imagePath));
          await fs.writeFile(imagePath, imageBuffer);

          return {
            src: `/converted/images/${imageName}`
          };
        }),
        styleMap: [
          "p[style-name='Title'] => h1:fresh",
          "p[style-name='Heading 1'] => h1:fresh",
          "p[style-name='Heading 2'] => h2:fresh",
          "p[style-name='Heading 3'] => h3:fresh",
          "p[style-name='Heading 4'] => h4:fresh",
          "p[style-name='Heading 5'] => h5:fresh",
          "p[style-name='Heading 6'] => h6:fresh"
        ]
      });

      const html = result.value;
      const title = options.title || this.extractTitle(html) || 'DOCX Document';

      const wrappedHtml = this.wrapWithTemplate(html, {
        ...options,
        title,
        style: 'github docx'
      });

      const outputPath = this.generateOutputPath(filePath);
      await this.saveResult(wrappedHtml, outputPath);

      const warnings = result.messages.length > 0 ? result.messages : undefined;

      return {
        success: true,
        outputPath,
        originalFile: filePath,
        title,
        type: 'docx',
        size: wrappedHtml.length,
        warnings
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        originalFile: filePath
      };
    }
  }

  extractTitle(html) {
    // 尝试从第一个H1标签提取标题
    const titleMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    return titleMatch ? titleMatch[1].trim() : null;
  }
}

module.exports = DocxConverter;