// DIGITAL CLOCK

function updateClock() {
    const now = new Date();

    document.getElementById("digitalClock").textContent =
        now.toLocaleTimeString("en-GB");

    document.getElementById("todayDate").textContent =
        now.toDateString();
}

updateClock();
setInterval(updateClock, 1000);


// COUNTDOWN TIMER

const hoursInput = document.getElementById("hours");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");

const timerDisplay = document.getElementById("timerDisplay");
const timerMessage = document.getElementById("timerMessage");

let remainingTime = 0;
let timerInterval = null;
let endTime = 0;
let timerState = "idle";

function formatTime(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    return [h, m, s]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
}

function showTimer() {
    timerDisplay.textContent = formatTime(remainingTime);
}

function getInputTime() {
    const h = Number(hoursInput.value);
    const m = Number(minutesInput.value);
    const s = Number(secondsInput.value);

    if (
        !Number.isInteger(h) ||
        !Number.isInteger(m) ||
        !Number.isInteger(s) ||
        h < 0 || h > 99 ||
        m < 0 || m > 59 ||
        s < 0 || s > 59
    ) {
        timerMessage.textContent = "Please enter valid time values.";
        return null;
    }

    return h * 3600 + m * 60 + s;
}

function playSound() {
    try {
        const audio = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.frequency.value = 880;
        gain.gain.value = 0.15;

        oscillator.start();

        setTimeout(() => {
            oscillator.stop();
            audio.close();
        }, 1000);
    } catch (error) {
        console.log("Sound is unavailable.");
    }
}

function finishTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    remainingTime = 0;
    timerState = "finished";

    showTimer();
    timerMessage.textContent = "🎉 Time is up! Great job!";
    playSound();
}

function tickTimer() {
    remainingTime = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );

    showTimer();

    if (remainingTime <= 0) {
        finishTimer();
    }
}

function startTimer() {
    if (timerState === "running") return;

    if (timerState === "idle" || timerState === "finished") {
        const inputTime = getInputTime();

        if (inputTime === null) return;

        if (inputTime <= 0) {
            timerMessage.textContent = "Please set a time first!";
            return;
        }

        remainingTime = inputTime;
    }

    runTimer();
}

function runTimer() {
    if (remainingTime <= 0) return;

    clearInterval(timerInterval);

    timerState = "running";
    timerMessage.textContent = "⏳ Timer is running...";

    endTime = Date.now() + remainingTime * 1000;

    tickTimer();

    if (remainingTime > 0) {
        timerInterval = setInterval(tickTimer, 200);
    }
}

function pauseTimer() {
    if (timerState !== "running") return;

    tickTimer();

    if (timerState !== "running") return;

    clearInterval(timerInterval);
    timerInterval = null;

    timerState = "paused";
    timerMessage.textContent = "Timer paused.";
}

function resumeTimer() {
    if (timerState !== "paused") {
        timerMessage.textContent = "Pause the timer before resuming.";
        return;
    }

    runTimer();
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;

    remainingTime = 0;
    timerState = "idle";

    hoursInput.value = 0;
    minutesInput.value = 5;
    secondsInput.value = 0;

    timerDisplay.textContent = "00:05:00";
    timerMessage.textContent = "Timer reset. Ready to start?";
}

document.getElementById("startBtn").addEventListener("click", startTimer);
document.getElementById("pauseBtn").addEventListener("click", pauseTimer);
document.getElementById("resumeBtn").addEventListener("click", resumeTimer);
document.getElementById("resetBtn").addEventListener("click", resetTimer);


// QUICK PRESET BUTTONS

document.querySelectorAll(".presets button").forEach(button => {
    button.addEventListener("click", () => {
        clearInterval(timerInterval);
        timerInterval = null;

        const value = Number(button.dataset.minutes);

        hoursInput.value = 0;
        minutesInput.value = value;
        secondsInput.value = 0;

        remainingTime = value * 60;
        timerState = "idle";

        showTimer();
        timerMessage.textContent = value + " minute timer selected.";
    });
});

showTimer();


// STOPWATCH

let stopwatchSeconds = 0;
let stopwatchInterval = null;
let stopwatchRunning = false;

const stopwatchDisplay =
    document.getElementById("stopwatchDisplay");

const swMessage = document.getElementById("swMessage");

function updateStopwatch() {
    stopwatchDisplay.textContent = formatTime(stopwatchSeconds);
}

document.getElementById("swStart").addEventListener("click", () => {
    if (stopwatchRunning) return;

    stopwatchRunning = true;
    swMessage.textContent = "⏱️ Stopwatch is running...";

    stopwatchInterval = setInterval(() => {
        stopwatchSeconds++;
        updateStopwatch();
    }, 1000);
});

document.getElementById("swPause").addEventListener("click", () => {
    if (!stopwatchRunning) return;

    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    stopwatchRunning = false;

    swMessage.textContent = "Stopwatch paused.";
});

document.getElementById("swReset").addEventListener("click", () => {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
    stopwatchRunning = false;
    stopwatchSeconds = 0;

    updateStopwatch();
    swMessage.textContent = "Stopwatch reset.";
});

updateStopwatch();