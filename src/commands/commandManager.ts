import * as vscode from 'vscode';
import * as path from 'path';
import { BrowserEditorProvider } from '../browser/browserEditorProvider';
import { LauncherTreeProvider, WebAppTreeItem } from '../sidebar/launcherTreeProvider';
import { DEFAULT_PRESET_APPS, WebAppConfig } from '../types/webapp';

export class CommandManager {
  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly browserProvider: BrowserEditorProvider,
    private readonly launcherTree: LauncherTreeProvider
  ) {}

  public registerCommands(): vscode.Disposable[] {
    const disposables: vscode.Disposable[] = [];

    // 1. Open URL / Search
    disposables.push(
      vscode.commands.registerCommand(
        'supergravity.openUrl',
        async (targetUrl?: string, titleOrColumn?: string | vscode.ViewColumn, maybeColumn?: vscode.ViewColumn) => {
          let url = targetUrl;
          let title = typeof titleOrColumn === 'string' ? titleOrColumn : undefined;
          let viewColumn = typeof titleOrColumn === 'number' ? titleOrColumn : maybeColumn || vscode.ViewColumn.Active;

          if (!url) {
            url = await vscode.window.showInputBox({
              prompt: 'Enter website URL or search query',
              placeHolder: 'https://github.com or "TypeScript generics guide"',
              validateInput: (text) => (text.trim().length === 0 ? 'Input cannot be empty' : null)
            });
          }

          if (!url) return;

          this.browserProvider.openStandaloneBrowser(url, title, viewColumn);
        }
      )
    );

    // 2. Split Browser to the Right
    disposables.push(
      vscode.commands.registerCommand('supergravity.splitBrowserRight', async (item?: WebAppTreeItem | vscode.Uri) => {
        if (item instanceof vscode.Uri) {
          vscode.commands.executeCommand('vscode.openWith', item, BrowserEditorProvider.viewType, vscode.ViewColumn.Beside);
          return;
        }

        if (item && item.data?.uri) {
          vscode.commands.executeCommand('vscode.openWith', item.data.uri, BrowserEditorProvider.viewType, vscode.ViewColumn.Beside);
          return;
        }

        if (item && item.data?.preset) {
          this.browserProvider.openStandaloneBrowser(item.data.preset.url, item.data.preset.name, vscode.ViewColumn.Beside);
          return;
        }

        // Prompt URL to open in right split
        const url = await vscode.window.showInputBox({
          prompt: 'Enter URL to open side-by-side (Split Right)',
          placeHolder: 'https://notion.so'
        });

        if (url) {
          this.browserProvider.openStandaloneBrowser(url, undefined, vscode.ViewColumn.Beside);
        }
      })
    );

    // 3. Split Browser Below
    disposables.push(
      vscode.commands.registerCommand('supergravity.splitBrowserDown', async () => {
        const url = await vscode.window.showInputBox({
          prompt: 'Enter URL to open below (Split Down)',
          placeHolder: 'https://excalidraw.com'
        });

        if (url) {
          this.browserProvider.openStandaloneBrowser(url, undefined, vscode.ViewColumn.Beside);
          vscode.commands.executeCommand('workbench.action.moveEditorGroupDown');
        }
      })
    );

    // 4. Create New .webapp File
    disposables.push(
      vscode.commands.registerCommand('supergravity.newWebApp', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders || workspaceFolders.length === 0) {
          vscode.window.showWarningMessage('Please open a workspace folder first to create a .webapp file.');
          return;
        }

        const name = await vscode.window.showInputBox({
          prompt: 'Enter Web App Name',
          placeHolder: 'e.g. My Admin Dashboard, Figma Project'
        });
        if (!name) return;

        const url = await vscode.window.showInputBox({
          prompt: 'Enter Web App URL',
          placeHolder: 'https://myapp.internal.dev or https://notion.so/my-page'
        });
        if (!url) return;

        const viewportChoice = await vscode.window.showQuickPick(
          [
            { label: 'Desktop', description: 'Full 100% responsive desktop view', value: 'desktop' },
            { label: 'Tablet', description: 'Simulated 768px tablet layout', value: 'tablet' },
            { label: 'Mobile', description: 'Simulated 390px mobile layout', value: 'mobile' }
          ],
          { placeHolder: 'Select default viewport size' }
        );

        const config: WebAppConfig = {
          name,
          url,
          viewport: (viewportChoice?.value as any) || 'desktop',
          bypassHeaders: true,
          keepAlive: true
        };

        const safeFilename = name.toLowerCase().replace(/[^a-z0-9-_]/g, '-') + '.webapp';
        const targetUri = vscode.Uri.joinPath(workspaceFolders[0].uri, safeFilename);

        const content = Buffer.from(JSON.stringify(config, null, 2), 'utf-8');
        await vscode.workspace.fs.writeFile(targetUri, content);

        vscode.window.showInformationMessage(`Created ${safeFilename}! Opening web app...`);
        this.launcherTree.refresh();

        // Open newly created webapp in editor
        vscode.commands.executeCommand('vscode.openWith', targetUri, BrowserEditorProvider.viewType);
      })
    );

    // 5. Add Preset Web App to Workspace
    disposables.push(
      vscode.commands.registerCommand('supergravity.addPresetApp', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders || workspaceFolders.length === 0) {
          vscode.window.showWarningMessage('Please open a workspace folder first.');
          return;
        }

        const items = DEFAULT_PRESET_APPS.map((p) => ({
          label: p.name,
          description: p.url,
          detail: p.description,
          preset: p
        }));

        const selected = await vscode.window.showQuickPick(items, {
          placeHolder: 'Select a preset web app to add to this workspace'
        });

        if (!selected) return;

        const config: WebAppConfig = {
          name: selected.preset.name,
          url: selected.preset.url,
          bypassHeaders: selected.preset.bypassHeaders !== false,
          keepAlive: true
        };

        const filename = `${selected.preset.id}.webapp`;
        const targetUri = vscode.Uri.joinPath(workspaceFolders[0].uri, filename);
        const content = Buffer.from(JSON.stringify(config, null, 2), 'utf-8');
        await vscode.workspace.fs.writeFile(targetUri, content);

        vscode.window.showInformationMessage(`Added ${filename} to workspace!`);
        this.launcherTree.refresh();
      })
    );

    // 6. Refresh Launcher
    disposables.push(
      vscode.commands.registerCommand('supergravity.refreshLauncher', () => {
        this.launcherTree.refresh();
        vscode.window.showInformationMessage('SuperGravity Launcher refreshed.');
      })
    );

    return disposables;
  }
}
