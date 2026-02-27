class FileConverterApp {
  constructor() {
    this.ngrokStatusInterval = null;
    this.initEventListeners();
    this.loadAccessInfo();
    this.loadConvertedFiles();
    this.setupWebSocket();
    this.initNgrokFeatures();
  }

  initEventListeners() {
    // 单文件上传
    document.getElementById('fileInput').addEventListener('change', this.handleFileUpload.bind(this));

    // 多文件上传
    document.getElementById('multiFileInput').addEventListener('change', this.handleBatchUpload.bind(this));

    // 拖拽上传
    const dropZone = document.getElementById('dropZone');
    dropZone.addEventListener('dragover', this.handleDragOver.bind(this));
    dropZone.addEventListener('drop', this.handleFileDrop.bind(this));
    dropZone.addEventListener('dragenter', this.handleDragEnter.bind(this));
    dropZone.addEventListener('dragleave', this.handleDragLeave.bind(this));

    // Ngrok控制
    document.getElementById('ngrokToggle').addEventListener('click', this.toggleNgrok.bind(this));
  }

  async loadAccessInfo() {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();

      if (data.success) {
        const port = window.location.port || 3000;
        const protocol = window.location.protocol;
        const hostname = window.location.hostname;

        // 更新访问地址
        const localUrl = `${protocol}//${hostname}:${port}`;
        const networkIPs = data.network.interfaces.map(iface => `${protocol}//${iface.ip}:${port}`);

        document.getElementById('localUrl').textContent = localUrl;
        document.getElementById('localUrl').href = localUrl;

        if (networkIPs.length > 0) {
          document.getElementById('networkUrl').textContent = networkIPs[0];
          document.getElementById('networkUrl').href = networkIPs[0];

          // 生成二维码
          this.generateQRCode(networkIPs[0]);
        }
      }
    } catch (error) {
      console.error('加载访问信息失败:', error);
      document.getElementById('qrCode').innerHTML = '<p>无法加载二维码</p>';
    }
  }

  async generateQRCode(url) {
    try {
      // 使用第三方二维码生成服务
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;

      document.getElementById('qrCode').innerHTML = `
        <img src="${qrUrl}" alt="访问二维码" style="max-width: 200px;">
        <p><small>${url}</small></p>
      `;
    } catch (error) {
      console.error('生成二维码失败:', error);
      document.getElementById('qrCode').innerHTML = `<p>URL: ${url}</p>`;
    }
  }

  setupWebSocket() {
    // 简单的实时更新模拟
    setInterval(() => {
      this.refreshFileList();
    }, 30000); // 每30秒自动刷新文件列表
  }

  handleDragOver(event) {
    event.preventDefault();
  }

  handleDragEnter(event) {
    event.preventDefault();
    document.getElementById('dropZone').classList.add('dragover');
  }

  handleDragLeave(event) {
    event.preventDefault();
    if (!event.target.closest('#dropZone')) {
      document.getElementById('dropZone').classList.remove('dragover');
    }
  }

  async handleFileDrop(event) {
    event.preventDefault();
    document.getElementById('dropZone').classList.remove('dragover');

    const files = Array.from(event.dataTransfer.files);

    if (files.length === 1) {
      await this.convertFile(files[0]);
    } else if (files.length > 1) {
      await this.convertBatch(files);
    }
  }

  async handleFileUpload(event) {
    const files = event.target.files;
    if (files.length > 0) {
      await this.convertFile(files[0]);
    }
    event.target.value = ''; // 清空输入
  }

  async handleBatchUpload(event) {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      await this.convertBatch(files);
    }
    event.target.value = ''; // 清空输入
  }

  async convertFile(file) {
    if (!this.isValidFileType(file.name)) {
      this.showMessage('不支持的文件格式', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.showProgress(`转换中: ${file.name}`, 'single');

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage(`转换成功: ${file.name}`, 'success');
        this.loadConvertedFiles();
      } else {
        this.showMessage(`转换失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.showMessage(`转换失败: ${error.message}`, 'error');
    } finally {
      this.hideProgress();
    }
  }

  async convertBatch(files) {
    const validFiles = files.filter(file => this.isValidFileType(file.name));

    if (validFiles.length === 0) {
      this.showMessage('没有有效的文件可以转换', 'error');
      return;
    }

    if (validFiles.length !== files.length) {
      this.showMessage(`${files.length - validFiles.length} 个文件被跳过（格式不支持）`, 'info');
    }

    const formData = new FormData();
    validFiles.forEach(file => {
      formData.append('files', file);
    });

    this.showProgress(`批量转换中: ${validFiles.length} 个文件`, 'batch');

    try {
      const response = await fetch('/api/convert-batch', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage(
          `批量转换完成: 成功 ${result.successful} 个，失败 ${result.failed} 个`,
          result.failed > 0 ? 'info' : 'success'
        );
        this.loadConvertedFiles();
      } else {
        this.showMessage(`批量转换失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.showMessage(`批量转换失败: ${error.message}`, 'error');
    } finally {
      this.hideProgress();
    }
  }

  async loadConvertedFiles() {
    try {
      const response = await fetch('/api/files');
      const data = await response.json();

      if (data.success) {
        this.displayFileList(data.files);
      } else {
        document.getElementById('fileList').innerHTML = '<p>加载文件列表失败</p>';
      }
    } catch (error) {
      console.error('加载文件列表失败:', error);
      document.getElementById('fileList').innerHTML = '<p>无法连接到服务器</p>';
    }
  }

  displayFileList(files) {
    const fileList = document.getElementById('fileList');

    if (files.length === 0) {
      fileList.innerHTML = '<p>暂无转换文件</p>';
      return;
    }

    const fileItems = files.map(file => {
      const fileSize = this.formatFileSize(file.size);
      const modifiedTime = new Date(file.modified).toLocaleString();

      return `
        <div class="file-item">
          <div class="file-info">
            <div class="file-name">${file.name}</div>
            <div class="file-meta">
              大小: ${fileSize} | 修改时间: ${modifiedTime}
            </div>
          </div>
          <div class="file-actions">
            <a href="${file.url}" target="_blank" class="btn">预览</a>
            <a href="${file.url}" download class="btn">下载</a>
            <button class="btn btn-danger" onclick="app.deleteFile('${file.name}')">删除</button>
          </div>
        </div>
      `;
    }).join('');

    fileList.innerHTML = fileItems;
  }

  async deleteFile(filename) {
    if (!confirm(`确定要删除文件 "${filename}" 吗？`)) {
      return;
    }

    try {
      const response = await fetch(`/api/files/${filename}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage('文件删除成功', 'success');
        this.loadConvertedFiles();
      } else {
        this.showMessage(`删除失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.showMessage(`删除失败: ${error.message}`, 'error');
    }
  }

  async cleanupOldFiles() {
    if (!confirm('确定要清理7天前的旧文件吗？')) {
      return;
    }

    try {
      const response = await fetch('/api/cleanup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          maxAge: 7 * 24 * 60 * 60 * 1000 // 7天
        })
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage('清理完成', 'success');
        this.loadConvertedFiles();
      } else {
        this.showMessage(`清理失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.showMessage(`清理失败: ${error.message}`, 'error');
    }
  }

  showProgress(message, type) {
    const progressSection = document.getElementById('progressSection');
    const progressList = document.getElementById('progressList');

    progressList.innerHTML = `
      <div class="file-item">
        <div class="file-info">
          <div class="file-name">
            <span class="loading"></span> ${message}
          </div>
        </div>
      </div>
    `;

    progressSection.style.display = 'block';
  }

  hideProgress() {
    const progressSection = document.getElementById('progressSection');
    progressSection.style.display = 'none';
  }

  showMessage(message, type = 'info') {
    const messageDiv = document.getElementById('statusMessage');
    messageDiv.className = `status-message status-${type}`;
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';

    // 3秒后自动隐藏
    setTimeout(() => {
      messageDiv.style.display = 'none';
    }, 3000);
  }

  isValidFileType(filename) {
    const allowedExtensions = ['md', 'markdown', 'docx', 'doc', 'xlsx', 'xls', 'csv'];
    const extension = filename.split('.').pop().toLowerCase();
    return allowedExtensions.includes(extension);
  }

  formatFileSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  refreshFileList() {
    this.loadConvertedFiles();
  }

  // ===== Ngrok相关功能 =====

  /**
   * 初始化Ngrok功能
   */
  async initNgrokFeatures() {
    // 检查初始状态
    await this.checkNgrokStatus();

    // 开始状态轮询
    this.startNgrokStatusPolling();
  }

  /**
   * 切换Ngrok状态
   */
  async toggleNgrok() {
    const button = document.getElementById('ngrokToggle');
    const status = document.getElementById('ngrokStatus');

    try {
      if (status.classList.contains('status-running')) {
        // 停止ngrok
        await this.stopNgrok();
      } else {
        // 启动ngrok
        await this.startNgrok();
      }
    } catch (error) {
      console.error('Ngrok操作失败:', error);
      this.showMessage(`Ngrok操作失败: ${error.message}`, 'error');
    }
  }

  /**
   * 启动Ngrok隧道
   */
  async startNgrok() {
    const button = document.getElementById('ngrokToggle');
    const status = document.getElementById('ngrokStatus');

    // 更新UI为启动中状态
    this.updateNgrokUI('starting', null);
    button.disabled = true;
    button.classList.add('btn-loading');

    try {
      const response = await fetch('/api/ngrok/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage('外网访问已启用！', 'success');
        // 状态会通过轮询更新
      } else {
        this.updateNgrokUI('error', null, result.error);
        this.showMessage(`启动失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.updateNgrokUI('error', null, error.message);
      this.showMessage(`启动失败: ${error.message}`, 'error');
    } finally {
      button.disabled = false;
      button.classList.remove('btn-loading');
    }
  }

  /**
   * 停止Ngrok隧道
   */
  async stopNgrok() {
    const button = document.getElementById('ngrokToggle');

    button.disabled = true;
    button.classList.add('btn-loading');

    try {
      const response = await fetch('/api/ngrok/stop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (result.success) {
        this.showMessage('外网访问已停止', 'info');
        this.updateNgrokUI('stopped', null);
      } else {
        this.showMessage(`停止失败: ${result.error}`, 'error');
      }
    } catch (error) {
      this.showMessage(`停止失败: ${error.message}`, 'error');
    } finally {
      button.disabled = false;
      button.classList.remove('btn-loading');
    }
  }

  /**
   * 检查Ngrok状态
   */
  async checkNgrokStatus() {
    try {
      const response = await fetch('/api/ngrok/status');
      const result = await response.json();

      if (result.success) {
        if (result.isRunning) {
          this.updateNgrokUI('running', result.publicUrl, null, result.uptime);
        } else {
          this.updateNgrokUI('stopped', null);
        }
      }
    } catch (error) {
      console.error('检查Ngrok状态失败:', error);
      this.updateNgrokUI('error', null, '无法连接到服务器');
    }
  }

  /**
   * 开始状态轮询
   */
  startNgrokStatusPolling() {
    // 每5秒检查一次状态
    this.ngrokStatusInterval = setInterval(() => {
      this.checkNgrokStatus();
    }, 5000);
  }

  /**
   * 停止状态轮询
   */
  stopNgrokStatusPolling() {
    if (this.ngrokStatusInterval) {
      clearInterval(this.ngrokStatusInterval);
      this.ngrokStatusInterval = null;
    }
  }

  /**
   * 更新Ngrok UI状态
   */
  updateNgrokUI(status, publicUrl = null, error = null, uptime = 0) {
    const button = document.getElementById('ngrokToggle');
    const statusSpan = document.getElementById('ngrokStatus');
    const infoDiv = document.getElementById('ngrokInfo');
    const publicUrlLink = document.getElementById('publicUrl');
    const qrCodeDiv = document.getElementById('publicQRCode');
    const uptimeSpan = document.getElementById('ngrokUptime');

    // 重置状态类
    statusSpan.className = 'status-indicator';
    button.className = 'btn';

    switch (status) {
      case 'stopped':
        statusSpan.classList.add('status-stopped');
        statusSpan.textContent = '未启用';
        button.textContent = '启用外网访问';
        button.classList.add('btn-primary');
        infoDiv.style.display = 'none';
        break;

      case 'starting':
        statusSpan.classList.add('status-starting');
        statusSpan.textContent = '启动中...';
        button.textContent = '启动中...';
        button.classList.add('btn-primary');
        infoDiv.style.display = 'none';
        break;

      case 'running':
        statusSpan.classList.add('status-running');
        statusSpan.textContent = '已启用';
        button.textContent = '停止外网访问';
        button.classList.add('btn-danger');

        if (publicUrl) {
          publicUrlLink.href = publicUrl;
          publicUrlLink.textContent = publicUrl;

          // 生成二维码
          this.generatePublicQRCode(publicUrl);

          // 更新运行时间
          if (uptime > 0) {
            const hours = Math.floor(uptime / 3600);
            const minutes = Math.floor((uptime % 3600) / 60);
            const seconds = uptime % 60;
            uptimeSpan.textContent = `运行时间: ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
          }
        }

        infoDiv.style.display = 'block';
        break;

      case 'error':
        statusSpan.classList.add('status-error');
        statusSpan.textContent = '错误';
        statusSpan.title = error || '未知错误';
        button.textContent = '启用外网访问';
        button.classList.add('btn-primary');
        infoDiv.style.display = 'none';
        break;
    }
  }

  /**
   * 生成外网访问二维码
   */
  async generatePublicQRCode(url) {
    const qrCodeDiv = document.getElementById('publicQRCode');

    try {
      // 使用第三方二维码生成服务
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(url)}`;

      qrCodeDiv.innerHTML = `
        <img src="${qrUrl}" alt="外网访问二维码" style="max-width: 150px;">
        <p><small>${url}</small></p>
      `;
    } catch (error) {
      console.error('生成二维码失败:', error);
      qrCodeDiv.innerHTML = `<p>URL: ${url}</p>`;
    }
  }
}

// 全局变量和函数
let app;

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', function() {
  app = new FileConverterApp();
});

// 全局函数供HTML调用
function refreshFileList() {
  app.refreshFileList();
}

function cleanupOldFiles() {
  app.cleanupOldFiles();
}