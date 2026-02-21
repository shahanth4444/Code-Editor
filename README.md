# CodeFlow Editor

> **Author:** Shahanth | **GitHub:** [shahanth4444](https://github.com/shahanth4444) | **Project:** High-Performance Code Editor

CodeFlow Editor is a sophisticated browser-based code editor built with vanilla JavaScript, demonstrating advanced keyboard event handling, state management, and performance optimization techniques. It features VS Code-style keyboard shortcuts, undo/redo history, real-time event debugging, and IME support for international input methods.

### Key Highlights

- 🎹 **Advanced Keyboard Handling**: Full support for keydown, keyup, input, and composition events
- ↩️ **Undo/Redo History**: Complete state management with unlimited history
- ⌨️ **Chorded Shortcuts**: Support for multi-key shortcuts like `Ctrl+K, Ctrl+C`
- 🌍 **Cross-Platform**: Works with both Ctrl (Windows/Linux) and Cmd (Mac)
- 📊 **Event Dashboard**: Real-time visualization of all keyboard events
- ⚡ **Debounced Operations**: Performance-optimized syntax highlighting
- 🎨 **Modern UI**: Dark theme with glassmorphism and micro-animations

---

## ✨ Features

### Core Editor Features

| Feature | Description |
|---------|-------------|
| **Text Editing** | Full contenteditable-based text input with paste support |
| **Auto-Indentation** | Enter key maintains indentation level |
| **Tab Indentation** | Tab/Shift+Tab for indent/outdent (2 spaces) |
| **Comment Toggle** | Ctrl+/ to toggle line comments |
| **Undo/Redo** | Full history stack with Ctrl+Z and Ctrl+Shift+Z |
| **Save Action** | Ctrl+S triggers save with visual feedback |
| **Chord Commands** | Ctrl+K, Ctrl+C for chorded shortcuts |

### Event Dashboard

- Real-time logging of all keyboard events
- Event type visualization (keydown, keyup, input, composition)
- Modifier key display (Ctrl, Shift, Alt, Meta)
- Event counters with live updates
- Clearable event history

### UI Features

- Line numbers with active line highlighting
- Cursor position display (Line/Column)
- Status indicator with save feedback
- Toast notifications for actions
- Responsive layout for different screen sizes

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or Docker
- npm or yarn

### Local Development

```bash
# Clone the repository
git clone https://github.com/shahanth4444/Code-Editor.git
cd Code-Editor

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🐳 Docker Setup

### Using Docker Compose (Recommended)

```bash
# Build and start the container
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

### Using Docker Directly

```bash
# Build the image
docker build -t codeflow-editor .

# Run the container
docker run -p 3000:3000 codeflow-editor
```

### Health Check

The container includes a health check that verifies the application is running:

```bash
# Check container health
docker ps
# Look for "healthy" status
```

---

## ⌨️ Keyboard Shortcuts

### General Shortcuts

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Ctrl+S` / `Cmd+S` | Save | Triggers save action, prevents browser dialog |
| `Ctrl+Z` / `Cmd+Z` | Undo | Reverts to previous state |
| `Ctrl+Shift+Z` / `Cmd+Shift+Z` | Redo | Restores undone changes |
| `Ctrl+/` / `Cmd+/` | Toggle Comment | Adds/removes `// ` prefix |

### Editor Shortcuts

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Tab` | Indent | Adds 2 spaces at line start |
| `Shift+Tab` | Outdent | Removes up to 2 spaces from line start |
| `Enter` | New Line | Creates new line with same indentation |

### Chord Shortcuts

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Ctrl+K, Ctrl+C` | Chord Success | Two-key sequence (within 2 seconds) |

---

## 🏗️ System Architecture

### 📁 Project Structure

```
Code-Editor-main/
├── src/
│   ├── index.html              # Main HTML — all data-test-id targets
│   ├── styles/
│   │   └── main.css            # Dark theme, glassmorphism, animations
│   └── js/
│       ├── main.js             # App entry — wires all modules together
│       ├── editorState.js      # Undo/redo dual-stack state machine
│       ├── keyboardHandler.js  # keydown router + chord FSM
│       ├── eventLogger.js      # Real-time dashboard event logger
│       ├── toast.js            # Toast notification system
│       └── utils.js            # debounce / throttle helpers
├── docker-compose.yml          # Service orchestration + healthcheck
├── Dockerfile                  # Node 20-alpine build
├── vite.config.js              # Vite bundler config
├── package.json                # Dependencies + scripts
├── .env.example                # Environment variable documentation
└── README.md                   # This file
```

---

## 📊 Architecture Diagrams

### 🏗️ 1. High-Level System Architecture

```mermaid
graph TD
    subgraph Browser["🌐 Browser — localhost:3000"]
        direction TB
        subgraph UI["🖥️ UI Layer (index.html)"]
            EC["📝 Editor Container\ndata-test-id=editor-container"]
            EI["✏️ Editor Input\ncontenteditable div\ndata-test-id=editor-input"]
            ED["📊 Event Dashboard\ndata-test-id=event-dashboard"]
            EL["📋 Event Log List\ndata-test-id=event-log-list"]
        end

        subgraph Core["⚙️ Core Modules (ES Modules)"]
            MAIN["🚀 main.js\nCodeFlowEditor class\nApp orchestrator"]
            KH["⌨️ keyboardHandler.js\nShortcut router\nChord FSM"]
            ES["💾 editorState.js\nUndo/Redo stacks\nState snapshot"]
            EVL["📡 eventLogger.js\nEvent log entries\nDashboard updater"]
            TOAST["🔔 toast.js\nNotification system"]
            UTILS["🛠️ utils.js\ndebounce / throttle"]
        end

        subgraph Window["🌍 window — Global API"]
            WGS["getEditorState()"]
            WGH["getHighlightCallCount()"]
            WGE["getEventLogs()"]
            WSC["setEditorContent()"]
        end
    end

    subgraph Docker["🐳 Docker Container"]
        VITE["⚡ Vite Dev Server\nPort 3000"]
        NODE["Node 20 Alpine"]
    end

    EI -->|keydown / keyup| KH
    EI -->|input event| MAIN
    EI -->|compositionstart/end| MAIN
    KH -->|triggers| ES
    KH -->|logs via| EVL
    MAIN -->|debounced highlight| UTILS
    MAIN -->|notify| TOAST
    ES -->|getState| WGS
    MAIN -->|highlight count| WGH
    EVL -->|getLogs| WGE
    MAIN -->|setContent| WSC
    EVL --> EL
    MAIN --> MAIN
    VITE -->|serves| Browser
    NODE --> VITE

    style Browser fill:#0d1117,stroke:#30363d,color:#c9d1d9
    style UI fill:#161b22,stroke:#21262d,color:#58a6ff
    style Core fill:#1f2937,stroke:#374151,color:#a3e635
    style Window fill:#1a1f2e,stroke:#3b4f6b,color:#f0abfc
    style Docker fill:#0e2a1f,stroke:#1a4731,color:#3fb950
```

---

### 🔄 2. Keyboard Event Flow

```mermaid
sequenceDiagram
    actor User
    participant Editor as ✏️ Editor Input
    participant KH as ⌨️ KeyboardHandler
    participant ES as 💾 EditorState
    participant EVL as 📡 EventLogger
    participant UI as 🖥️ Dashboard UI

    User->>Editor: Press Key
    Editor->>KH: keydown event
    KH->>EVL: logKeydown(event)
    EVL->>UI: createLogEntry() → DOM

    alt Ctrl/Cmd + S  (Save)
        KH->>KH: event.preventDefault()
        KH->>EVL: logAction("Save")
        KH->>UI: Toast "File saved"
    else Ctrl/Cmd + Z  (Undo)
        KH->>KH: event.preventDefault()
        KH->>ES: undo()
        ES-->>KH: previousState
        KH->>Editor: textContent = previousState
        KH->>EVL: logAction("Undo")
    else Ctrl/Cmd + Shift+Z  (Redo)
        KH->>KH: event.preventDefault()
        KH->>ES: redo()
        ES-->>KH: nextState
        KH->>Editor: textContent = nextState
        KH->>EVL: logAction("Redo")
    else Ctrl/Cmd + /  (Toggle Comment)
        KH->>KH: event.preventDefault()
        KH->>KH: toggleComment()
        KH->>ES: setContent(newContent)
        KH->>EVL: logAction("Comment")
    else Tab  (Indent)
        KH->>KH: event.preventDefault()
        KH->>KH: indent() — prepend 2 spaces
        KH->>ES: setContent(newContent)
    else Shift+Tab  (Outdent)
        KH->>KH: event.preventDefault()
        KH->>KH: outdent() — strip 2 spaces
        KH->>ES: setContent(newContent)
    else Enter  (Auto-indent)
        KH->>KH: event.preventDefault()
        KH->>KH: handleEnter() — match indent
        KH->>ES: setContent(newContent)
    else Normal Typing
        Editor->>Editor: input event
        Editor->>ES: setContent(textContent)
        Editor->>EVL: logInput(event)
    end

    KH->>Editor: setCursorPosition(pos)
    Editor-->>User: Visual feedback
```

---

### 💾 3. Undo / Redo State Machine

```mermaid
stateDiagram-v2
    direction LR

    [*] --> Initial : App loads\n undoStack = [\"\"]

    Initial --> Typing : User types
    Typing --> Typing : Each keystroke\npush prev to undoStack\nclear redoStack

    Typing --> Undone : Ctrl+Z pressed
    Undone --> Undone : Ctrl+Z again\n(more history)
    Undone --> Typing : Ctrl+Shift+Z\n(redo restores)
    Undone --> Typing : User types\n(clears redoStack)

    Undone --> Initial : Undo to origin
    Initial --> Initial : Ctrl+Z at origin\n(nothing to undo)

    note right of Typing
        undoStack grows
        redoStack = []
        window.getEditorState() returns
        { content, historySize }
    end note

    note right of Undone
        redoStack grows
        undoStack shrinks
        max 100 states kept
    end note
```

---

### 🎯 4. Chord Shortcut FSM (Ctrl+K → Ctrl+C)

```mermaid
stateDiagram-v2
    direction LR

    [*] --> IDLE : App starts

    IDLE --> WAITING : Ctrl+K pressed\nstartChord("k")\n2s timer starts

    WAITING --> SUCCESS : Ctrl+C pressed\nwithin 2 seconds
    WAITING --> IDLE : Timer expires (2s)\nresetChord()
    WAITING --> IDLE : Any other key pressed\nresetChord()

    SUCCESS --> IDLE : logAction("Chord Success")\nToast shown\nUI resets after 1.5s

    note right of WAITING
        Dashboard shows:
        "Waiting for Ctrl+C..."
        chordState.active = true
    end note

    note right of SUCCESS
        Dashboard logs:
        "Action: Chord Success"
        window.getEventLogs() verifiable
    end note
```

---

### ⚡ 5. Performance — Debounce Strategy

```mermaid
gantt
    title Debounced Syntax Highlighting (200ms window)
    dateFormat x
    axisFormat %Lms

    section Rapid Typing (10 keys in 100ms)
    Key 1 pressed    :milestone, 0, 0
    Key 2 pressed    :milestone, 10, 0
    Key 3 pressed    :milestone, 20, 0
    Key 4 pressed    :milestone, 30, 0
    Key 5 pressed    :milestone, 40, 0
    Key 6 pressed    :milestone, 50, 0
    Key 7 pressed    :milestone, 60, 0
    Key 8 pressed    :milestone, 70, 0
    Key 9 pressed    :milestone, 80, 0
    Key 10 pressed   :milestone, 90, 0

    section Debounce Timer Resets
    Timer reset      :crit, 0, 290

    section Highlight Executes (once)
    applySyntaxHighlighting() :active, 290, 310
```

> **Result:** `window.getHighlightCallCount()` returns **1** after 10 rapid keystrokes — not 10. ✅

---

### 📦 6. Module Dependency Graph

```mermaid
graph LR
    subgraph Entry["🚀 Entry Point"]
        MAIN["main.js\nCodeFlowEditor"]
    end

    subgraph Modules["⚙️ Core Modules"]
        KH["keyboardHandler.js"]
        ES["editorState.js"]
        EVL["eventLogger.js"]
        TOAST["toast.js"]
        UTILS["utils.js"]
    end

    subgraph Globals["🌍 window API"]
        G1["getEditorState()"]
        G2["getHighlightCallCount()"]
        G3["getEventLogs()"]
        G4["setEditorContent()"]
        G5["getEditorContent()"]
        G6["focusEditor()"]
        G7["clearEventLogs()"]
    end

    subgraph DOM["🖥️ DOM Targets"]
        D1["editor-container"]
        D2["editor-input"]
        D3["event-dashboard"]
        D4["event-log-list"]
        D5["event-log-entry"]
    end

    MAIN -->|instantiates| KH
    MAIN -->|instantiates| ES
    MAIN -->|instantiates| EVL
    MAIN -->|instantiates| TOAST
    MAIN -->|imports| UTILS

    KH -->|reads/writes| ES
    KH -->|calls| EVL

    MAIN -->|exposes| G1
    MAIN -->|exposes| G2
    EVL -->|exposes| G3
    MAIN -->|exposes| G4
    MAIN -->|exposes| G5
    MAIN -->|exposes| G6
    EVL -->|exposes| G7

    MAIN -->|queries| D1
    MAIN -->|targets| D2
    MAIN -->|targets| D3
    EVL -->|appends to| D4
    EVL -->|creates| D5

    style Entry fill:#1f2937,stroke:#4b5563,color:#fbbf24
    style Modules fill:#1a1f2e,stroke:#3b4f6b,color:#60a5fa
    style Globals fill:#1e1b2e,stroke:#6d28d9,color:#c084fc
    style DOM fill:#1a2e1a,stroke:#166534,color:#4ade80
```

---

### 🐳 7. Docker Deployment Architecture

```mermaid
graph TD
    subgraph Host["💻 Host Machine (Windows)"]
        DEV["Developer"]
        GIT["📁 Source Code\nd:/Code-Editor-main"]
    end

    subgraph DockerEngine["🐳 Docker Engine"]
        subgraph Container["📦 app container\n(node:20-alpine)"]
            direction TB
            APP["/app working dir"]
            NM["/app/node_modules\n(anonymous volume)"]
            VITE["⚡ Vite Dev Server\n0.0.0.0:3000"]
        end

        subgraph Health["💊 HealthCheck"]
            HC["curl -f http://localhost:3000\ninterval: 10s | timeout: 5s\nretries: 5 | start: 30s"]
        end
    end

    subgraph Network["🌐 Port Mapping"]
        PORT["Host :3000 → Container :3000"]
    end

    Browser["🌍 Browser\nhttp://localhost:3000"]

    DEV -->|docker-compose up --build| DockerEngine
    GIT -->|volume mount .:/app| APP
    APP --> VITE
    VITE -->|serves| PORT
    PORT --> Browser
    HC -->|monitors| VITE
    HC -->|healthy status| DockerEngine

    style Host fill:#0d1117,stroke:#30363d,color:#c9d1d9
    style DockerEngine fill:#0e2a1f,stroke:#1a4731,color:#3fb950
    style Container fill:#1a4731,stroke:#238636,color:#aff3c8
    style Health fill:#271d0f,stroke:#5a3e00,color:#f0883e
    style Network fill:#1a1f2e,stroke:#3b4f6b,color:#79c0ff
```

---

## 🔍 Verification Functions

The following functions are exposed on the `window` object for automated testing:

### `window.getEditorState()`
Returns the current editor state:
```javascript
{
  content: "string",    // Current editor content
  historySize: number   // Number of items in undo history
}
```

### `window.getHighlightCallCount()`
Returns the number of times syntax highlighting was executed (for debounce verification).

### `window.getEventLogs()`
Returns an array of all logged events.

### `window.setEditorContent(content)`
Programmatically sets the editor content.

### `window.getEditorContent()`
Returns the current editor content as a string.

### `window.focusEditor()`
Focuses the editor input element.

### `window.clearEventLogs()`
Clears all event logs from the dashboard.

---

## 💡 Design Decisions

### Why `contenteditable` over `<textarea>`?

- **Rich Text Support**: Enables syntax highlighting with DOM manipulation
- **Flexible Styling**: Better control over line height and cursor behavior
- **Event Handling**: More consistent event model for composition events

### Why Vanilla JavaScript?

- **Zero Dependencies**: No framework overhead
- **Performance**: Direct DOM manipulation without virtual DOM reconciliation
- **Learning Focus**: Demonstrates core JavaScript keyboard event APIs
- **Portability**: Easy to integrate into any framework

### Event Handling Strategy

```
keydown → For shortcuts and special keys (Tab, Enter)
         ↓ (preventDefault for handled shortcuts)
input   → For text changes (typing, paste)
         ↓ (debounced)
update  → Line numbers, cursor info, syntax highlighting
```

### Undo/Redo Implementation

Uses a dual-stack approach:
- **Undo Stack**: Stores previous states
- **Redo Stack**: Stores undone states
- New content clears the redo stack
- History size is limited to 100 entries

### Chord Shortcut Implementation

1. First key (Ctrl+K) activates chord mode
2. 2-second timeout starts
3. If second key (Ctrl+C) arrives in time → execute action
4. If timeout expires or different key → reset chord state

---

## 🌐 Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Fully Supported |
| Firefox | 88+ | ✅ Fully Supported |
| Safari | 14+ | ✅ Fully Supported |
| Edge | 90+ | ✅ Fully Supported |

### IME Support

Full support for Input Method Editors (IME) used for:
- Japanese (日本語)
- Chinese (中文)
- Korean (한국어)
- Other CJK languages

---

## ⚡ Performance Optimizations

### Debouncing

Syntax highlighting is debounced with a 200ms delay:
```javascript
this.debouncedHighlight = debounce(() => {
  this.applySyntaxHighlighting();
}, 200);
```

This prevents performance degradation during rapid typing.

### Event Delegation

All keyboard events are attached to the editor container, not individual elements.

### DOM Updates

- Line numbers are batch-updated
- Cursor info uses efficient Range API
- Event log entries are prepended, not appended

### Memory Management

- Event log is limited to 100 entries
- Undo history is limited to 100 states
- Old entries are automatically removed

---

## 📄 Environment Variables

See `.env.example` for all available configuration:

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_PORT` | 3000 | Application port |
| `NODE_ENV` | development | Environment mode |
| `HOST` | 0.0.0.0 | Host binding |
