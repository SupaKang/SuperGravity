import * as vscode from 'vscode';
import { LocalProxyServer } from './proxy/proxyServer';
import { BrowserEditorProvider } from './browser/browserEditorProvider';
import { LauncherTreeProvider } from './sidebar/launcherTreeProvider';
import { CommandManager } from './commands/commandManager';

let proxyServer: LocalProxyServer | null = null;

export async function activate(context: vscode.ExtensionContext) {
  console.log('[SuperGravity] Initializing Web Browser & Web App Launcher...');

  // 1. Start Local Reverse Proxy Server (Header & CSP Bypass Engine)
  proxyServer = new LocalProxyServer();
  try {
    const port = await proxyServer.start();
    console.log(`[SuperGravity] Reverse Proxy active on port ${port}`);
  } catch (err: any) {
    console.error('[SuperGravity] Failed to start local proxy:', err.message);
    vscode.window.showWarningMessage(
      `SuperGravity: Local bypass proxy failed to start (${err.message}). Some protected websites may not render.`
    );
  }

  // 2. Register Custom Editor Provider for .webapp, .url, .web
  const customEditorDisposable = BrowserEditorProvider.register(context, proxyServer);
  context.subscriptions.push(customEditorDisposable);

  // 3. Register Sidebar Launcher Tree View
  const launcherTree = new LauncherTreeProvider();
  const treeViewDisposable = vscode.window.registerTreeDataProvider('supergravity.launcher', launcherTree);
  context.subscriptions.push(treeViewDisposable);
  context.subscriptions.push(new vscode.Disposable(() => launcherTree.dispose()));

  // 4. Register Commands
  const browserProvider = new BrowserEditorProvider(context, proxyServer);
  const commandManager = new CommandManager(context, browserProvider, launcherTree);
  const commandDisposables = commandManager.registerCommands();
  context.subscriptions.push(...commandDisposables);

  console.log('[SuperGravity] Extension activated successfully!');
}

export function deactivate() {
  if (proxyServer) {
    proxyServer.stop();
    proxyServer = null;
  }
}
