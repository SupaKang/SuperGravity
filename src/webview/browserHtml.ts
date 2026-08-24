import { WebAppConfig } from '../types/webapp';

export function getBrowserWebviewContent(config: WebAppConfig, initialUrl: string, proxyBaseUrl?: string): string {
  const safeInitialUrl = initialUrl.replace(/"/g, '&quot;');
  const safeName = (config.name || 'Web Browser').replace(/"/g, '&quot;');
  const userViewport = config.viewport || 'desktop';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeName}</title>
  <style>
    :root {
      --bg-color: var(--vscode-editor-background, #1e1e1e);
      --fg-color: var(--vscode-editor-foreground, #cccccc);
      --toolbar-bg: var(--vscode-sideBar-background, #252526);
      --input-bg: var(--vscode-input-background, #3c3c3c);
      --input-fg: var(--vscode-input-foreground, #cccccc);
      --input-border: var(--vscode-input-border, #3c3c3c);
      --btn-hover: var(--vscode-toolbar-hoverBackground, rgba(90, 93, 94, 0.31));
      --btn-active: var(--vscode-toolbar-activeBackground, rgba(90, 93, 94, 0.45));
      --accent-color: var(--vscode-focusBorder, #007acc);
      --badge-bg: var(--vscode-badge-background, #4d4d4d);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg-color);
      color: var(--fg-color);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      height: 100vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Top Browser Navigation Toolbar */
    .browser-toolbar {
      height: 42px;
      min-height: 42px;
      background-color: var(--toolbar-bg);
      border-bottom: 1px solid var(--vscode-editorGroupHeader-tabsBorder, #2b2b2b);
      display: flex;
      align-items: center;
      padding: 0 8px;
      gap: 6px;
      user-select: none;
      z-index: 100;
    }

    .tool-btn {
      background: transparent;
      border: none;
      color: var(--fg-color);
      width: 28px;
      height: 28px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.15s;
    }

    .tool-btn:hover {
      background-color: var(--btn-hover);
    }

    .tool-btn:active {
      background-color: var(--btn-active);
    }

    .tool-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    .tool-btn svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }

    /* Omnibox (Address Bar) */
    .omnibox-container {
      flex: 1;
      display: flex;
      align-items: center;
      background-color: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: 16px;
      height: 28px;
      padding: 0 10px;
      gap: 6px;
      position: relative;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .omnibox-container:focus-within {
      border-color: var(--accent-color);
      box-shadow: 0 0 0 1px var(--accent-color);
    }

    .lock-icon {
      font-size: 11px;
      opacity: 0.7;
      display: flex;
      align-items: center;
    }

    .lock-icon.secure {
      color: #4ec9b0;
    }

    .lock-icon.insecure {
      color: #cca700;
    }

    .omnibox-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--input-fg);
      font-size: 12.5px;
      font-family: inherit;
    }

    /* Progress bar */
    .progress-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 2px;
      background: var(--accent-color);
      width: 0%;
      transition: width 0.2s ease-out, opacity 0.3s;
      opacity: 0;
    }

    .progress-bar.loading {
      opacity: 1;
      width: 80%;
    }

    .progress-bar.complete {
      width: 100%;
      opacity: 0;
    }

    /* Viewport & Controls Group */
    .controls-group {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .viewport-select {
      background: var(--input-bg);
      color: var(--input-fg);
      border: 1px solid var(--input-border);
      border-radius: 4px;
      font-size: 11.5px;
      padding: 2px 6px;
      outline: none;
      cursor: pointer;
      height: 26px;
    }

    /* Main Viewport Workspace */
    .viewport-wrapper {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      background-color: #121212;
      overflow: hidden;
      position: relative;
    }

    .browser-frame-container {
      width: 100%;
      height: 100%;
      background: #ffffff;
      transition: width 0.25s ease, height 0.25s ease, box-shadow 0.25s;
      position: relative;
      overflow: hidden;
    }

    /* Tablet & Mobile simulation styles */
    .browser-frame-container.viewport-tablet {
      width: 768px;
      height: 94%;
      border-radius: 12px;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.6);
      border: 6px solid #2d2d2d;
    }

    .browser-frame-container.viewport-mobile {
      width: 390px;
      height: 94%;
      border-radius: 20px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);
      border: 8px solid #2d2d2d;
    }

    iframe#browser-frame {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
      background-color: #ffffff;
    }

    /* Toast overlay */
    .toast {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(30, 30, 30, 0.92);
      color: #ffffff;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(8px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
      z-index: 200;
    }
    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(-4px);
    }
  </style>
</head>
<body>
  <!-- Navigation Bar -->
  <div class="browser-toolbar">
    <button class="tool-btn" id="btn-back" title="Back (Alt+Left)">
      <svg viewBox="0 0 16 16"><path d="M11 2L5 8l6 6V2z"/></svg>
    </button>
    <button class="tool-btn" id="btn-forward" title="Forward (Alt+Right)">
      <svg viewBox="0 0 16 16"><path d="M5 2l6 6-6 6V2z"/></svg>
    </button>
    <button class="tool-btn" id="btn-reload" title="Reload (F5 / Ctrl+R)">
      <svg viewBox="0 0 16 16"><path d="M13.65 2.35A7.958 7.958 0 0 0 8 0a8 8 0 1 0 8 8h-2a6 6 0 1 1-1.76-4.24l-2.24 2.24H16V0l-2.35 2.35z"/></svg>
    </button>
    <button class="tool-btn" id="btn-home" title="Home">
      <svg viewBox="0 0 16 16"><path d="M8 1L1 7h2v7h4v-4h2v4h4V7h2L8 1z"/></svg>
    </button>

    <!-- Omnibox -->
    <div class="omnibox-container">
      <span class="lock-icon secure" id="ssl-lock">🔒</span>
      <input type="text" class="omnibox-input" id="url-input" value="${safeInitialUrl}" spellcheck="false" placeholder="Enter URL or search Google..." />
      <button class="tool-btn" id="btn-go" title="Navigate" style="width: 20px; height: 20px;">
        <svg viewBox="0 0 16 16"><path d="M1 8h11.5L8.5 4l1-1 6 5-6 5-1-1 4-4H1v-1z"/></svg>
      </button>
      <div class="progress-bar" id="progress-bar"></div>
    </div>

    <!-- Viewport & Extra Controls -->
    <div class="controls-group">
      <select class="viewport-select" id="viewport-select" title="Viewport Mode">
        <option value="desktop" ${userViewport === 'desktop' ? 'selected' : ''}>💻 Desktop</option>
        <option value="tablet" ${userViewport === 'tablet' ? 'selected' : ''}>📱 Tablet (768px)</option>
        <option value="mobile" ${userViewport === 'mobile' ? 'selected' : ''}>📱 Mobile (390px)</option>
      </select>

      <button class="tool-btn" id="btn-split-right" title="Split Screen to Right">
        <svg viewBox="0 0 16 16"><path d="M1 2h6v12H1V2zm8 0h6v12H9V2z" fill-opacity="0.5"/><path d="M9 2h6v12H9V2z"/></svg>
      </button>
      <button class="tool-btn" id="btn-open-external" title="Open in System Default Browser">
        <svg viewBox="0 0 16 16"><path d="M14 9v5H2V2h5v1H3v10h10V9h1zm1-8v6h-1V3.7l-7.1 7.2-.7-.7L13.3 3H10V2h6z"/></svg>
      </button>
    </div>
  </div>

  <!-- Browser Workspace -->
  <div class="viewport-wrapper">
    <div class="browser-frame-container" id="frame-container">
      <iframe
        id="browser-frame"
        src=""
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads allow-pointer-lock"
        allow="camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen"
      ></iframe>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    const vscode = acquireVsCodeApi();
    const originalHomeUrl = "${safeInitialUrl}";
    const proxyBase = "${proxyBaseUrl || ''}";
    const bypassHeaders = ${config.bypassHeaders !== false};

    const iframe = document.getElementById('browser-frame');
    const urlInput = document.getElementById('url-input');
    const btnBack = document.getElementById('btn-back');
    const btnForward = document.getElementById('btn-forward');
    const btnReload = document.getElementById('btn-reload');
    const btnHome = document.getElementById('btn-home');
    const btnGo = document.getElementById('btn-go');
    const btnSplitRight = document.getElementById('btn-split-right');
    const btnOpenExternal = document.getElementById('btn-open-external');
    const viewportSelect = document.getElementById('viewport-select');
    const frameContainer = document.getElementById('frame-container');
    const progressBar = document.getElementById('progress-bar');
    const sslLock = document.getElementById('ssl-lock');
    const toast = document.getElementById('toast');

    let historyStack = [];
    let historyIndex = -1;
    let currentRawUrl = originalHomeUrl;

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2200);
    }

    function formatTargetUrl(input) {
      let target = input.trim();
      if (!target) return 'about:blank';
      
      // Check if it is a search query or a valid URL
      const hasProtocol = /^https?:\\/\\//i.test(target);
      const isLocalhost = /^localhost(:\\d+)?/i.test(target) || /^127\\.0\\.0\\.1(:\\d+)?/.test(target);
      const hasDomain = /^[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}(\\/.*)?$/i.test(target);

      if (hasProtocol) {
        return target;
      } else if (isLocalhost) {
        return 'http://' + target;
      } else if (hasDomain) {
        return 'https://' + target;
      } else {
        // Fallback to Google search
        return 'https://www.google.com/search?q=' + encodeURIComponent(target);
      }
    }

    function resolveProxyUrl(rawUrl) {
      if (!proxyBase || !bypassHeaders) {
        return rawUrl;
      }
      // If already proxy URL or localhost, load directly
      if (rawUrl.startsWith('http://127.0.0.1') || rawUrl.startsWith('http://localhost')) {
        return rawUrl;
      }
      return proxyBase + encodeURIComponent(rawUrl);
    }

    function navigateTo(rawUrl, addToHistory = true) {
      const targetUrl = formatTargetUrl(rawUrl);
      currentRawUrl = targetUrl;
      urlInput.value = targetUrl;

      // Update SSL lock
      if (targetUrl.startsWith('https://')) {
        sslLock.className = 'lock-icon secure';
        sslLock.textContent = '🔒';
      } else {
        sslLock.className = 'lock-icon insecure';
        sslLock.textContent = '⚠️';
      }

      // Progress animation
      progressBar.className = 'progress-bar loading';

      const finalSrc = resolveProxyUrl(targetUrl);
      iframe.src = finalSrc;

      if (addToHistory) {
        if (historyIndex < historyStack.length - 1) {
          historyStack = historyStack.slice(0, historyIndex + 1);
        }
        historyStack.push(targetUrl);
        historyIndex = historyStack.length - 1;
      }

      updateNavButtons();
      vscode.postMessage({ command: 'urlChanged', url: targetUrl });
    }

    function updateNavButtons() {
      btnBack.disabled = historyIndex <= 0;
      btnForward.disabled = historyIndex >= historyStack.length - 1;
    }

    iframe.addEventListener('load', () => {
      progressBar.className = 'progress-bar complete';
      setTimeout(() => {
        progressBar.className = 'progress-bar';
      }, 400);
    });

    // Navigation events
    btnGo.addEventListener('click', () => navigateTo(urlInput.value));
    urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        navigateTo(urlInput.value);
        urlInput.blur();
      }
    });

    btnReload.addEventListener('click', () => {
      progressBar.className = 'progress-bar loading';
      iframe.src = iframe.src;
      showToast('Reloading page...');
    });

    btnHome.addEventListener('click', () => {
      navigateTo(originalHomeUrl);
    });

    btnBack.addEventListener('click', () => {
      if (historyIndex > 0) {
        historyIndex--;
        navigateTo(historyStack[historyIndex], false);
      }
    });

    btnForward.addEventListener('click', () => {
      if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        navigateTo(historyStack[historyIndex], false);
      }
    });

    btnSplitRight.addEventListener('click', () => {
      vscode.postMessage({ command: 'splitRight', url: currentRawUrl });
    });

    btnOpenExternal.addEventListener('click', () => {
      vscode.postMessage({ command: 'openExternal', url: currentRawUrl });
      showToast('Opening in system browser...');
    });

    // Viewport selection
    viewportSelect.addEventListener('change', (e) => {
      const mode = e.target.value;
      frameContainer.className = 'browser-frame-container';
      if (mode === 'tablet') {
        frameContainer.classList.add('viewport-tablet');
      } else if (mode === 'mobile') {
        frameContainer.classList.add('viewport-mobile');
      }
      showToast('Switched to ' + mode + ' view');
    });

    // Handle messages from Extension Host
    window.addEventListener('message', (event) => {
      const message = event.data;
      if (message.command === 'navigate') {
        navigateTo(message.url);
      } else if (message.command === 'reload') {
        iframe.src = iframe.src;
      }
    });

    // Initial load
    navigateTo(safeInitialUrl);
  </script>
</body>
</html>`;
}
