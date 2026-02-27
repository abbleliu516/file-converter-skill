/**
 * 文件转换服务 - 主应用文件
 * 作者: Abble
 * 创作时间: 2026.1.27
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const ConversionManager = require('./manager/conversion');
const NetworkUtils = require('./server/utils/network');
const QRCodeUtils = require('./server/utils/qrcode');

const app = express();

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../public')));
app.use('/converted', express.static(path.join(__dirname, '../storage/converted')));

// 创建转换管理器实例
const conversionManager = new ConversionManager();

// 将转换管理器添加到app中，供路由使用
app.locals.conversionManager = conversionManager;

// 将端口信息保存到app.locals中，供ngrok使用
app.locals.serverPort = null;

// 路由
app.use('/api', require('./server/routes/api'));
app.use('/', require('./server/routes/pages'));

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: '页面未找到'
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message
  });
});

// 启动服务器函数
async function startServer(port = 3000) {
  try {
    // 确保端口可用
    const availablePort = await NetworkUtils.findAvailablePort(port);

    return new Promise((resolve) => {
      const server = app.listen(availablePort, '0.0.0.0', () => {
        // 保存实际使用的端口到app.locals
        app.locals.serverPort = availablePort;
        console.log('🚀 文件转换服务已启动');
        console.log('================================');

        const urls = NetworkUtils.getAccessUrls(availablePort);
        console.log('访问地址:');
        urls.forEach((url, index) => {
          if (index === 0) {
            console.log(`  本地访问: ${url}`);
          } else {
            console.log(`  局域网访问: ${url}`);
          }
        });

        console.log('================================');

        // 显示二维码
        const primaryUrl = urls[1] || urls[0]; // 优先显示局域网地址
        QRCodeUtils.showQRCode(primaryUrl);

        console.log('支持的文件格式:', conversionManager.getSupportedExtensions().join(', '));
        console.log('按 Ctrl+C 停止服务\n');

        resolve({
          server,
          port: availablePort,
          urls
        });
      });

      // 优雅关闭
      process.on('SIGINT', () => {
        console.log('\n正在关闭服务器...');
        server.close(() => {
          console.log('服务器已关闭');
          process.exit(0);
        });
      });

      process.on('SIGTERM', () => {
        console.log('\n收到终止信号，正在关闭服务器...');
        server.close(() => {
          console.log('服务器已关闭');
          process.exit(0);
        });
      });
    });
  } catch (error) {
    console.error('启动服务器失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行此文件，启动服务器
if (require.main === module) {
  const port = process.env.PORT || 3000;
  startServer(port);
}

module.exports = { app, startServer };