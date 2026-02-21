# CodeFlow Editor API Reference

## Overview

CodeFlow Editor exposes a set of global functions on the `window` object for programmatic interaction and testing. These APIs allow external scripts and testing frameworks to control and inspect the editor.

## Editor Content API

### `window.setEditorContent(content: string): void`

Sets the editor content programmatically.

**Parameters:**
- `content` (string) — The text content to set in the editor

**Example:**
```javascript
window.setEditorContent('const greeting = "Hello, World!";');
```

**Side Effects:**
- Updates the editor display
- Updates line numbers
- Updates cursor position info
- Saves content to editor state history

---

### `window.getEditorContent(): string`

Returns the current text content of the editor.

**Returns:** `string` — The current editor content

**Example:**
```javascript
const content = window.getEditorContent();
console.log(content); // "const greeting = ..."
```

---

## State Management API

### `window.getEditorState(): Object`

Returns the current editor state including content and history information.

**Returns:**
```typescript
{
  content: string;      // Current editor content
  historySize: number;  // Number of entries in the undo stack
}
```

**Example:**
```javascript
const state = window.getEditorState();
console.log(state.content);     // Current content
console.log(state.historySize); // Undo history depth
```

---

## Performance API

### `window.getHighlightCallCount(): number`

Returns the number of times syntax highlighting has been invoked. This is used to verify that debouncing is working correctly.

**Returns:** `number` — Count of syntax highlighting executions

---

### `window.resetHighlightCount(): void`

Resets the highlight call counter to zero for fresh measurement.

---

## Event Logging API

### `window.getEventLogs(): Array`

Returns all logged events from the event dashboard.

**Returns:** `Array` of event objects:
```typescript
{
  type: 'keydown' | 'keyup' | 'input' | 'composition' | 'action';
  data: Object;
  timestamp: number;
}
```

---

### `window.clearEventLogs(): void`

Clears all events from the event log and resets counters.

---

## Editor Control API

### `window.focusEditor(): void`

Focuses the editor input element so it can receive keyboard input.

**Example:**
```javascript
window.focusEditor();
// Editor is now ready for keyboard input
```

---

## Architecture Notes

All API functions are created during editor initialization in the `exposeGlobalFunctions()` method of the `CodeFlowEditor` class. They provide closure-based access to the editor instance, ensuring proper encapsulation while enabling external access for testing and automation.
