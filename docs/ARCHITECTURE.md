# CodeFlow Editor — How It's Built

## The Big Picture

Here's a bird's-eye view of how everything fits together. The editor is split into a few logical layers — the user-facing UI, the core editor logic, and a small set of shared utilities.

```mermaid
graph TB
    subgraph "User Interface Layer"
        UI[HTML Interface]
        CSS[Styling Layer]
        Toast[Toast Notifications]
    end
    
    subgraph "Core Editor Components"
        Editor[Editor Component]
        State[EditorState Manager]
        Keyboard[KeyboardHandler]
        Logger[EventLogger]
    end
    
    subgraph "Utilities"
        Utils[Utils<br/>debounce/throttle]
    end
    
    UI --> Editor
    CSS --> UI
    Toast --> UI
    Editor --> State
    Editor --> Keyboard
    Editor --> Logger
    Keyboard --> State
    Logger --> Utils
    Editor --> Utils
    
    style UI fill:#4a9eff
    style Editor fill:#ff6b9d
    style State fill:#c792ea
    style Keyboard fill:#ffcb6b
```

## What Happens When You Press a Key

This is probably the most interesting part. Every keystroke goes through a well-defined pipeline — from the moment your finger hits the key to when the UI updates. Here's how a single key press flows through the system:

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant KeyboardHandler
    participant EditorState
    participant EventLogger
    participant UI
    
    User->>Browser: Press Key
    Browser->>KeyboardHandler: keydown event
    KeyboardHandler->>KeyboardHandler: Check for shortcuts
    
    alt Is Shortcut (Ctrl+S, Ctrl+Z, etc)
        KeyboardHandler->>EditorState: Execute action
        KeyboardHandler->>Browser: preventDefault()
        EditorState->>UI: Update display
        KeyboardHandler->>UI: Show toast
    else Is Text Input
        Browser->>KeyboardHandler: input event
        KeyboardHandler->>EditorState: Save state
        EditorState->>UI: Update content
    end
    
    KeyboardHandler->>EventLogger: Log event
    EventLogger->>UI: Update dashboard
    
    Browser->>KeyboardHandler: keyup event
    KeyboardHandler->>EventLogger: Log keyup
```

## Undo / Redo Under the Hood

We use a classic dual-stack approach for undo and redo. Every time you type something, the current state gets pushed onto the undo stack. When you hit `Ctrl+Z`, we pop from the undo stack and push the current state onto the redo stack — and vice versa for redo. If you start typing new content after undoing something, the redo stack gets wiped clean.

```mermaid
stateDiagram-v2
    [*] --> Editing
    
    Editing --> UndoStack: User types text
    UndoStack --> Editing: Content saved
    
    Editing --> Undoing: Ctrl+Z pressed
    Undoing --> UndoStack: Pop state
    UndoStack --> RedoStack: Push current
    Undoing --> Editing: Restore state
    
    Editing --> Redoing: Ctrl+Shift+Z pressed
    Redoing --> RedoStack: Pop state
    RedoStack --> UndoStack: Push current
    Redoing --> Editing: Restore state
    
    Editing --> ClearRedo: New content
    ClearRedo --> Editing: Redo stack cleared
```

## How the Components Relate

Each piece of the editor has a focused responsibility. The `KeyboardHandler` is the central coordinator — it talks to `EditorState` for content history, `EventLogger` for tracking, and `Toast` for user feedback.

```mermaid
classDiagram
    class EditorState {
        -undoStack: Array
        -redoStack: Array
        -currentContent: String
        +saveState(content)
        +undo(): String
        +redo(): String
        +canUndo(): Boolean
        +canRedo(): Boolean
        +getState(): Object
    }
    
    class KeyboardHandler {
        -editorState: EditorState
        -chordState: Object
        -modifierKey: String
        +handleKeyDown(event)
        +handleKeyUp(event)
        +handleInput(event)
        +executeShortcut(key)
        +handleChord(key)
    }
    
    class EventLogger {
        -events: Array
        -counters: Object
        +logEvent(event)
        +getEventSummary(): Object
        +clearLogs()
        +formatEvent(event): String
    }
    
    class Toast {
        +show(message, type)
        +success(message)
        +info(message)
        +warning(message)
        +error(message)
    }
    
    class Utils {
        +debounce(fn, delay): Function
        +throttle(fn, limit): Function
    }
    
    KeyboardHandler --> EditorState
    KeyboardHandler --> EventLogger
    KeyboardHandler --> Toast
    KeyboardHandler --> Utils
```

## Keyboard Event Processing — Step by Step

Not all key presses are created equal. Here's the decision tree the editor walks through for every keyboard event:

```mermaid
flowchart TD
    Start([Keyboard Event]) --> Type{Event Type?}
    
    Type -->|keydown| CheckModifier{Has Ctrl/Cmd?}
    Type -->|input| Input[Text Input]
    Type -->|keyup| KeyUp[Log KeyUp]
    Type -->|composition| Composition[IME Input]
    
    CheckModifier -->|Yes| CheckKey{Which Key?}
    CheckModifier -->|No| SpecialKey{Special Key?}
    
    CheckKey -->|S| Save[Save Action]
    CheckKey -->|Z| CheckShift{Has Shift?}
    CheckKey -->|/| Comment[Toggle Comment]
    CheckKey -->|K| Chord[Start Chord]
    CheckKey -->|Other| Continue[Continue]
    
    CheckShift -->|Yes| Redo[Redo Action]
    CheckShift -->|No| Undo[Undo Action]
    
    SpecialKey -->|Tab| Indent[Indent/Outdent]
    SpecialKey -->|Enter| NewLine[Auto-indent Line]
    SpecialKey -->|Other| Continue
    
    Save --> Prevent[preventDefault]
    Undo --> Prevent
    Redo --> Prevent
    Comment --> Prevent
    Chord --> Prevent
    
    Input --> UpdateState[Update State]
    Composition --> UpdateState
    
    UpdateState --> Debounce[Debounced Highlight]
    Prevent --> Log[Log Event]
    Continue --> Log
    KeyUp --> Log
    
    Log --> End([Complete])
    Debounce --> End
```

## Docker Setup

The app runs inside a lightweight Docker container using Vite's dev server. The browser on your host machine connects to the container over HTTP.

```mermaid
graph LR
    subgraph "Docker Container"
        Vite[Vite Dev Server<br/>Port 3000]
        App[CodeFlow App]
        Node[Node.js Runtime]
    end
    
    subgraph "Host System"
        Browser[Web Browser]
    end
    
    Browser -->|HTTP| Vite
    Vite --> App
    App --> Node
    
    style Vite fill:#646cff
    style App fill:#ff6b9d
    style Browser fill:#4a9eff
```

## Performance — What We Optimized and Why

Performance was a top priority from day one. Here are the main strategies we used:

```mermaid
mindmap
  root((Performance))
    Debouncing
      Syntax Highlighting
      200ms delay
      Prevents excessive DOM updates
    Event Delegation
      Single listener on container
      No per-element binding
      Memory efficient
    Batch Operations
      Line number updates
      Multiple DOM changes batched
      Reduce reflows
    History Management
      Limit to 100 states
      Auto-cleanup old entries
      Prevent memory leaks
    Efficient Rendering
      Range API for cursor
      Prepend for event logs
      Minimal DOM traversal
```

## Module Dependencies

Here's how the JavaScript modules depend on each other. The `main.js` file is the entry point that wires everything together.

```mermaid
graph TD
    Main[main.js] --> State[editorState.js]
    Main --> Keyboard[keyboardHandler.js]
    Main --> Logger[eventLogger.js]
    Main --> Toast[toast.js]
    Main --> Utils[utils.js]
    
    Keyboard --> State
    Keyboard --> Logger
    Keyboard --> Toast
    Keyboard --> Utils
    
    Logger --> Utils
    
    style Main fill:#ff6b9d,stroke:#fff,stroke-width:3px
    style State fill:#c792ea
    style Keyboard fill:#ffcb6b
    style Logger fill:#89ddff
    style Toast fill:#c3e88d
    style Utils fill:#f78c6c
```

## Build and Deployment Pipeline

Whether you're running locally, building for production, or spinning up a Docker container, the pipeline stays clean and predictable.

```mermaid
flowchart LR
    Source[Source Code] --> Install[npm install]
    Install --> Dev{Environment?}
    
    Dev -->|Development| ViteDev[Vite Dev Server]
    Dev -->|Production| Build[npm run build]
    Dev -->|Docker| DockerBuild[Docker Build]
    
    Build --> Dist[dist/ folder]
    Dist --> Preview[Vite Preview]
    
    DockerBuild --> Image[Docker Image]
    Image --> Container[Running Container]
    Container --> HealthCheck{Health Check}
    
    HealthCheck -->|Healthy| Running[Application Running]
    HealthCheck -->|Unhealthy| Restart[Restart Container]
    Restart --> Container
    
    ViteDev --> Browser[Browser Access]
    Preview --> Browser
    Running --> Browser
```

---

## Design Principles We Followed

### 1. Separation of Concerns
Each module does one thing well:
- **EditorState** handles content history — no UI logic touches it.
- **KeyboardHandler** coordinates events and delegates to the right module.
- **EventLogger** is a self-contained logging system.
- **Toast** manages notifications independently of everything else.

### 2. Unidirectional Data Flow
Data always moves in one direction, which makes debugging straightforward:
```
User Input → KeyboardHandler → EditorState → UI Update
```

### 3. Event-Driven Architecture
Everything is driven by keyboard events. Having a single, centralized event handler prevents conflicts and ensures a clear audit trail through the event logger.

### 4. Performance First
We proactively optimized for responsiveness:
- Expensive operations like syntax highlighting are debounced.
- History is capped at 100 entries to avoid memory creep.
- DOM manipulation is minimal and batched wherever possible.
- Event delegation keeps listener counts low.

### 5. Cross-Platform Compatibility
The editor works consistently across operating systems:
- Modifier keys are abstracted (`Ctrl` on Windows, `Cmd` on Mac).
- IME composition events are handled for international users.
- All implementations are browser-agnostic.
