const fs = require('fs-extra');
const path = require('path');

class FileManager {
  constructor() {
    this.uploadsDir = 'storage/uploads';
    this.convertedDir = 'storage/converted';
    this.ensureDirectories();
  }

  async ensureDirectories() {
    await fs.ensureDir(this.uploadsDir);
    await fs.ensureDir(this.convertedDir);
    await fs.ensureDir(path.join(this.convertedDir, 'images'));
  }

  async saveUploadedFile(file, customName = null) {
    const fileName = customName || `${Date.now()}-${file.originalname}`;
    const filePath = path.join(this.uploadsDir, fileName);

    await fs.move(file.path, filePath);

    return {
      originalName: file.originalname,
      fileName,
      filePath,
      size: file.size,
      mimeType: file.mimetype
    };
  }

  async deleteFile(filePath) {
    if (await fs.pathExists(filePath)) {
      await fs.remove(filePath);
      return true;
    }
    return false;
  }

  async getFileInfo(filePath) {
    if (!await fs.pathExists(filePath)) {
      return null;
    }

    const stats = await fs.stat(filePath);
    return {
      path: filePath,
      size: stats.size,
      modified: stats.mtime,
      created: stats.birthtime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile()
    };
  }

  async cleanOldFiles(maxAge = 7 * 24 * 60 * 60 * 1000) { // 默认7天
    const directories = [this.uploadsDir, this.convertedDir];

    for (const dir of directories) {
      if (!await fs.pathExists(dir)) continue;

      const files = await fs.readdir(dir);
      const now = Date.now();

      for (const file of files) {
        const filePath = path.join(dir, file);
        const stats = await fs.stat(filePath);

        if (now - stats.mtime.getTime() > maxAge) {
          await fs.remove(filePath);
        }
      }
    }
  }

  getFileExtension(filename) {
    return path.extname(filename).toLowerCase().slice(1);
  }

  isValidFileType(filename, allowedExtensions) {
    const ext = this.getFileExtension(filename);
    return allowedExtensions.includes(ext);
  }

  formatFileSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}

module.exports = FileManager;