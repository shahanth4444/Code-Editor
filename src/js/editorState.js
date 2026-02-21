/**
 * Editor State Manager
 * Manages editor content, undo/redo history, and cursor position
 */

class EditorState {
    constructor() {
        this.content = '';
        this.undoStack = [];
        this.redoStack = [];
        this.cursorPosition = { start: 0, end: 0 };
        this.maxHistorySize = 100;

        // Initialize with empty state
        this.undoStack.push({
            content: '',
            cursorPosition: { start: 0, end: 0 },
            timestamp: Date.now()
        });
    }

    /**
     * Get the current content
     */
    getContent() {
        return this.content;
    }

    /**
     * Set content and add to history
     */
    setContent(newContent, cursorPosition = null) {
        const previousContent = this.content;

        // Don't save state if content hasn't changed
        if (newContent === previousContent) {
            return false;
        }

        // Save previous state to undo stack
        this.undoStack.push({
            content: previousContent,
            cursorPosition: this.cursorPosition,
            timestamp: Date.now()
        });

        // Limit history size
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }

        // Clear redo stack on new content
        this.redoStack = [];

        // Update current state
        this.content = newContent;
        if (cursorPosition) {
            this.cursorPosition = cursorPosition;
        }

        return true;
    }

    /**
     * Set content without adding to history
     * Used for programmatic updates
     */
    setContentSilent(newContent) {
        this.content = newContent;
    }

    /**
     * Undo the last change
     */
    undo() {
        if (this.undoStack.length <= 1) {
            return null; // Nothing to undo (keep initial state)
        }

        // Push current state to redo stack
        this.redoStack.push({
            content: this.content,
            cursorPosition: this.cursorPosition,
            timestamp: Date.now()
        });

        // Pop and restore previous state
        const previousState = this.undoStack.pop();
        this.content = previousState.content;
        this.cursorPosition = previousState.cursorPosition;

        return previousState;
    }

    /**
     * Redo the last undone change
     */
    redo() {
        if (this.redoStack.length === 0) {
            return null;
        }

        // Push current state to undo stack
        this.undoStack.push({
            content: this.content,
            cursorPosition: this.cursorPosition,
            timestamp: Date.now()
        });

        // Pop and restore next state from redo stack
        const nextState = this.redoStack.pop();
        this.content = nextState.content;
        this.cursorPosition = nextState.cursorPosition;

        return nextState;
    }

    /**
     * Get the history size (for verification)
     */
    getHistorySize() {
        return this.undoStack.length;
    }

    /**
     * Check if undo is available
     */
    canUndo() {
        return this.undoStack.length > 1;
    }

    /**
     * Check if redo is available
     */
    canRedo() {
        return this.redoStack.length > 0;
    }

    /**
     * Update cursor position
     */
    setCursorPosition(position) {
        this.cursorPosition = position;
    }

    /**
     * Get cursor position
     */
    getCursorPosition() {
        return this.cursorPosition;
    }

    /**
     * Get state for verification
     */
    getState() {
        return {
            content: this.content,
            historySize: this.undoStack.length
        };
    }

    /**
     * Reset the state
     */
    reset() {
        this.content = '';
        this.undoStack = [{
            content: '',
            cursorPosition: { start: 0, end: 0 },
            timestamp: Date.now()
        }];
        this.redoStack = [];
        this.cursorPosition = { start: 0, end: 0 };
    }
}

export default EditorState;

// undo/redo dual-stack implemented

// getState exposes content and historySize
