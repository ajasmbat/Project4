// Array of random text paragraphs for content randomization
const paragraphs = [
    "The quick brown fox jumps over the lazy dog near the riverbank while the sun sets behind the mountains casting a golden glow across the valley below.",
    "Programming is the art of telling a computer what to do through a set of instructions written in a language it can understand and execute efficiently.",
    "JavaScript is a versatile programming language that powers the interactive elements of most websites and has become essential for modern web development.",
    "Practice makes perfect when it comes to typing speed and accuracy so keep challenging yourself with new texts and tracking your improvement over time.",
    "The ocean waves crashed against the rocky shore as seagulls circled overhead and the salty breeze carried the scent of adventure across the sandy beach."
];

// DOM element references
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextEl = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorsDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

// Timer state variables
let timerRunning = false;
let timerInterval = null;
let minutes = 0;
let seconds = 0;
let hundredths = 0;

// Error tracking
let errorCount = 0;

// Countdown state
let countdownRunning = false;

// Audio context for keyboard sound effects
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Play a subtle "click" sound on correct key presses
function playClickSound() {
    let oscillator = audioCtx.createOscillator(); // Creates Sound Wave
    let gainNode = audioCtx.createGain(); // Controls The Volume Of The Sound
    oscillator.connect(gainNode); // Connets gainNode
    gainNode.connect(audioCtx.destination); // Routes sound output to speakers
    oscillator.type = "sine"; // smooth tone
    oscillator.frequency.value = 800; // pitch to high tone
    gainNode.gain.value = 0.1; // start at 10%
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08); // fade to 0
    oscillator.start(audioCtx.currentTime); 
    oscillator.stop(audioCtx.currentTime + 0.08); //stop after 8 seconds
}

// Play a "buzz" sound on error key presses
function playBuzzSound() {
    let oscillator = audioCtx.createOscillator();
    let gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = "square";
    oscillator.frequency.value = 150;
    gainNode.gain.value = 0.15;
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.2);
}

// Set a random paragraph on load
let originText = paragraphs[Math.floor(Math.random() * paragraphs.length)];
originTextEl.textContent = originText;

// Lock the textarea until countdown completes
testArea.disabled = true;

// Load and display saved scores on page load
displayScores();

// Run a 3-2-1-Start! countdown then unlock the textarea
function startCountdown() {
    if (countdownRunning) return;
    countdownRunning = true;
    testArea.disabled = true;

    originTextEl.textContent = "3";

    setTimeout(function () {
        originTextEl.textContent = "2";
    }, 1000);

    setTimeout(function () {
        originTextEl.textContent = "1";
    }, 2000);

    setTimeout(function () {
        originTextEl.textContent = "Start!";
    }, 3000);

    setTimeout(function () {
        originTextEl.textContent = originText;
        testArea.disabled = false;
        testArea.focus();
        countdownRunning = false;
    }, 4000);
}

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(num) {
    return num < 10 ? "0" + num : num;
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    hundredths++;
    if (hundredths >= 100) {
        hundredths = 0;
        seconds++;
    }
    if (seconds >= 60) {
        seconds = 0;
        minutes++;
    }
    theTimer.textContent = leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}

// Start the timer:
function startTimer() {
    if (!timerRunning) {
        timerRunning = true;
        timerInterval = setInterval(runTimer, 10);
    }
}

// Stop the timer:
function stopTimer() {
    clearInterval(timerInterval);
    timerRunning = false;
}

// Calculate total elapsed time in seconds
function getTotalSeconds() {
    return minutes * 60 + seconds + hundredths / 100;
}

// Calculate WPM: (Total Characters / 5) / (Total Seconds / 60)
function calculateWPM() {
    let totalSeconds = getTotalSeconds();
    if (totalSeconds === 0) return 0;
    let totalChars = testArea.value.length;
    let wpm = (totalChars / 5) / (totalSeconds / 60);
    return Math.round(wpm);
}

// Match the text entered with the provided text on the page:
function matchText() {
    let inputText = testArea.value;
    let originSubstring = originText.substring(0, inputText.length);

    if (inputText.length === 0) {
        // No input yet, reset border to default grey
        testWrapper.style.borderColor = "grey";
    } else if (inputText === originText) {
        // Test completed successfully - green border
        testWrapper.style.borderColor = "green";
        playClickSound();
        stopTimer();
        // Update WPM one final time
        wpmDisplay.textContent = calculateWPM();
        // Save the score
        saveScore();
    } else if (inputText === originSubstring) {
        // Currently matching - blue border
        testWrapper.style.borderColor = "blue";
        playClickSound();
    } else {
        // Mismatch detected - orange/red border
        testWrapper.style.borderColor = "orange";
        playBuzzSound();
        errorCount++;
        errorsDisplay.textContent = errorCount;
    }

    // Update WPM while typing (only if timer is running)
    if (timerRunning) {
        wpmDisplay.textContent = calculateWPM();
    }
}

// Save score to localStorage
function saveScore() {
    let totalSeconds = getTotalSeconds();
    let timeString = theTimer.textContent;
    let scores = JSON.parse(localStorage.getItem("typingScores")) || [];

    scores.push({ time: totalSeconds, display: timeString, wpm: calculateWPM() });

    // Sort by fastest time (ascending)
    scores.sort(function (a, b) {
        return a.time - b.time;
    });

    // Keep only top 3
    scores = scores.slice(0, 3);

    localStorage.setItem("typingScores", JSON.stringify(scores));
    displayScores();
}

// Display top 3 scores from localStorage
function displayScores() {
    let scores = JSON.parse(localStorage.getItem("typingScores")) || [];
    let items = scoreList.querySelectorAll("li");

    for (let i = 0; i < items.length; i++) {
        if (scores[i]) {
            items[i].textContent = scores[i].display + " (" + scores[i].wpm + " WPM)";
        } else {
            items[i].textContent = "---";
        }
    }
}

// Reset everything:
function resetAll() {
    // Stop the timer
    stopTimer();

    // Reset timer values
    minutes = 0;
    seconds = 0;
    hundredths = 0;
    theTimer.textContent = "00:00:00";

    // Clear the text area
    testArea.value = "";

    // Reset border color
    testWrapper.style.borderColor = "grey";

    // Reset error count and WPM
    errorCount = 0;
    errorsDisplay.textContent = "0";
    wpmDisplay.textContent = "0";

    // Pick a new random paragraph
    originText = paragraphs[Math.floor(Math.random() * paragraphs.length)];
    originTextEl.textContent = originText;

    // Run countdown before unlocking
    startCountdown();
}

// Run the initial countdown on page load
startCountdown();

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("keydown", function () {
    startTimer();
});

testArea.addEventListener("input", function () {
    matchText();
});

resetButton.addEventListener("click", function () {
    resetAll();
});
