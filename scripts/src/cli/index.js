#!/usr/bin/env node

/**
 * 文件转换服务 - 命令行工具
 * 作者: Abble
 * 创作时间: 2026.1.27
 */

const { Command } = require('commander');
const path = require('path');
const fs = require('fs-extra');
const ConversionManager = require('../manager/conversion');
const NetworkUtils = require('../server/utils/network');
const QRCodeUtils = require('../server/utils/qrcode');
const { startServer } = require('../app');

const program = new Command();

program
  .name('file-converter')
  .description('本地文件转换服务 - 支持Markdown、DOCX、Excel转HTML')
  .version('1.0.0');

// 转换单个文件
program
  .command('convert')
  .description('转换单个文件或文件夹中的所有文件')
  .argument('<path>', '文件或文件夹路径')
  .option('-o, --output <dir>', '输出目录', 'converted')
  .option('-t, --title <title>', '自定义文档标题')
  .option('-s, --style <style>', '样式主题', 'github')
  .option('--verbose', '显示详细信息')
  .action(async (filePath, options) => {
    try {
      const conversionManager = new ConversionManager();
      const fullPath = path.resolve(filePath);

      if (!await fs.pathExists(fullPath)) {
        console.error(`❌ 文件或文件夹不存在: ${filePath}`);
        process.exit(1);
      }

      const stats = await fs.stat(fullPath);

      if (stats.isFile()) {
        // 转换单个文件
        await convertSingleFile(conversionManager, fullPath, options);
      } else if (stats.isDirectory()) {
        // 转换文件夹中的所有支持文件
        await convertDirectory(conversionManager, fullPath, options);
      }
    } catch (error) {
      console.error(`❌ 转换失败: ${error.message}`);
      if (options.verbose) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

// 启动Web服务
program
  .command('serve')
  .description('启动Web服务')
  .option('-p, --port <port>', '端口号', '3000')
  .option('--no-qr', '不显示二维码')
  .option('--host <host>', '绑定地址', '0.0.0.0')
  .action(async (options) => {
    try {
      const port = parseInt(options.port);
      console.log('🚀 正在启动文件转换服务...\n');

      const { server, port: actualPort, urls } = await startServer(port);

      if (!options.noQr && urls.length > 1) {
        console.log('\n扫描二维码快速访问:');
        await QRCodeUtils.showQRCode(urls[1] || urls[0]);
      }

      // 监听退出信号
      process.on('SIGINT', () => {
        console.log('\n🛑 正在关闭服务...');
        server.close(() => {
          console.log('✅ 服务已关闭');
          process.exit(0);
        });
      });
    } catch (error) {
      console.error(`❌ 启动服务失败: ${error.message}`);
      process.exit(1);
    }
  });

// 显示访问地址和二维码
program
  .command('qr')
  .description('显示当前服务的访问地址和二维码')
  .option('-p, --port <port>', '端口号', '3000')
  .action(async (options) => {
    try {
      const port = parseInt(options.port);
      const urls = NetworkUtils.getAccessUrls(port);

      console.log('📱 服务访问地址:');
      urls.forEach((url, index) => {
        if (index === 0) {
          console.log(`  本地访问: ${url}`);
        } else {
          console.log(`  局域网访问: ${url}`);
        }
      });

      if (urls.length > 1) {
        console.log('\n扫描二维码访问:');
        await QRCodeUtils.showQRCode(urls[1]);
      }
    } catch (error) {
      console.error(`❌ 获取访问信息失败: ${error.message}`);
      process.exit(1);
    }
  });

// 批量转换
program
  .command('batch')
  .description('批量转换多个文件')
  .argument('<files...>', '要转换的文件列表')
  .option('-o, --output <dir>', '输出目录', 'converted')
  .option('-s, --style <style>', '样式主题', 'github')
  .option('--verbose', '显示详细信息')
  .action(async (files, options) => {
    try {
      const conversionManager = new ConversionManager();
      const results = [];

      console.log(`🔄 开始批量转换 ${files.length} 个文件...\n`);

      for (const file of files) {
        const fullPath = path.resolve(file);

        if (!await fs.pathExists(fullPath)) {
          console.log(`⚠️  跳过不存在的文件: ${file}`);
          continue;
        }

        try {
          const result = await conversionManager.convert(fullPath, {
            style: options.style
          });

          if (result.success) {
            console.log(`✅ ${file} -> ${path.basename(result.outputPath)}`);
          } else {
            console.log(`❌ ${file}: ${result.error}`);
          }

          results.push(result);
        } catch (error) {
          console.log(`❌ ${file}: ${error.message}`);
          results.push({ success: false, error: error.message, originalFile: file });
        }
      }

      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      console.log(`\n📊 转换完成: 成功 ${successful} 个，失败 ${failed} 个`);

      if (failed > 0 && options.verbose) {
        console.log('\n失败详情:');
        results.filter(r => !r.success).forEach(r => {
          console.log(`  ${r.originalFile}: ${r.error}`);
        });
      }
    } catch (error) {
      console.error(`❌ 批量转换失败: ${error.message}`);
      if (options.verbose) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

// 清理旧文件
program
  .command('cleanup')
  .description('清理转换后的旧文件')
  .option('-d, --days <days>', '保留天数', '7')
  .option('--dry-run', '仅显示要删除的文件，不实际删除')
  .action(async (options) => {
    try {
      const FileManager = require('../manager/file');
      const fileManager = new FileManager();

      const maxAge = parseInt(options.days) * 24 * 60 * 60 * 1000;

      if (options.dryRun) {
        console.log(`🔍 查找 ${options.days} 天前的文件...`);
        // 实现dry-run逻辑
      } else {
        console.log(`🧹 清理 ${options.days} 天前的文件...`);
        await fileManager.cleanOldFiles(maxAge);
        console.log('✅ 清理完成');
      }
    } catch (error) {
      console.error(`❌ 清理失败: ${error.message}`);
      process.exit(1);
    }
  });

// 查看支持的格式
program
  .command('formats')
  .description('显示支持的文件格式')
  .action(() => {
    const conversionManager = new ConversionManager();
    const formats = conversionManager.getSupportedExtensions();

    console.log('📋 支持的文件格式:');
    console.log(`  ${formats.join(', ')}\n`);

    console.log('格式说明:');
    console.log('  📝 Markdown (.md, .markdown) - 支持代码高亮、表格等');
    console.log('  📄 Word文档 (.docx, .doc) - 保持格式、图片、表格');
    console.log('  📊 Excel (.xlsx, .xls) - 支持多工作表、表格数据');
    console.log('  📈 CSV (.csv) - 转换为HTML表格格式');
  });

// 工具函数
async function convertSingleFile(conversionManager, filePath, options) {
  console.log(`🔄 转换文件: ${path.basename(filePath)}`);

  if (!conversionManager.isSupported(filePath)) {
    throw new Error(`不支持的文件格式: ${path.extname(filePath)}`);
  }

  const result = await conversionManager.convert(filePath, {
    title: options.title,
    style: options.style
  });

  if (result.success) {
    console.log(`✅ 转换成功: ${path.basename(result.outputPath)}`);
    console.log(`📁 输出位置: ${result.outputPath}`);

    if (options.verbose) {
      console.log(`📊 文件大小: ${(result.size / 1024).toFixed(1)} KB`);
      console.log(`🏷️  文档标题: ${result.title}`);
      console.log(`🎨 样式主题: ${options.style}`);
    }
  } else {
    throw new Error(result.error);
  }
}

async function convertDirectory(conversionManager, dirPath, options) {
  console.log(`🔄 扫描文件夹: ${dirPath}`);

  const files = await fs.readdir(dirPath);
  const supportedFiles = [];

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stats = await fs.stat(filePath);

    if (stats.isFile() && conversionManager.isSupported(filePath)) {
      supportedFiles.push(filePath);
    }
  }

  if (supportedFiles.length === 0) {
    console.log('⚠️  文件夹中没有找到支持的文件格式');
    return;
  }

  console.log(`📁 找到 ${supportedFiles.length} 个文件，开始转换...\n`);

  const results = await conversionManager.batchConvert(supportedFiles, {
    style: options.style
  });

  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  results.forEach(result => {
    if (result.success) {
      console.log(`✅ ${path.basename(result.originalFile)} -> ${path.basename(result.outputPath)}`);
    } else {
      console.log(`❌ ${path.basename(result.originalFile)}: ${result.error}`);
    }
  });

  console.log(`\n📊 转换完成: 成功 ${successful} 个，失败 ${failed} 个`);
}

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('❌ 未处理的异常:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ 未处理的Promise拒绝:', error.message);
  process.exit(1);
});

program.parse();