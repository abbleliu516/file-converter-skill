const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

class NgrokManager {
  constructor() {
    this.process = null;
    this.publicUrl = null;
    this.status = 'stopped'; // stopped, starting, running, error
    this.startTime = null;
    this.errorMessage = null;
  }

  /**
   * 启动ngrok隧道
   * @param {number} port 本地服务端口
   * @returns {Promise<{success: boolean, publicUrl?: string, error?: string}>}
   */
  async start(port = 3000) {
    if (this.isRunning()) {
      return {
        success: false,
        error: 'Ngrok隧道已在运行中'
      };
    }

    // 检查ngrok是否安装
    if (!await this.checkNgrokInstalled()) {
      return {
        success: false,
        error: 'Ngrok未安装，请先安装ngrok'
      };
    }

    this.status = 'starting';
    this.errorMessage = null;

    try {
      return new Promise((resolve, reject) => {
        // 启动ngrok进程
        this.process = spawn('ngrok', ['http', port.toString(), '--log=stdout', '--log-format=json'], {
          stdio: ['ignore', 'pipe', 'pipe']
        });

        let resolved = false;
        const timeout = setTimeout(() => {
          if (!resolved) {
            this.stop();
            resolved = true;
            resolve({
              success: false,
              error: '启动超时，请检查网络连接'
            });
          }
        }, 30000); // 30秒超时

        // 处理输出
        this.process.stdout.on('data', (data) => {
          const lines = data.toString().split('\n');

          for (const line of lines) {
            if (line.trim()) {
              try {
                const logEntry = JSON.parse(line);

                // 查找tunnel URL
                if (logEntry.msg && logEntry.msg.includes('started tunnel') && logEntry.url) {
                  this.publicUrl = logEntry.url;
                  this.status = 'running';
                  this.startTime = new Date();

                  if (!resolved) {
                    clearTimeout(timeout);
                    resolved = true;
                    resolve({
                      success: true,
                      publicUrl: this.publicUrl,
                      status: this.status
                    });
                  }
                }
              } catch (e) {
                // 忽略非JSON行
              }
            }
          }
        });

        // 处理错误
        this.process.stderr.on('data', (data) => {
          const error = data.toString();
          console.error('Ngrok error:', error);

          this.status = 'error';
          this.errorMessage = this.parseErrorMessage(error);

          if (!resolved) {
            clearTimeout(timeout);
            resolved = true;
            resolve({
              success: false,
              error: this.errorMessage
            });
          }
        });

        // 处理进程退出
        this.process.on('close', (code) => {
          console.log(`Ngrok进程退出，代码: ${code}`);
          this.cleanup();

          if (!resolved) {
            clearTimeout(timeout);
            resolved = true;
            resolve({
              success: false,
              error: code === 0 ? 'Ngrok正常退出' : `Ngrok异常退出，代码: ${code}`
            });
          }
        });

        this.process.on('error', (error) => {
          console.error('Ngrok进程错误:', error);
          this.status = 'error';
          this.errorMessage = error.message;

          if (!resolved) {
            clearTimeout(timeout);
            resolved = true;
            resolve({
              success: false,
              error: error.message
            });
          }
        });
      });
    } catch (error) {
      this.status = 'error';
      this.errorMessage = error.message;
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 停止ngrok隧道
   * @returns {Promise<{success: boolean, message?: string}>}
   */
  async stop() {
    if (!this.isRunning()) {
      return {
        success: false,
        message: 'Ngrok隧道未运行'
      };
    }

    try {
      if (this.process) {
        this.process.kill('SIGTERM');

        // 等待进程退出
        await new Promise((resolve) => {
          if (this.process) {
            this.process.on('close', resolve);

            // 如果5秒内没有退出，强制杀死
            setTimeout(() => {
              if (this.process) {
                this.process.kill('SIGKILL');
              }
              resolve();
            }, 5000);
          } else {
            resolve();
          }
        });
      }

      this.cleanup();
      return {
        success: true,
        message: 'Ngrok隧道已停止'
      };
    } catch (error) {
      this.cleanup();
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 获取当前状态
   * @returns {Object}
   */
  getStatus() {
    const uptime = this.startTime ? Math.floor((Date.now() - this.startTime.getTime()) / 1000) : 0;

    return {
      isRunning: this.isRunning(),
      status: this.status,
      publicUrl: this.publicUrl,
      uptime,
      error: this.errorMessage
    };
  }

  /**
   * 检查是否正在运行
   * @returns {boolean}
   */
  isRunning() {
    return this.status === 'running' && this.process && !this.process.killed;
  }

  /**
   * 检查ngrok是否已安装
   * @returns {Promise<boolean>}
   */
  async checkNgrokInstalled() {
    return new Promise((resolve) => {
      const testProcess = spawn('ngrok', ['version'], { stdio: 'ignore' });

      testProcess.on('close', (code) => {
        resolve(code === 0);
      });

      testProcess.on('error', () => {
        resolve(false);
      });
    });
  }

  /**
   * 解析错误消息
   * @param {string} error 原始错误信息
   * @returns {string} 用户友好的错误信息
   */
  parseErrorMessage(error) {
    if (error.includes('bind: address already in use')) {
      return '端口已被占用，请检查是否有其他服务在使用该端口';
    }

    if (error.includes('connection refused')) {
      return '无法连接到ngrok服务，请检查网络连接';
    }

    if (error.includes('authentication failed')) {
      return 'Ngrok认证失败，请检查账户配置';
    }

    if (error.includes('tunnel session failed')) {
      return '隧道会话失败，可能是网络问题或达到了免费账户限制';
    }

    return error.trim() || '未知错误';
  }

  /**
   * 清理资源
   */
  cleanup() {
    this.process = null;
    this.publicUrl = null;
    this.status = 'stopped';
    this.startTime = null;
    this.errorMessage = null;
  }
}

// 单例模式
const ngrokManager = new NgrokManager();

module.exports = ngrokManager;