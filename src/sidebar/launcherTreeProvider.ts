import * as vscode from 'vscode';
import * as path from 'path';
import { DEFAULT_PRESET_APPS, PresetWebApp, WebAppConfig } from '../types/webapp';

export type TreeItemType = 'category' | 'workspaceApp' | 'presetApp' | 'action';

export class WebAppTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly itemType: TreeItemType,
    public readonly data?: {
      url?: string;
      uri?: vscode.Uri;
      preset?: PresetWebApp;
      categoryName?: string;
    }
  ) {
    super(label, collapsibleState);
    this.contextValue = itemType;

    if (itemType === 'workspaceApp' && data?.uri) {
      this.resourceUri = data.uri;
      this.iconPath = new vscode.ThemeIcon('browser');
      this.tooltip = `Open ${data.uri.fsPath}`;
      this.command = {
        command: 'vscode.openWith',
        title: 'Open Web App',
        arguments: [data.uri, 'supergravity.browser']
      };
    } else if (itemType === 'presetApp' && data?.preset) {
      this.iconPath = new vscode.ThemeIcon(data.preset.icon || 'globe');
      this.tooltip = `${data.preset.name} - ${data.preset.url}\n${data.preset.description}`;
      this.description = data.preset.url.replace(/^https?:\/\//, '');
      this.command = {
        command: 'supergravity.openUrl',
        title: 'Open Preset Web App',
        arguments: [data.preset.url, data.preset.name]
      };
    } else if (itemType === 'category') {
      this.iconPath = new vscode.ThemeIcon('folder');
    }
  }
}

export class LauncherTreeProvider implements vscode.TreeDataProvider<WebAppTreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<WebAppTreeItem | undefined | null | void> =
    new vscode.EventEmitter<WebAppTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<WebAppTreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event;

  private fileWatcher: vscode.FileSystemWatcher | undefined;

  constructor() {
    this.setupWatcher();
  }

  private setupWatcher() {
    this.fileWatcher = vscode.workspace.createFileSystemWatcher('**/*.{webapp,url,web}');
    this.fileWatcher.onDidCreate(() => this.refresh());
    this.fileWatcher.onDidChange(() => this.refresh());
    this.fileWatcher.onDidDelete(() => this.refresh());
  }

  public refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  public dispose() {
    this.fileWatcher?.dispose();
  }

  public getTreeItem(element: WebAppTreeItem): vscode.TreeItem {
    return element;
  }

  public async getChildren(element?: WebAppTreeItem): Promise<WebAppTreeItem[]> {
    if (!element) {
      // Root level categories
      return [
        new WebAppTreeItem(
          'Workspace Web Apps (.webapp)',
          vscode.TreeItemCollapsibleState.Expanded,
          'category',
          { categoryName: 'workspace' }
        ),
        new WebAppTreeItem(
          'AI & Development',
          vscode.TreeItemCollapsibleState.Expanded,
          'category',
          { categoryName: 'AI & Dev' }
        ),
        new WebAppTreeItem(
          'Productivity & Design',
          vscode.TreeItemCollapsibleState.Expanded,
          'category',
          { categoryName: 'Productivity' }
        ),
        new WebAppTreeItem(
          'Documentation & Tools',
          vscode.TreeItemCollapsibleState.Collapsed,
          'category',
          { categoryName: 'Docs & Tools' }
        )
      ];
    }

    if (element.itemType === 'category') {
      const cat = element.data?.categoryName;

      if (cat === 'workspace') {
        const files = await vscode.workspace.findFiles('**/*.{webapp,url,web}', '**/node_modules/**');
        if (files.length === 0) {
          const emptyItem = new WebAppTreeItem(
            'No .webapp files (Click + to create)',
            vscode.TreeItemCollapsibleState.None,
            'action'
          );
          emptyItem.iconPath = new vscode.ThemeIcon('info');
          emptyItem.command = {
            command: 'supergravity.newWebApp',
            title: 'Create New .webapp'
          };
          return [emptyItem];
        }

        return files.map((file) => {
          const name = path.basename(file.fsPath).replace(/\.(webapp|url|web)$/i, '');
          return new WebAppTreeItem(
            name,
            vscode.TreeItemCollapsibleState.None,
            'workspaceApp',
            { uri: file }
          );
        });
      }

      if (cat === 'AI & Dev') {
        const presets = DEFAULT_PRESET_APPS.filter((p) => p.category === 'AI & Dev');
        return presets.map((p) => new WebAppTreeItem(p.name, vscode.TreeItemCollapsibleState.None, 'presetApp', { preset: p }));
      }

      if (cat === 'Productivity') {
        const presets = DEFAULT_PRESET_APPS.filter((p) => p.category === 'Productivity');
        return presets.map((p) => new WebAppTreeItem(p.name, vscode.TreeItemCollapsibleState.None, 'presetApp', { preset: p }));
      }

      if (cat === 'Docs & Tools') {
        const presets = DEFAULT_PRESET_APPS.filter((p) => p.category === 'Documentation' || p.category === 'Tools & Media');
        return presets.map((p) => new WebAppTreeItem(p.name, vscode.TreeItemCollapsibleState.None, 'presetApp', { preset: p }));
      }
    }

    return [];
  }
}
