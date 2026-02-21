/**
 * Debounce Utility
 * Creates a debounced function that delays execution
 */

function debounce(func, wait) {
    let timeout;

    const debounced = function (...args) {
        const later = () => {
            timeout = null;
            func.apply(this, args);
        };

        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };

    debounced.cancel = function () {
        clearTimeout(timeout);
        timeout = null;
    };

    return debounced;
}

/**
 * Throttle Utility
 * Creates a throttled function that only executes at most once per wait period
 */
function throttle(func, wait) {
    let lastTime = 0;
    let timeout;

    return function (...args) {
        const now = Date.now();
        const remaining = wait - (now - lastTime);

        if (remaining <= 0 || remaining > wait) {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
            lastTime = now;
            func.apply(this, args);
        } else if (!timeout) {
            timeout = setTimeout(() => {
                lastTime = Date.now();
                timeout = null;
                func.apply(this, args);
            }, remaining);
        }
    };
}

export { debounce, throttle };
