const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const ConversionManager = require('../../manager/conversion');
const FileManager = require('../../manager/file');
const ngrokManager = require('../utils/ngrok');

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'storage/uploads/')
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${timestamp}-${name}${ext}`)
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB限制
  },
  fileFilter: function (req, file, cb) {
    const allowedExtensions = ['md', 'markdown', 'docx', 'doc', 'xlsx', 'xls', 'csv'];
    const ext = path.extname(file.originalname).toLowerCase().slice(1);

    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`不支持的文件格式: ${ext}。支持的格式: ${allowedExtensions.join(', ')}`));
    }
  }
});

const conversionManager = new ConversionManager();
const fileManager = new FileManager();

// 文件上传和转换API
router.post('/convert', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择要转换的文件'
      });
    }

    const options = {
      title: req.body.title || null,
      style: req.body.style || 'github'
    };

    const result = await conversionManager.convert(req.file.path, options);

    if (result.success) {
      // 转换成功后删除上传的文件
      await fileManager.deleteFile(req.file.path);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 批量转换API
router.post('/convert-batch', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: '请选择要转换的文件'
      });
    }

    const options = {
      title: req.body.title || null,
      style: req.body.style || 'github'
    };

    const filePaths = req.files.map(file => file.path);
    const results = await conversionManager.batchConvert(filePaths, options);

    // 清理上传的文件
    for (const filePath of filePaths) {
      await fileManager.deleteFile(filePath);
    }

    res.json({
      success: true,
      results,
      total: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取已转换文件列表
router.get('/files', async (req, res) => {
  try {
    const files = await conversionManager.getConvertedFiles();
    res.json({
      success: true,
      files
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 删除转换后的文件
router.delete('/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join('storage/converted', filename);

    const deleted = await fileManager.deleteFile(filePath);

    if (deleted) {
      res.json({
        success: true,
        message: '文件已删除'
      });
    } else {
      res.status(404).json({
        success: false,
        error: '文件不存在'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取支持的文件格式
router.get('/formats', (req, res) => {
  const formats = conversionManager.getSupportedExtensions();
  res.json({
    success: true,
    formats
  });
});

// 系统状态API
router.get('/status', (req, res) => {
  const NetworkUtils = require('../utils/network');

  res.json({
    success: true,
    status: 'running',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    network: NetworkUtils.getNetworkInfo(),
    supportedFormats: conversionManager.getSupportedExtensions()
  });
});

// 清理旧文件API
router.post('/cleanup', async (req, res) => {
  try {
    const maxAge = req.body.maxAge || 7 * 24 * 60 * 60 * 1000; // 默认7天
    await fileManager.cleanOldFiles(maxAge);

    res.json({
      success: true,
      message: '清理完成'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Ngrok外网访问API

// 启动ngrok隧道
router.post('/ngrok/start', async (req, res) => {
  try {
    console.log('收到启动ngrok请求');

    // 获取当前服务器端口（从请求中推断）
    const serverPort = req.app.locals.serverPort || 3000;

    const result = await ngrokManager.start(serverPort);

    if (result.success) {
      console.log(`Ngrok隧道启动成功: ${result.publicUrl}`);
      res.json({
        success: true,
        publicUrl: result.publicUrl,
        status: result.status,
        message: '外网访问已启用'
      });
    } else {
      console.error(`Ngrok启动失败: ${result.error}`);
      res.json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Ngrok启动异常:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 停止ngrok隧道
router.post('/ngrok/stop', async (req, res) => {
  try {
    console.log('收到停止ngrok请求');

    const result = await ngrokManager.stop();

    if (result.success) {
      console.log('Ngrok隧道停止成功');
      res.json({
        success: true,
        message: result.message || '外网访问已停止'
      });
    } else {
      res.json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Ngrok停止异常:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取ngrok状态
router.get('/ngrok/status', (req, res) => {
  try {
    const status = ngrokManager.getStatus();

    res.json({
      success: true,
      ...status
    });
  } catch (error) {
    console.error('获取ngrok状态异常:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 错误处理中间件
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: '文件大小超出限制（最大10MB）'
      });
    }
  }

  res.status(500).json({
    success: false,
    error: error.message
  });
});

module.exports = router;