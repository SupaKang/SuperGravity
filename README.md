# 🚀 SuperGravity: VS Code Native Web Browser & Web App Launcher

VS Code 환경의 에디터 경험(Markdown, 코드 편집, 단축키, 테마)을 온전히 유지하면서, **크롬 표준 웹 브라우저 및 웹 앱 런처**를 100% 통합한 초경량 확장 플랫폼입니다.

---

## ✨ 주요 기능 및 특징

### 1. 🔀 무제한 화면 분할 (Native Split Screen Synergy)
- VS Code의 네이티브 에디터 그리드 시스템을 그대로 사용하여 **좌/우 2분할, 3분할, 상/하 분할, 2x2 4분할** 등 자유로운 레이아웃을 구성할 수 있습니다.
- **왼쪽에는 `README.md`나 소스 코드를 열어두고, 오른쪽에는 `Notion`, `ChatGPT`, `DevDocs`, `Excalidraw` 웹앱을 나란히 띄워** 실시간 작업이 가능합니다.

### 2. 🛡️ X-Frame-Options & CSP 보안 제약 완벽 우회 (Local Header Proxy)
- 외부 상용 사이트(Google, Notion, ChatGPT, GitHub 등)의 iframe 임베딩 방지 보안 헤더(`X-Frame-Options: DENY`, `Content-Security-Policy`)를 내장된 로컬 리버스 프록시가 실시간으로 우회 처리합니다.

### 3. 🌐 직관적인 Omnibox (브라우저 주소창 & 컨트롤 바)
- **주소창(Omnibox)**: URL 입력 또는 Google 검색어 자동 감지
- **뒤로가기 / 앞으로가기 / 새로고침 / 홈**
- **반응형 뷰포트 전환**: 💻 데스크톱 (100%), 📱 태블릿 (768px), 📱 모바일 (390px)
- **외부 브라우저 열기**: 클릭 한 번으로 시스템 기본 브라우저에서 실행

### 4. 📂 `.webapp` 선언적 웹앱 바로가기 파일 지원
- 워크스페이스에 JSON 형식의 `.webapp` 파일을 생성하면, 에디터 탭으로 열려 바로 웹앱이 구동됩니다.
- 예: `devdocs.webapp`, `notion.webapp`, `excalidraw.webapp`

### 5. 📑 사이드바 웹앱 런처 (Activity Bar TreeView)
- 왼쪽 액티비티 바의 **SuperGravity 아이콘**을 클릭하면 워크스페이스 내 웹앱과 사전 내장된 생산성 도구들(AI, 개발 문서, 디자인 툴 등)을 원클릭으로 실행할 수 있습니다.

---

## 🛠️ 실행 및 사용 방법

### 1. 디버깅 모드로 즉시 실행하기
1. VS Code에서 `F5` 키를 누르면 **[Extension Development Host]** 창이 새 창으로 실행됩니다.
2. 새 창에서 `.webapp` 파일을 클릭하거나, 왼쪽 사이드바의 **SuperGravity** 아이콘을 클릭하여 웹앱을 실행하세요.

### 2. 커맨드 팔레트 (`Ctrl + Shift + P`)
- `SuperGravity: Open Browser / URL`: 임의의 웹사이트 주소나 검색어를 입력하여 브라우저 탭 열기
- `SuperGravity: Open Browser to the Side (Split Right)`: 현재 편집 중인 창의 오른쪽에 분할하여 브라우저 열기
- `SuperGravity: Create New .webapp File`: 새 웹앱 바로가기 대화형 생성
- `SuperGravity: Add Preset Web App`: DevDocs, ChatGPT, Notion 등 프리셋 웹앱을 현재 워크스페이스에 추가

---

## 📦 패키징 (.vsix 파일 생성)
배포용 단일 확장 파일(`.vsix`)을 생성하려면 다음 명령어를 실행합니다:
```bash
npm run build
npx @vscode/vsce package --no-dependencies
```
생성된 `.vsix` 파일을 VS Code의 **Extensions → Install from VSIX...** 로 설치하면 모든 VS Code 및 Cursor 환경에서 즉시 사용할 수 있습니다.
