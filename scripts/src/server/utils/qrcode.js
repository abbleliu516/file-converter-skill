const QRCode = require('qrcode');
const fs = require('fs-extra');
const path = require('path');

class QRCodeUtils {
  static async generateQR(text, options = {}) {
    const defaultOptions = {
      type: 'terminal',
      errorCorrectionLevel: 'M',
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      if (finalOptions.type === 'terminal') {
        // 在终端显示二维码
        const qrString = await QRCode.toString(text, { type: 'terminal' });
        return qrString;
      } else if (finalOptions.type === 'png') {
        // 生成PNG图片
        const buffer = await QRCode.toBuffer(text, finalOptions);
        return buffer;
      } else if (finalOptions.type === 'svg') {
        // 生成SVG
        const svg = await QRCode.toString(text, { type: 'svg', ...finalOptions });
        return svg;
      } else {
        // 生成DataURL
        const dataURL = await QRCode.toDataURL(text, finalOptions);
        return dataURL;
      }
    } catch (error) {
      throw new Error(`生成二维码失败: ${error.message}`);
    }
  }

  static async showQRCode(url) {
    try {
      console.log('\n扫描二维码访问服务:');
      const qrString = await this.generateQR(url, { type: 'terminal' });
      console.log(qrString);
      console.log(`URL: ${url}\n`);
    } catch (error) {
      console.error('显示二维码失败:', error.message);
      console.log(`请手动访问: ${url}\n`);
    }
  }

  static async saveQRCode(text, filePath, options = {}) {
    const ext = path.extname(filePath).toLowerCase();

    let type = 'png';
    if (ext === '.svg') type = 'svg';

    const result = await this.generateQR(text, { type, ...options });

    if (type === 'png') {
      await fs.writeFile(filePath, result);
    } else {
      await fs.writeFile(filePath, result, 'utf8');
    }

    return filePath;
  }

  static async generateMultipleQR(urls) {
    const results = [];

    for (const url of urls) {
      try {
        const qr = await this.generateQR(url);
        results.push({
          url,
          qr,
          success: true
        });
      } catch (error) {
        results.push({
          url,
          error: error.message,
          success: false
        });
      }
    }

    return results;
  }

  static async generateQRWithLogo(text, logoPath, options = {}) {
    // 这个功能需要更复杂的图像处理，暂时留作扩展
    // 可以使用sharp或canvas库来实现
    throw new Error('带Logo的二维码功能暂未实现');
  }
}

module.exports = QRCodeUtils;