class PomodoroTimer {
    constructor() {
        this.modes = {
            pomodoro: { time: 25 * 60, color: '#ff6b6b' },
            shortBreak: { time: 5 * 60, color: '#4ecdc4' },
            longBreak: { time: 15 * 60, color: '#45b7d1' }
        };
        this.currentMode = 'pomodoro';
        this.timeLeft = this.modes.pomodoro.time;
        this.isRunning = false;
        this.timerId = null;
        this.completedPomodoros = parseInt(localStorage.getItem('completed')) || 0;
        this.totalFocusMinutes = parseInt(localStorage.getItem('focusMinutes')) || 0;

        this.initElements();
        this.initEventListeners();
        this.updateDisplay();
        this.updateStats();
        this.setProgress(1);
    }

    initElements() {
        this.timerDisplay = document.querySelector('.timer-display');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressFill = document.querySelector('.progress-ring-fill');
        this.modeBtns = document.querySelectorAll('.mode-btn');
        this.completedCount = document.getElementById('completedCount');
        this.totalFocusTime = document.getElementById('totalFocusTime');
        this.alarmSound = document.getElementById('alarmSound');
    }

    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());

        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });
    }

    start() {
        this.isRunning = true;
        this.startBtn.style.display = 'none';
        this.pauseBtn.style.display = 'inline-block';

        this.timerId = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            this.setProgress(this.timeLeft / this.modes[this.currentMode].time);

            if (this.timeLeft <= 0) {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        this.isRunning = false;
        clearInterval(this.timerId);
        this.startBtn.style.display = 'inline-block';
        this.pauseBtn.style.display = 'none';
    }

    reset() {
        this.pause();
        this.timeLeft = this.modes[this.currentMode].time;
        this.updateDisplay();
        this.setProgress(1);
    }

    complete() {
        this.pause();
        this.alarmSound.play().catch(() => {});

        if (this.currentMode === 'pomodoro') {
            this.completedPomodoros++;
            this.totalFocusMinutes += 25;
            localStorage.setItem('completed', this.completedPomodoros);
            localStorage.setItem('focusMinutes', this.totalFocusMinutes);
            this.updateStats();
        }

        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('番茄钟', {
                body: this.currentMode === 'pomodoro' ? '专注时间结束，休息一下吧！' : '休息结束，开始专注！',
                icon: 'https://cdn-icons-png.flaticon.com/512/3209/3209964.png'
            });
        }
    }

    switchMode(mode) {
        this.currentMode = mode;
        this.timeLeft = this.modes[mode].time;

        this.modeBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === mode));
        document.querySelector('.progress-ring-fill').style.stroke = this.modes[mode].color;

        this.reset();
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.title = `${this.timerDisplay.textContent} - 番茄钟`;
    }

    setProgress(percent) {
        const circumference = 2 * Math.PI * 54;
        this.progressFill.style.strokeDasharray = `${circumference} ${circumference}`;
        this.progressFill.style.strokeDashoffset = circumference * (1 - percent);
    }

    updateStats() {
        this.completedCount.textContent = this.completedPomodoros;
        this.totalFocusTime.textContent = this.totalFocusMinutes;
    }
}

if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

new PomodoroTimer();
