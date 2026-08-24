import * as http from 'http';
import httpProxy from 'http-proxy';

export class LocalProxyServer {
  private server: http.Server | null = null;
  private proxy: httpProxy | null = null;
  private port: number = 0;
  private isRunning: boolean = false;

  public async start(): Promise<number> {
    if (this.isRunning && this.port > 0) {
      return this.port;
    }

    this.proxy = httpProxy.createProxyServer({
      changeOrigin: true,
      autoRewrite: true,
      cookieDomainRewrite: 'localhost',
      secure: false, // self-signed certs support
      followRedirects: true
    });

    // Handle proxy errors gracefully
    this.proxy.on('error', (err, req, res) => {
      console.error('[SuperGravity Proxy Error]:', err.message);
      if (res && 'writeHead' in res && !res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <div style="font-family: sans-serif; padding: 24px; color: #ff5555; background: #1e1e1e; border-radius: 8px;">
            <h3>SuperGravity Proxy Gateway Error</h3>
            <p>Failed to proxy request: <code>${err.message}</code></p>
          </div>
        `);
      }
    });

    // Remove security headers that prevent iframe embedding
    this.proxy.on('proxyRes', (proxyRes, req, res) => {
      delete proxyRes.headers['x-frame-options'];
      delete proxyRes.headers['frame-options'];
      delete proxyRes.headers['content-security-policy'];
      delete proxyRes.headers['content-security-policy-report-only'];

      // Allow all CORS origins in local webview
      proxyRes.headers['access-control-allow-origin'] = '*';
      proxyRes.headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
      proxyRes.headers['access-control-allow-headers'] = '*';
    });

    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        let reqUrl: URL;
        try {
          reqUrl = new URL(req.url || '/', `http://127.0.0.1:${this.port || 80}`);
        } catch {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end('Malformed Request URL');
          return;
        }

        // Proxy endpoint: /proxy?url=https://example.com
        if (reqUrl.pathname === '/proxy') {
          const targetUrl = reqUrl.searchParams.get('url');
          if (!targetUrl) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Missing "url" query parameter');
            return;
          }

          try {
            const parsedTarget = new URL(targetUrl);
            req.url = parsedTarget.pathname + (parsedTarget.search || '');
            
            // Set host header
            req.headers['host'] = parsedTarget.host;

            this.proxy?.web(req, res, {
              target: parsedTarget.origin
            });
          } catch (e: any) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end(`Invalid target URL: ${e.message}`);
          }
          return;
        }

        // Health check endpoint
        if (reqUrl.pathname === '/health') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', port: this.port }));
          return;
        }

        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('SuperGravity Proxy: Route Not Found');
      });

      // Bind to 127.0.0.1 on ephemeral port (0 = OS assigns free port)
      this.server.listen(0, '127.0.0.1', () => {
        const address = this.server?.address();
        if (address && typeof address !== 'string') {
          this.port = address.port;
          this.isRunning = true;
          console.log(`[SuperGravity] Local Reverse Proxy started on http://127.0.0.1:${this.port}`);
          resolve(this.port);
        } else {
          reject(new Error('Failed to obtain server address'));
        }
      });

      this.server.on('error', (err) => {
        console.error('[SuperGravity Proxy Server Error]:', err);
        reject(err);
      });
    });
  }

  public getProxyUrl(originalUrl: string): string {
    if (!this.isRunning || this.port === 0) {
      return originalUrl;
    }
    return `http://127.0.0.1:${this.port}/proxy?url=${encodeURIComponent(originalUrl)}`;
  }

  public getPort(): number {
    return this.port;
  }

  public stop(): void {
    if (this.server) {
      this.server.close();
      this.server = null;
    }
    if (this.proxy) {
      this.proxy.close();
      this.proxy = null;
    }
    this.isRunning = false;
    this.port = 0;
    console.log('[SuperGravity] Local Reverse Proxy stopped');
  }
}
