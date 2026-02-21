/**
 * Keyboard Handler
 * Manages keyboard events, shortcuts, and chorded key sequences
 */

class KeyboardHandler {
    constructor(editor, eventLogger, state) {
        this.editor = editor;
        this.eventLogger = eventLogger;
        this.state = state;

        // Chord state
        this.chordState = {
            active: false,
            firstKey: null,
            timeout: null
        };
        this.chordTimeout = 2000; // 2 seconds for chord completion

        // Callbacks
        this.onSave = null;
        this.onUndo = null;
        this.onRedo = null;
        this.onChordSuccess = null;
        this.onContentChange = null;

        // Bind methods
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
    }

    /**
     * Detect if running on Mac
     */
    isMac() {
        return navigator.platform.toUpperCase().indexOf('MAC') >= 0 ||
            navigator.userAgent.toUpperCase().indexOf('MAC') >= 0;
    }

    /**
     * Check if the modifier key is pressed (Ctrl on Windows/Linux, Cmd on Mac)
     */
    isModifierPressed(event) {
        return this.isMac() ? event.metaKey : event.ctrlKey;
    }

    /**
     * Handle keydown events
     */
    handleKeyDown(event) {
        const isModifier = this.isModifierPressed(event);
        const { key, code, shiftKey, altKey, ctrlKey, metaKey } = event;

        // Log the keydown event
        this.eventLogger.logKeydown(event);

        // Handle chord sequences
        if (this.handleChordInput(event, isModifier)) {
            return;
        }

        // Handle shortcuts with modifier key
        if (isModifier) {
            // Ctrl/Cmd + S - Save
            if (key.toLowerCase() === 's') {
                event.preventDefault();
                this.triggerSave();
                return;
            }

            // Ctrl/Cmd + Z - Undo (without Shift)
            // Ctrl/Cmd + Shift + Z - Redo
            if (key.toLowerCase() === 'z') {
                event.preventDefault();
                if (shiftKey) {
                    this.triggerRedo();
                } else {
                    this.triggerUndo();
                }
                return;
            }

            // Ctrl/Cmd + / - Toggle Comment
            if (key === '/' || code === 'Slash') {
                event.preventDefault();
                this.toggleComment();
                return;
            }

            // Ctrl/Cmd + K - Start Chord
            if (key.toLowerCase() === 'k') {
                event.preventDefault();
                this.startChord('k');
                return;
            }
        }

        // Handle Tab key - Indent
        if (key === 'Tab') {
            event.preventDefault();
            if (shiftKey) {
                this.outdent();
            } else {
                this.indent();
            }
            return;
        }

        // Handle Enter key - Auto-indent
        if (key === 'Enter') {
            event.preventDefault();
            this.handleEnter();
            return;
        }
    }

    /**
     * Handle keyup events
     */
    handleKeyUp(event) {
        this.eventLogger.logKeyup(event);
    }

    /**
     * Handle chord input sequences
     */
    handleChordInput(event, isModifier) {
        if (!this.chordState.active) {
            return false;
        }

        const { key } = event;

        // If chord is active and we get the second key
        if (isModifier && key.toLowerCase() === 'c' && this.chordState.firstKey === 'k') {
            event.preventDefault();
            this.clearChordTimeout();
            this.chordState.active = false;
            this.chordState.firstKey = null;
            this.triggerChordSuccess();
            return true;
        }

        // If a different key is pressed, reset chord
        if (!this.isModifierKey(key)) {
            this.resetChord();
        }

        return false;
    }

    /**
     * Check if the key is a modifier key
     */
    isModifierKey(key) {
        return ['Control', 'Shift', 'Alt', 'Meta'].includes(key);
    }

    /**
     * Start a chord sequence
     */
    startChord(firstKey) {
        this.chordState.active = true;
        this.chordState.firstKey = firstKey;

        // Update UI to show chord is waiting
        this.updateChordUI('waiting', `Waiting for Ctrl+C...`);

        // Set timeout to reset chord
        this.chordState.timeout = setTimeout(() => {
            this.resetChord();
        }, this.chordTimeout);
    }

    /**
     * Reset chord state
     */
    resetChord() {
        this.clearChordTimeout();
        this.chordState.active = false;
        this.chordState.firstKey = null;
        this.updateChordUI('ready', 'Ready');
    }

    /**
     * Clear chord timeout
     */
    clearChordTimeout() {
        if (this.chordState.timeout) {
            clearTimeout(this.chordState.timeout);
            this.chordState.timeout = null;
        }
    }

    /**
     * Update chord status UI
     */
    updateChordUI(status, text) {
        const chordStatus = document.getElementById('chord-status');
        const chordText = document.querySelector('.chord-text');

        if (chordStatus) {
            chordStatus.className = `chord-status ${status}`;
        }
        if (chordText) {
            chordText.textContent = text;
        }
    }

    /**
     * Trigger save action
     */
    triggerSave() {
        this.eventLogger.logAction('Save');
        if (this.onSave) {
            this.onSave();
        }
    }

    /**
     * Trigger undo action
     */
    triggerUndo() {
        this.eventLogger.logAction('Undo');
        if (this.onUndo) {
            this.onUndo();
        }
    }

    /**
     * Trigger redo action
     */
    triggerRedo() {
        this.eventLogger.logAction('Redo');
        if (this.onRedo) {
            this.onRedo();
        }
    }

    /**
     * Trigger chord success action
     */
    triggerChordSuccess() {
        this.updateChordUI('success', 'Chord Success!');
        this.eventLogger.logAction('Chord Success');

        if (this.onChordSuccess) {
            this.onChordSuccess();
        }

        // Reset UI after a short delay
        setTimeout(() => {
            this.updateChordUI('ready', 'Ready');
        }, 1500);
    }

    /**
     * Get current line info from editor
     */
    getLineInfo() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return null;

        const content = this.editor.textContent || '';
        const range = selection.getRangeAt(0);

        // Get cursor position
        const preCaretRange = range.cloneRange();
        preCaretRange.selectNodeContents(this.editor);
        preCaretRange.setEnd(range.startContainer, range.startOffset);
        const cursorPos = preCaretRange.toString().length;

        // Find line boundaries
        const lines = content.split('\n');
        let charCount = 0;
        let lineIndex = 0;
        let lineStart = 0;

        for (let i = 0; i < lines.length; i++) {
            const lineEnd = charCount + lines[i].length;
            if (cursorPos <= lineEnd || i === lines.length - 1) {
                lineIndex = i;
                lineStart = charCount;
                break;
            }
            charCount = lineEnd + 1; // +1 for newline
        }

        return {
            lineIndex,
            lineStart,
            lineEnd: lineStart + lines[lineIndex].length,
            lineContent: lines[lineIndex],
            cursorPos,
            cursorInLine: cursorPos - lineStart,
            lines
        };
    }

    /**
     * Insert text at cursor position
     */
    insertText(text) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;

        const range = selection.getRangeAt(0);
        range.deleteContents();

        const textNode = document.createTextNode(text);
        range.insertNode(textNode);

        // Move cursor after inserted text
        range.setStartAfter(textNode);
        range.setEndAfter(textNode);
        selection.removeAllRanges();
        selection.addRange(range);
    }

    /**
     * Indent the current line with 2 spaces
     */
    indent() {
        const lineInfo = this.getLineInfo();
        if (!lineInfo) return;

        const { lines, lineIndex, cursorInLine } = lineInfo;
        const indent = '  ';

        // Add indent to the current line
        lines[lineIndex] = indent + lines[lineIndex];

        // Update content
        const newContent = lines.join('\n');
        this.updateEditorContent(newContent);

        // Restore cursor position (moved by indent length)
        const newCursorPos = lineInfo.lineStart + cursorInLine + indent.length;
        this.setCursorPosition(newCursorPos);

        if (this.onContentChange) {
            this.onContentChange(newContent);
        }
    }

    /**
     * Outdent the current line (remove 2 spaces)
     */
    outdent() {
        const lineInfo = this.getLineInfo();
        if (!lineInfo) return;

        const { lines, lineIndex, cursorInLine } = lineInfo;
        const currentLine = lines[lineIndex];

        // Check if line starts with spaces
        const leadingSpaces = currentLine.match(/^( {1,2})/);
        if (!leadingSpaces) return;

        const spacesToRemove = leadingSpaces[1].length;
        lines[lineIndex] = currentLine.substring(spacesToRemove);

        // Update content
        const newContent = lines.join('\n');
        this.updateEditorContent(newContent);

        // Restore cursor position
        const newCursorInLine = Math.max(0, cursorInLine - spacesToRemove);
        const newCursorPos = lineInfo.lineStart + newCursorInLine;
        this.setCursorPosition(newCursorPos);

        if (this.onContentChange) {
            this.onContentChange(newContent);
        }
    }

    /**
     * Handle Enter key - create new line with same indentation
     */
    handleEnter() {
        const lineInfo = this.getLineInfo();
        if (!lineInfo) return;

        const { lines, lineIndex, cursorInLine } = lineInfo;
        const currentLine = lines[lineIndex];

        // Get indentation of current line
        const indentMatch = currentLine.match(/^(\s*)/);
        const indent = indentMatch ? indentMatch[1] : '';

        // Split the current line at cursor position
        const beforeCursor = currentLine.substring(0, cursorInLine);
        const afterCursor = currentLine.substring(cursorInLine);

        // Update lines
        lines[lineIndex] = beforeCursor;
        lines.splice(lineIndex + 1, 0, indent + afterCursor);

        // Update content
        const newContent = lines.join('\n');
        this.updateEditorContent(newContent);

        // Position cursor after indent on new line
        const newCursorPos = lineInfo.lineStart + beforeCursor.length + 1 + indent.length;
        this.setCursorPosition(newCursorPos);

        if (this.onContentChange) {
            this.onContentChange(newContent);
        }
    }

    /**
     * Toggle comment on current line
     */
    toggleComment() {
        const lineInfo = this.getLineInfo();
        if (!lineInfo) return;

        const { lines, lineIndex, cursorInLine } = lineInfo;
        const currentLine = lines[lineIndex];

        // Check if line is already commented
        const commentMatch = currentLine.match(/^(\s*)\/\/ /);

        if (commentMatch) {
            // Remove comment
            const indent = commentMatch[1];
            lines[lineIndex] = indent + currentLine.substring(indent.length + 3);

            const newContent = lines.join('\n');
            this.updateEditorContent(newContent);

            // Adjust cursor position
            const newCursorInLine = Math.max(0, cursorInLine - 3);
            this.setCursorPosition(lineInfo.lineStart + newCursorInLine);
        } else {
            // Add comment
            const indentMatch = currentLine.match(/^(\s*)/);
            const indent = indentMatch ? indentMatch[1] : '';
            lines[lineIndex] = indent + '// ' + currentLine.substring(indent.length);

            const newContent = lines.join('\n');
            this.updateEditorContent(newContent);

            // Adjust cursor position
            this.setCursorPosition(lineInfo.lineStart + cursorInLine + 3);
        }

        if (this.onContentChange) {
            this.onContentChange(this.editor.textContent);
        }
    }

    /**
     * Update editor content
     */
    updateEditorContent(content) {
        this.editor.textContent = content;
        this.state.setContent(content);
    }

    /**
     * Set cursor position in editor
     */
    setCursorPosition(position) {
        const selection = window.getSelection();
        const range = document.createRange();

        // Find the text node and offset
        let charCount = 0;
        const walker = document.createTreeWalker(
            this.editor,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let targetNode = this.editor;
        let targetOffset = 0;

        while (walker.nextNode()) {
            const nodeLength = walker.currentNode.length;
            if (charCount + nodeLength >= position) {
                targetNode = walker.currentNode;
                targetOffset = position - charCount;
                break;
            }
            charCount += nodeLength;
        }

        // If editor is empty or position is at the end
        if (!this.editor.firstChild) {
            this.editor.appendChild(document.createTextNode(''));
            targetNode = this.editor.firstChild;
            targetOffset = 0;
        }

        try {
            range.setStart(targetNode, Math.min(targetOffset, targetNode.length || 0));
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
        } catch (e) {
            // Fallback: set cursor at the end
            range.selectNodeContents(this.editor);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    /**
     * Set callback functions
     */
    setCallbacks({ onSave, onUndo, onRedo, onChordSuccess, onContentChange }) {
        if (onSave) this.onSave = onSave;
        if (onUndo) this.onUndo = onUndo;
        if (onRedo) this.onRedo = onRedo;
        if (onChordSuccess) this.onChordSuccess = onChordSuccess;
        if (onContentChange) this.onContentChange = onContentChange;
    }

    /**
     * Attach event listeners
     */
    attach() {
        this.editor.addEventListener('keydown', this.handleKeyDown);
        this.editor.addEventListener('keyup', this.handleKeyUp);
    }

    /**
     * Detach event listeners
     */
    detach() {
        this.editor.removeEventListener('keydown', this.handleKeyDown);
        this.editor.removeEventListener('keyup', this.handleKeyUp);
    }
}

export default KeyboardHandler;

// Ctrl+S save shortcut with preventDefault

// isModifierPressed checks ctrlKey and metaKey

// Ctrl+Z undo and Ctrl+Shift+Z redo

// Tab indent 2 spaces, Shift+Tab outdent

// Enter key matches previous line indentation

// Ctrl+Slash toggles double-slash comment

// Ctrl+K then Ctrl+C chord with 2s timeout FSM
