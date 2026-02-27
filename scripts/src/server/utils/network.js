const os = require('os');

class NetworkUtils {
  static getLocalIPs() {
    const interfaces = os.networkInterfaces();
    const ips = [];

    for (const interfaceName in interfaces) {
      const networkInterface = interfaces[interfaceName];

      for (const connection of networkInterface) {
        // 跳过内部IP和IPv6
        if (!connection.internal && connection.family === 'IPv4') {
          ips.push({
            interface: interfaceName,
            ip: connection.address,
            netmask: connection.netmask
          });
        }
      }
    }

    return ips;
  }

  static getAccessUrls(port = 3000) {
    const urls = [];

    // 本地访问
    urls.push(`http://localhost:${port}`);

    // 局域网访问
    const ips = this.getLocalIPs();
    ips.forEach(({ ip }) => {
      urls.push(`http://${ip}:${port}`);
    });

    return urls;
  }

  static getPrimaryLocalIP() {
    const ips = this.getLocalIPs();

    // 优先返回以192.168.或10.或172.开头的IP
    const privateIP = ips.find(({ ip }) =>
      ip.startsWith('192.168.') ||
      ip.startsWith('10.') ||
      ip.startsWith('172.')
    );

    return privateIP ? privateIP.ip : (ips.length > 0 ? ips[0].ip : 'localhost');
  }

  static getNetworkInfo() {
    const ips = this.getLocalIPs();
    const hostname = os.hostname();
    const platform = os.platform();
    const arch = os.arch();

    return {
      hostname,
      platform,
      arch,
      interfaces: ips
    };
  }

  static isPortAvailable(port) {
    return new Promise((resolve) => {
      const net = require('net');
      const server = net.createServer();

      server.listen(port, () => {
        server.once('close', () => {
          resolve(true);
        });
        server.close();
      });

      server.on('error', () => {
        resolve(false);
      });
    });
  }

  static async findAvailablePort(startPort = 3000, maxPort = 3100) {
    for (let port = startPort; port <= maxPort; port++) {
      if (await this.isPortAvailable(port)) {
        return port;
      }
    }
    throw new Error(`No available port found between ${startPort} and ${maxPort}`);
  }
}

module.exports = NetworkUtils;