const router = require('express').Router();
const path = require('path');

// 主页面
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../../public/index.html'));
});

// 文件预览页面（可选）
router.get('/preview/:filename', (req, res) => {
  const filename = req.params.filename;
  res.redirect(`/converted/${filename}`);
});

// 健康检查页面
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

module.exports = router;