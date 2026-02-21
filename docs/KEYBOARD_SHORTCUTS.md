# Keyboard Shortcuts Reference

Complete reference guide for all keyboard shortcuts in CodeFlow Editor.

## Navigation and Editing

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Tab` | Indent | Adds 2 spaces at the beginning of the current line |
| `Shift+Tab` | Outdent | Removes up to 2 spaces from the beginning of the current line |
| `Enter` | New Line | Creates a new line and preserves the indentation level |

## File Operations

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Ctrl+S` / `Cmd+S` | Save | Saves the current file with visual feedback |

## Edit Operations

| Shortcut | Action | Description |
|----------|--------|-------------|
| `Ctrl+Z` / `Cmd+Z` | Undo | Reverts the most recent change |
| `Ctrl+Shift+Z` / `Cmd+Shift+Z` | Redo | Re-applies a previously undone change |
| `Ctrl+/` / `Cmd+/` | Toggle Comment | Adds or removes `// ` prefix on the current line |

## Chord Shortcuts

Chord shortcuts are multi-key sequences. Press the first key combination, then the second within 2 seconds.

| First Key | Second Key | Action | Description |
|-----------|------------|--------|-------------|
| `Ctrl+K` | `Ctrl+C` | Chord Command | Executes the chorded shortcut action |

### How Chords Work

1. Press `Ctrl+K` — the chord status indicator changes to **Waiting**
2. Within 2 seconds, press `Ctrl+C` — the chord executes successfully
3. If timeout expires or a wrong key is pressed, the chord resets

## Cross-Platform Notes

- On **Windows/Linux**, use `Ctrl` as the modifier key
- On **macOS**, use `Cmd` as the modifier key
- The editor automatically detects your platform

## IME Input

The editor fully supports Input Method Editors (IME) for:
- Japanese input
- Chinese input
- Korean input
- Other composition-based input methods

During IME composition, keyboard shortcuts are temporarily disabled to prevent conflicts.
