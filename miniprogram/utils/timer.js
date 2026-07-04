/**
 * miniprogram/utils/timer.js
 */
class Timer {
    constructor(options = {}) {
        this.duration = options.duration || 0;
        this.remaining = this.duration; // For countdown: remaining time; For stopwatch: elapsed time
        this.accumulated = 0;
        this.startTime = null;
        this.timerId = null;
        this.onTick = options.onTick || null;
        this.onEnd = options.onEnd || null;
        this.type = options.type || 'countdown'; // 'countdown' or 'stopwatch'
    }

    start() {
        if (this.timerId) return;
        this.startTime = Date.now();
        this.timerId = setInterval(() => {
            const now = Date.now();
            const delta = Math.floor((now - this.startTime) / 1000);

            if (this.type === 'countdown') {
                const totalElapsed = this.accumulated + delta;
                this.remaining = Math.max(0, this.duration - totalElapsed);
            } else {
                this.remaining = this.accumulated + delta;
            }

            if (this.onTick) this.onTick(this.remaining);

            if (this.type === 'countdown' && this.remaining <= 0) {
                this.stop();
                if (this.onEnd) this.onEnd();
            }
        }, 1000);
    }

    pause() {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
            const now = Date.now();
            const delta = Math.floor((now - this.startTime) / 1000);
            this.accumulated += delta;
        }
    }

    stop() {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
        this.accumulated = 0;
        this.startTime = null;
    }

    formatTime(seconds) {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) {
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
}

module.exports = Timer;
