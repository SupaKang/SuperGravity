export interface WebAppConfig {
  name: string;
  url: string;
  icon?: string;
  category?: string;
  description?: string;
  zoom?: number;
  userAgent?: string;
  injectCss?: string;
  bypassHeaders?: boolean;
  keepAlive?: boolean;
  viewport?: 'desktop' | 'tablet' | 'mobile';
}

export interface PresetWebApp {
  id: string;
  name: string;
  url: string;
  icon: string;
  category: 'AI & Dev' | 'Productivity' | 'Documentation' | 'Tools & Media';
  description: string;
  bypassHeaders?: boolean;
}

export const DEFAULT_PRESET_APPS: PresetWebApp[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com',
    icon: 'sparkle',
    category: 'AI & Dev',
    description: 'OpenAI ChatGPT Web Interface',
    bypassHeaders: true
  },
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com',
    icon: 'mark-github',
    category: 'AI & Dev',
    description: 'GitHub Repositories and Pull Requests',
    bypassHeaders: true
  },
  {
    id: 'devdocs',
    name: 'DevDocs API Documentation',
    url: 'https://devdocs.io',
    icon: 'book',
    category: 'Documentation',
    description: 'Fast, offline capable documentation for 100+ APIs',
    bypassHeaders: false
  },
  {
    id: 'notion',
    name: 'Notion',
    url: 'https://www.notion.so',
    icon: 'notebook',
    category: 'Productivity',
    description: 'Notion Workspace & Docs',
    bypassHeaders: true
  },
  {
    id: 'figma',
    name: 'Figma',
    url: 'https://www.figma.com',
    icon: 'layout',
    category: 'Productivity',
    description: 'Figma Design & FigJam',
    bypassHeaders: true
  },
  {
    id: 'excalidraw',
    name: 'Excalidraw',
    url: 'https://excalidraw.com',
    icon: 'edit',
    category: 'Tools & Media',
    description: 'Virtual whiteboard for sketching hand-drawn like diagrams',
    bypassHeaders: false
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com',
    icon: 'play',
    category: 'Tools & Media',
    description: 'YouTube Music & Coding Videos',
    bypassHeaders: true
  },
  {
    id: 'google',
    name: 'Google Search',
    url: 'https://www.google.com',
    icon: 'search',
    category: 'AI & Dev',
    description: 'Google Web Search Engine',
    bypassHeaders: true
  }
];
