# Testing Guide

This document describes how to verify and test the CodeFlow Editor features.

## Verification Functions

The editor exposes several functions on the `window` object for automated testing:

### `window.getEditorState()`

Returns the current state of the editor:

```javascript
const state = window.getEditorState();
console.log(state);
// Output: { content: "hello world", historySize: 3 }
```

### `window.getHighlightCallCount()`

Returns how many times syntax highlighting has been triggered. Useful for verifying debounce behavior:

```javascript
window.resetHighlightCount();
// Type rapidly...
setTimeout(() => {
  console.log(window.getHighlightCallCount());
  // Should be much less than the number of keystrokes
}, 1000);
```

### `window.getEventLogs()`

Returns the complete array of logged events:

```javascript
const logs = window.getEventLogs();
console.log(logs.length); // Number of logged events
console.log(logs[0]);     // Most recent event
```

### `window.setEditorContent(content)`

Programmatically sets the editor content:

```javascript
window.setEditorContent('function hello() {\n  return "world";\n}');
```

### `window.getEditorContent()`

Returns the current editor text:

```javascript
const content = window.getEditorContent();
console.log(content);
```

### `window.focusEditor()`

Focuses the editor input for keyboard interaction:

```javascript
window.focusEditor();
```

### `window.clearEventLogs()`

Clears all entries from the event log:

```javascript
window.clearEventLogs();
```

## Manual Testing Checklist

### Editor Core
- [ ] Type text and verify it appears in the editor
- [ ] Check line numbers update as lines are added
- [ ] Verify cursor position (Ln/Col) updates in real-time

### Keyboard Shortcuts
- [ ] `Ctrl+S` — Shows save toast and status change
- [ ] `Ctrl+Z` — Undoes the last change
- [ ] `Ctrl+Shift+Z` — Redoes the last undo
- [ ] `Ctrl+/` — Toggles comment on current line
- [ ] `Tab` — Indents the current line by 2 spaces
- [ ] `Shift+Tab` — Outdents the current line
- [ ] `Enter` — Creates new line with same indentation

### Chord Shortcuts
- [ ] `Ctrl+K` then `Ctrl+C` — Chord success toast appears
- [ ] `Ctrl+K` then wait 2 seconds — Chord times out and resets
- [ ] `Ctrl+K` then press a different key — Chord cancels

### Event Dashboard
- [ ] Events appear in the dashboard when typing
- [ ] Counters increment for keydown, input, and actions
- [ ] Clear button resets all events and counters
- [ ] Events are color-coded by type

### Paste Support
- [ ] Paste plain text with `Ctrl+V`
- [ ] Verify pasted text appears at cursor position
- [ ] Check line numbers update after paste

## Performance Verification

### Debounce Test

1. Open browser console
2. Run: `window.resetHighlightCount()`
3. Type 20 characters rapidly
4. Wait 500ms
5. Run: `window.getHighlightCallCount()`
6. Result should be significantly less than 20 (ideally 1-3)
