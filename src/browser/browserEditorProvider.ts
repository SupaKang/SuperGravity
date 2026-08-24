import * as vscode from 'vscode';
import { WebAppConfig } from '../types/webapp';
import { getBrowserWebviewContent } from '../webview/browserHtml';
import { LocalProxyServer } from '../proxy/proxyServer';

export class BrowserEditorProvider implements vscode.CustomReadonlyEditorProvider {
  public static readonly viewType = 'supergravity.browser';

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly proxyServer: LocalProxyServer
  ) {}

  public static register(context: vscode.ExtensionContext, proxyServer: LocalProxyServer): vscode.Disposable {
    const provider = new BrowserEditorProvider(context, proxyServer);
    const providerRegistration = vscode.window.registerCustomEditorProvider(
      BrowserEditorProvider.viewType,
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true, // Keep tab alive on split / tab switch!
          enableFindWidget: true
        },
        supportsMultipleEditorsPerDocument: true
      }
    );
    return providerRegistration;
  }

  public async openCustomDocument(
    uri: vscode.Uri,
    openContext: vscode.CustomDocumentOpenContext,
    token: vscode.CancellationToken
  ): Promise<vscode.CustomDocument> {
    return {
      uri,
      dispose: () => {}
    };
  }

  public async resolveCustomEditor(
    document: vscode.CustomDocument,
    webviewPanel: vscode.WebviewPanel,
    token: vscode.CancellationToken
  ): Promise<void> {
    let config: WebAppConfig;

    try {
      const fileBytes = await vscode.workspace.fs.readFile(document.uri);
      const fileContent = Buffer.from(fileBytes).toString('utf-8');

      if (document.uri.path.endsWith('.url')) {
        // Handle Windows .url INI format: [InternetShortcut]\nURL=https://...
        const urlMatch = fileContent.match(/URL=(.+)/i);
        const targetUrl = urlMatch ? urlMatch[1].trim() : 'https://google.com';
        config = {
          name: document.uri.path.split('/').pop()?.replace('.url', '') || 'Web App',
          url: targetUrl
        };
      } else {
        // Parse JSON for .webapp / .web
        const parsed = JSON.parse(fileContent);
        config = {
          name: parsed.name || 'Web App',
          url: parsed.url || 'https://google.com',
          viewport: parsed.viewport || 'desktop',
          bypassHeaders: parsed.bypassHeaders !== false,
          icon: parsed.icon
        };
      }
    } catch (e: any) {
      vscode.window.showErrorMessage(`Failed to read web app config: ${e.message}`);
      config = {
        name: 'Web Browser',
        url: 'https://google.com'
      };
    }

    this.setupWebview(webviewPanel, config);
  }

  public setupWebview(webviewPanel: vscode.WebviewPanel, config: WebAppConfig) {
    const webview = webviewPanel.webview;
    webview.options = {
      enableScripts: true,
      enableForms: true,
      enableCommandUris: true,
      localResourceRoots: [this.context.extensionUri]
    };

    const proxyPort = this.proxyServer.getPort();
    const proxyBase = proxyPort > 0 ? `http://127.0.0.1:${proxyPort}/proxy?url=` : undefined;

    webview.html = getBrowserWebviewContent(config, config.url, proxyBase);

    // Setup message listener
    webview.onDidReceiveMessage((message) => {
      switch (message.command) {
        case 'splitRight':
          vscode.commands.executeCommand('supergravity.openUrl', message.url, vscode.ViewColumn.Beside);
          break;
        case 'openExternal':
          vscode.env.openExternal(vscode.Uri.parse(message.url));
          break;
        case 'urlChanged':
          // Optionally update document title or state
          break;
      }
    });
  }

  /**
   * Helper to open any arbitrary URL in a new or split webview panel
   */
  public openStandaloneBrowser(url: string, title?: string, viewColumn?: vscode.ViewColumn): vscode.WebviewPanel {
    const panel = vscode.window.createWebviewPanel(
      BrowserEditorProvider.viewType,
      title || (url.startsWith('http') ? new URL(url).hostname : 'SuperGravity Browser'),
      viewColumn || vscode.ViewColumn.Active,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        enableFindWidget: true,
        localResourceRoots: [this.context.extensionUri]
      }
    );

    const config: WebAppConfig = {
      name: title || 'Browser',
      url: url,
      bypassHeaders: true,
      viewport: 'desktop'
    };

    this.setupWebview(panel, config);
    return panel;
  }
}
