const BaseConverter = require('./base');
const fs = require('fs-extra');
const MarkdownIt = require('markdown-it');
const hljs = require('highlight.js');

class MarkdownConverter extends BaseConverter {
  constructor() {
    super(['md', 'markdown']);
    this.md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      highlight: function (str, lang) {
        if (lang && hljs.getLanguage(lang)) {
          try {
            return '<pre class="hljs"><code>' +
                   hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
                   '</code></pre>';
          } catch (__) {}
        }

        return '<pre class="hljs"><code>' + this.md.utils.escapeHtml(str) + '</code></pre>';
      }.bind(this)
    });
  }

  async convert(filePath, options = {}) {
    try {
      const markdownContent = await fs.readFile(filePath, 'utf8');
      const html = this.md.render(markdownContent);

      const title = options.title || this.extractTitle(markdownContent) || 'Markdown Document';
      const wrappedHtml = this.wrapWithTemplate(html, {
        ...options,
        title,
        style: 'github markdown'
      });

      const outputPath = this.generateOutputPath(filePath);
      await this.saveResult(wrappedHtml, outputPath);

      return {
        success: true,
        outputPath,
        originalFile: filePath,
        title,
        type: 'markdown',
        size: wrappedHtml.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        originalFile: filePath
      };
    }
  }

  extractTitle(content) {
    // 尝试从第一个H1标题提取标题
    const titleMatch = content.match(/^#\s+(.+)$/m);
    return titleMatch ? titleMatch[1].trim() : null;
  }
}

module.exports = MarkdownConverter;