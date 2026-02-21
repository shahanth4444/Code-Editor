# Design Decisions

This document explains the key architectural and design decisions made during the development of CodeFlow Editor.

## Why ContentEditable over Textarea?

We chose `contenteditable` over a standard `<textarea>` for several reasons:

1. **Rich Text Rendering**: ContentEditable allows inserting styled HTML elements, enabling future syntax highlighting directly in the editor DOM.
2. **Flexible Line Handling**: More control over line height, padding, and cursor behavior compared to textarea.
3. **Custom Event Model**: Better support for composition events (IME) and finer-grained control over input handling.

**Trade-off**: ContentEditable is notoriously difficult to manage consistently across browsers. We mitigate this by always working with `.textContent` and handling all special keys manually.

## Why Vanilla JavaScript?

1. **Zero Dependencies**: The editor has no runtime dependencies — only Vite as a dev tool.
2. **Performance**: Direct DOM manipulation avoids the overhead of virtual DOM diffing.
3. **Educational Value**: Demonstrates raw keyboard event handling without framework abstractions.
4. **Portability**: The modules can be dropped into any framework project without adaptation.

## Dual-Stack Undo/Redo

We use two stacks (undo and redo) rather than a single history array with a pointer for clarity and simplicity:

- **Undo Stack**: Stores all previous states. Popping restores the last change.
- **Redo Stack**: Stores undone states. New edits clear this stack entirely.
- **History Limit**: Capped at 100 entries to prevent unbounded memory growth.

This approach is straightforward, easy to debug, and maps directly to user expectations.

## Debounced Syntax Highlighting

Syntax highlighting is intentionally debounced at 200ms:

- During rapid typing, the highlight function is called at most once every 200ms.
- This prevents layout thrashing and keeps the editor responsive.
- The debounce utility includes a `cancel` method for cleanup.

## Chord Shortcut Architecture

The chord system uses a state machine with three states:

1. **Idle**: No chord in progress.
2. **Waiting**: First key received (Ctrl+K), waiting for second key.
3. **Success/Reset**: Second key received in time, or timeout expired.

The 2-second timeout prevents the chord state from silently lingering if the user forgets to complete the sequence.

## Module Separation

Each module has a single, well-defined responsibility:

| Module | Responsibility |
|--------|---------------|
| `EditorState` | Content history and state queries |
| `KeyboardHandler` | Event capture, shortcuts, text manipulation |
| `EventLogger` | Dashboard rendering and event tracking |
| `Toast` | Non-intrusive user notifications |
| `Utils` | Shared utility functions |

This separation allows testing and modifying each module independently.

## CSS Custom Properties

We use CSS custom properties extensively instead of hardcoded values:

- All colors, spacing, typography, and shadows are tokenized.
- Theming can be changed by modifying the `:root` block alone.
- Components reference only token names, never raw values.

This makes the design system maintainable and theme-able.
