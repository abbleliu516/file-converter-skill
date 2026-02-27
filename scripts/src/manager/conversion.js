/**
 * 转换管理器
 * 作者: Abble
 * 创作时间: 2026.1.27
 */

const path = require('path');
const fs = require('fs-extra');

class ConversionManager {
  constructor() {
    this.converters = new Map();
    this.registerConverters();
  }

  registerConverters() {
    const MarkdownConverter = require('../converters/markdown');
    const DocxConverter = require('../converters/docx');
    const ExcelConverter = require('../converters/excel');

    const mdConverter = new MarkdownConverter();
    const docxConverter = new DocxConverter();
    const excelConverter = new ExcelConverter();

    // 注册Markdown转换器
    mdConverter.supportedExtensions.forEach(ext => {
      this.converters.set(ext, mdConverter);
    });

    // 注册DOCX转换器
    docxConverter.supportedExtensions.forEach(ext => {
      this.converters.set(ext, docxConverter);
    });

    // 注册Excel转换器
    excelConverter.supportedExtensions.forEach(ext => {
      this.converters.set(ext, excelConverter);
    });
  }

  async convert(filePath, options = {}) {
    const ext = path.extname(filePath).toLowerCase().slice(1);
    const converter = this.converters.get(ext);

    if (!converter) {
      throw new Error(`不支持的文件格式: ${ext}`);
    }

    // 检查文件是否存在
    if (!await fs.pathExists(filePath)) {
      throw new Error(`文件不存在: ${filePath}`);
    }

    return await converter.convert(filePath, options);
  }

  getSupportedExtensions() {
    return Array.from(this.converters.keys());
  }

  isSupported(filePath) {
    const ext = path.extname(filePath).toLowerCase().slice(1);
    return this.converters.has(ext);
  }

  async batchConvert(filePaths, options = {}) {
    const results = [];

    for (const filePath of filePaths) {
      try {
        const result = await this.convert(filePath, options);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          error: error.message,
          originalFile: filePath
        });
      }
    }

    return results;
  }

  async getConvertedFiles() {
    const convertedDir = 'storage/converted';

    if (!await fs.pathExists(convertedDir)) {
      return [];
    }

    const files = await fs.readdir(convertedDir);
    const htmlFiles = files.filter(file => file.endsWith('.html'));

    const fileInfos = await Promise.all(htmlFiles.map(async (file) => {
      const filePath = path.join(convertedDir, file);
      const stats = await fs.stat(filePath);

      return {
        name: file,
        path: filePath,
        url: `/converted/${file}`,
        size: stats.size,
        modified: stats.mtime,
        created: stats.birthtime
      };
    }));

    // 按修改时间降序排列
    return fileInfos.sort((a, b) => b.modified - a.modified);
  }
}

module.exports = ConversionManager;