/**
 * Event Logger
 * Manages logging of keyboard events to the dashboard
 */

class EventLogger {
    constructor(logListElement) {
        this.logList = logListElement;
        this.eventLogs = [];
        this.maxLogs = 100;

        // Event counters
        this.counters = {
            keydown: 0,
            keyup: 0,
            input: 0,
            composition: 0,
            action: 0
        };

        // Counter elements
        this.counterElements = {
            keydown: document.getElementById('keydown-count'),
            input: document.getElementById('input-count'),
            action: document.getElementById('action-count')
        };

        this.hasEmptyState = true;
    }

    /**
     * Format timestamp
     */
    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            fractionalSecondDigits: 3
        });
    }

    /**
     * Remove empty state placeholder
     */
    removeEmptyState() {
        if (this.hasEmptyState) {
            const emptyState = this.logList.querySelector('.empty-state');
            if (emptyState) {
                emptyState.remove();
            }
            this.hasEmptyState = false;
        }
    }

    /**
     * Create a log entry element
     */
    createLogEntry(type, data) {
        const entry = document.createElement('div');
        entry.className = `event-log-entry ${type}`;
        entry.setAttribute('data-test-id', 'event-log-entry');

        const time = this.formatTime(new Date());

        let detailsHtml = '';
        let modifiersHtml = '';

        if (type === 'action') {
            detailsHtml = `<span>Action: <code>${data.action}</code></span>`;
        } else {
            if (data.key) {
                detailsHtml += `<span>Key: <code>${data.key}</code></span>`;
            }
            if (data.code) {
                detailsHtml += `<span>Code: <code>${data.code}</code></span>`;
            }
            if (data.data !== undefined) {
                detailsHtml += `<span>Data: <code>${data.data || '(empty)'}</code></span>`;
            }

            if (data.modifiers) {
                modifiersHtml = `
          <div class="entry-modifiers">
            <span class="modifier ${data.modifiers.ctrl ? 'active' : ''}">Ctrl</span>
            <span class="modifier ${data.modifiers.shift ? 'active' : ''}">Shift</span>
            <span class="modifier ${data.modifiers.alt ? 'active' : ''}">Alt</span>
            <span class="modifier ${data.modifiers.meta ? 'active' : ''}">Meta</span>
          </div>
        `;
            }
        }

        entry.innerHTML = `
      <div class="entry-header">
        <span class="entry-type ${type}">${type}</span>
        <span class="entry-time">${time}</span>
      </div>
      <div class="entry-details">${detailsHtml}</div>
      ${modifiersHtml}
    `;

        return entry;
    }

    /**
     * Add a log entry
     */
    addLogEntry(type, data) {
        this.removeEmptyState();

        const entry = this.createLogEntry(type, data);

        // Add to DOM at the top
        this.logList.insertBefore(entry, this.logList.firstChild);

        // Store in event logs
        this.eventLogs.unshift({
            type,
            data,
            timestamp: Date.now()
        });

        // Limit stored logs
        if (this.eventLogs.length > this.maxLogs) {
            this.eventLogs.pop();
            const lastChild = this.logList.lastElementChild;
            if (lastChild) {
                lastChild.remove();
            }
        }

        // Update counters
        this.updateCounter(type);
    }

    /**
     * Update event counter
     */
    updateCounter(type) {
        if (type === 'keyup') {
            // Don't count keyup separately, combine with keydown
            return;
        }

        this.counters[type] = (this.counters[type] || 0) + 1;

        if (this.counterElements[type]) {
            this.counterElements[type].textContent = this.counters[type];
            this.counterElements[type].classList.add('updated');
            setTimeout(() => {
                this.counterElements[type].classList.remove('updated');
            }, 200);
        }
    }

    /**
     * Log a keydown event
     */
    logKeydown(event) {
        this.addLogEntry('keydown', {
            key: event.key,
            code: event.code,
            modifiers: {
                ctrl: event.ctrlKey,
                shift: event.shiftKey,
                alt: event.altKey,
                meta: event.metaKey
            }
        });
    }

    /**
     * Log a keyup event
     */
    logKeyup(event) {
        this.addLogEntry('keyup', {
            key: event.key,
            code: event.code,
            modifiers: {
                ctrl: event.ctrlKey,
                shift: event.shiftKey,
                alt: event.altKey,
                meta: event.metaKey
            }
        });
    }

    /**
     * Log an input event
     */
    logInput(event) {
        this.addLogEntry('input', {
            data: event.data,
            inputType: event.inputType
        });
    }

    /**
     * Log composition events
     */
    logComposition(event, type) {
        this.addLogEntry('composition', {
            compositionType: type,
            data: event.data
        });
    }

    /**
     * Log an action (shortcut triggered)
     */
    logAction(action) {
        this.addLogEntry('action', {
            action
        });
    }

    /**
     * Clear all logs
     */
    clear() {
        this.eventLogs = [];
        this.logList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <p>Start typing to see events...</p>
      </div>
    `;
        this.hasEmptyState = true;

        // Reset counters
        Object.keys(this.counters).forEach(key => {
            this.counters[key] = 0;
        });

        Object.values(this.counterElements).forEach(el => {
            if (el) el.textContent = '0';
        });
    }

    /**
     * Get all event logs (for verification)
     */
    getLogs() {
        return this.eventLogs;
    }

    /**
     * Get event count by type
     */
    getEventCount(type) {
        return this.counters[type] || 0;
    }
}

export default EventLogger;

// createLogEntry with type badge and timestamp

// live counters for keydown, input and action events
