/**
 * CodeFlow Editor - Main Application
 * A high-performance browser-based code editor with VS Code-style keyboard shortcuts
 */

import EditorState from './editorState.js';
import KeyboardHandler from './keyboardHandler.js';
import EventLogger from './eventLogger.js';
import Toast from './toast.js';
import { debounce } from './utils.js';

class CodeFlowEditor {
    constructor() {
        // DOM Elements
        this.editorInput = document.getElementById('editor-input');
        this.eventLogList = document.getElementById('event-log-list');
        this.lineNumbers = document.getElementById('line-numbers');
        this.lineInfo = document.getElementById('line-info');
        this.statusIndicator = document.getElementById('status-indicator');
        this.statusText = document.querySelector('.status-text');

        // Initialize modules
        this.state = new EditorState();
        this.eventLogger = new EventLogger(this.eventLogList);
        this.toast = new Toast();
        this.keyboardHandler = new KeyboardHandler(
            this.editorInput,
            this.eventLogger,
            this.state
        );

        // Syntax highlighting call counter (for verification)
        this.highlightCallCount = 0;

        // Debounced syntax highlighting (150ms minimum as per requirement)
        this.debouncedHighlight = debounce(() => {
            this.highlightCallCount++;
            this.applySyntaxHighlighting();
        }, 200);

        // Bind methods
        this.handleInput = this.handleInput.bind(this);
        this.handleCompositionStart = this.handleCompositionStart.bind(this);
        this.handleCompositionUpdate = this.handleCompositionUpdate.bind(this);
        this.handleCompositionEnd = this.handleCompositionEnd.bind(this);
        this.handlePaste = this.handlePaste.bind(this);
        this.handleSelectionChange = this.handleSelectionChange.bind(this);

        // Composition state
        this.isComposing = false;

        // Initialize
        this.init();
    }

    /**
     * Initialize the editor
     */
    init() {
        this.setupEventListeners();
        this.setupKeyboardCallbacks();
        this.setupButtonHandlers();
        this.exposeGlobalFunctions();
        this.updateLineNumbers();
        this.editorInput.focus();

        // Set initial status
        this.setStatus('Ready', 'success');
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Keyboard events handled by KeyboardHandler
        this.keyboardHandler.attach();

        // Input event for text changes
        this.editorInput.addEventListener('input', this.handleInput);

        // Composition events for IME input
        this.editorInput.addEventListener('compositionstart', this.handleCompositionStart);
        this.editorInput.addEventListener('compositionupdate', this.handleCompositionUpdate);
        this.editorInput.addEventListener('compositionend', this.handleCompositionEnd);

        // Paste event
        this.editorInput.addEventListener('paste', this.handlePaste);

        // Selection change for cursor position
        document.addEventListener('selectionchange', this.handleSelectionChange);

        // Scroll sync for line numbers
        this.editorInput.addEventListener('scroll', () => {
            this.lineNumbers.scrollTop = this.editorInput.scrollTop;
        });

        // Clear events button
        document.getElementById('clear-events').addEventListener('click', () => {
            this.eventLogger.clear();
            this.toast.info('Event log cleared');
        });
    }

    /**
     * Setup keyboard handler callbacks
     */
    setupKeyboardCallbacks() {
        this.keyboardHandler.setCallbacks({
            onSave: () => this.handleSave(),
            onUndo: () => this.handleUndo(),
            onRedo: () => this.handleRedo(),
            onChordSuccess: () => this.handleChordSuccess(),
            onContentChange: (content) => this.handleContentChange(content)
        });
    }

    /**
     * Setup button click handlers
     */
    setupButtonHandlers() {
        document.getElementById('save-btn').addEventListener('click', () => {
            this.handleSave();
            this.eventLogger.logAction('Save');
        });

        document.getElementById('undo-btn').addEventListener('click', () => {
            this.handleUndo();
            this.eventLogger.logAction('Undo');
        });

        document.getElementById('redo-btn').addEventListener('click', () => {
            this.handleRedo();
            this.eventLogger.logAction('Redo');
        });
    }

    /**
     * Handle input events
     */
    handleInput(event) {
        if (this.isComposing) {
            return; // Don't process input during IME composition
        }

        this.eventLogger.logInput(event);

        const content = this.editorInput.textContent || '';
        this.state.setContent(content);

        this.updateLineNumbers();
        this.updateCursorInfo();
        this.debouncedHighlight();
    }

    /**
     * Handle composition start (IME)
     */
    handleCompositionStart(event) {
        this.isComposing = true;
        this.eventLogger.logComposition(event, 'compositionstart');
    }

    /**
     * Handle composition update (IME)
     */
    handleCompositionUpdate(event) {
        this.eventLogger.logComposition(event, 'compositionupdate');
    }

    /**
     * Handle composition end (IME)
     */
    handleCompositionEnd(event) {
        this.isComposing = false;
        this.eventLogger.logComposition(event, 'compositionend');

        // Process the final composed content
        const content = this.editorInput.textContent || '';
        this.state.setContent(content);

        this.updateLineNumbers();
        this.updateCursorInfo();
        this.debouncedHighlight();
    }

    /**
     * Handle paste events
     */
    handlePaste(event) {
        event.preventDefault();

        // Get plain text from clipboard
        const text = (event.clipboardData || window.clipboardData).getData('text/plain');

        // Insert at cursor position
        const selection = window.getSelection();
        if (!selection.rangeCount) return;

        const range = selection.getRangeAt(0);
        range.deleteContents();

        const textNode = document.createTextNode(text);
        range.insertNode(textNode);

        // Move cursor after pasted text
        range.setStartAfter(textNode);
        range.setEndAfter(textNode);
        selection.removeAllRanges();
        selection.addRange(range);

        // Update state
        const content = this.editorInput.textContent || '';
        this.state.setContent(content);

        this.eventLogger.logInput({ data: text, inputType: 'insertFromPaste' });
        this.updateLineNumbers();
        this.updateCursorInfo();
        this.debouncedHighlight();
    }

    /**
     * Handle content change from keyboard handler
     */
    handleContentChange(content) {
        this.updateLineNumbers();
        this.updateCursorInfo();
        this.debouncedHighlight();
    }

    /**
     * Handle save action
     */
    handleSave() {
        this.setStatus('Saving...', 'warning');

        // Simulate save operation
        setTimeout(() => {
            this.setStatus('Saved', 'success');
            this.toast.success('File saved successfully');

            // Reset status after a delay
            setTimeout(() => {
                this.setStatus('Ready', 'success');
            }, 2000);
        }, 500);
    }

    /**
     * Handle undo action
     */
    handleUndo() {
        const previousState = this.state.undo();

        if (previousState) {
            this.editorInput.textContent = previousState.content;
            this.updateLineNumbers();
            this.updateCursorInfo();
            this.toast.info('Undo');
        } else {
            this.toast.warning('Nothing to undo');
        }
    }

    /**
     * Handle redo action
     */
    handleRedo() {
        const nextState = this.state.redo();

        if (nextState) {
            this.editorInput.textContent = nextState.content;
            this.updateLineNumbers();
            this.updateCursorInfo();
            this.toast.info('Redo');
        } else {
            this.toast.warning('Nothing to redo');
        }
    }

    /**
     * Handle chord success action
     */
    handleChordSuccess() {
        this.toast.success('Chord command executed!');
    }

    /**
     * Handle selection change for cursor info
     */
    handleSelectionChange() {
        if (document.activeElement === this.editorInput) {
            this.updateCursorInfo();
        }
    }

    /**
     * Update line numbers display
     */
    updateLineNumbers() {
        const content = this.editorInput.textContent || '';
        const lines = content.split('\n');
        const lineCount = lines.length;

        let html = '';
        for (let i = 1; i <= lineCount; i++) {
            html += `<div class="line-number">${i}</div>`;
        }

        this.lineNumbers.innerHTML = html;
    }

    /**
     * Update cursor position info
     */
    updateCursorInfo() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;

        const range = selection.getRangeAt(0);
        const content = this.editorInput.textContent || '';

        // Calculate cursor position
        const preCaretRange = range.cloneRange();
        preCaretRange.selectNodeContents(this.editorInput);
        preCaretRange.setEnd(range.startContainer, range.startOffset);
        const cursorPos = preCaretRange.toString().length;

        // Calculate line and column
        const textBeforeCursor = content.substring(0, cursorPos);
        const lines = textBeforeCursor.split('\n');
        const line = lines.length;
        const column = lines[lines.length - 1].length + 1;

        this.lineInfo.textContent = `Ln ${line}, Col ${column}`;

        // Update active line highlight
        const lineNumberElements = this.lineNumbers.querySelectorAll('.line-number');
        lineNumberElements.forEach((el, index) => {
            el.classList.toggle('active', index === line - 1);
        });
    }

    /**
     * Apply basic syntax highlighting (placeholder for demonstration)
     * In a real implementation, this would use a tokenizer
     */
    applySyntaxHighlighting() {
        // This is a simplified demonstration
        // Real syntax highlighting would require a proper tokenizer
        // and should not modify contenteditable directly during input
        console.log('Syntax highlighting applied (call #' + this.highlightCallCount + ')');
    }

    /**
     * Set status indicator
     */
    setStatus(text, type = 'success') {
        this.statusText.textContent = text;

        const dot = this.statusIndicator.querySelector('.status-dot');
        const colors = {
            success: '#7ee787',
            warning: '#d29922',
            error: '#f85149'
        };

        dot.style.background = colors[type] || colors.success;
    }

    /**
     * Expose global functions for verification
     */
    exposeGlobalFunctions() {
        // Get editor state (required for verification)
        window.getEditorState = () => {
            return this.state.getState();
        };

        // Get highlight call count (required for debounce verification)
        window.getHighlightCallCount = () => {
            return this.highlightCallCount;
        };

        // Get event logs (for testing)
        window.getEventLogs = () => {
            return this.eventLogger.getLogs();
        };

        // Set editor content (for testing)
        window.setEditorContent = (content) => {
            this.editorInput.textContent = content;
            this.state.setContent(content);
            this.updateLineNumbers();
            this.updateCursorInfo();
        };

        // Get editor content (for testing)
        window.getEditorContent = () => {
            return this.editorInput.textContent || '';
        };

        // Reset highlight count (for testing)
        window.resetHighlightCount = () => {
            this.highlightCallCount = 0;
        };

        // Focus editor (for testing)
        window.focusEditor = () => {
            this.editorInput.focus();
        };

        // Clear event logs (for testing)
        window.clearEventLogs = () => {
            this.eventLogger.clear();
        };
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.editor = new CodeFlowEditor();
});

export default CodeFlowEditor;
