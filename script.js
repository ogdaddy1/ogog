let workSeconds = parseInt(localStorage.getItem('workSeconds')) || 0;
let earnedSeconds = parseInt(localStorage.getItem('earnedSeconds')) || 0;
let sessionLogs = JSON.parse(localStorage.getItem('sessionLogs')) || [];

let workTimer = null;
let uiUpdateTimer = null;
let workRunning = false;
let workFraction = 0;
const COST_PER_SECOND = 1 / 60;

function saveAll() {
  localStorage.setItem('workSeconds', workSeconds);
  localStorage.setItem('earnedSeconds', earnedSeconds);
  localStorage.setItem('sessionLogs', JSON.stringify(sessionLogs));
}

function addLogEntry(text) {
  const timestamp = new Date().toLocaleString();
  sessionLogs.unshift(`[${timestamp}] ${text}`);
  if (sessionLogs.length > 100) sessionLogs.pop();
  saveAll();
  renderLogs();
}

function renderLogs() {
  document.getElementById('logContainer').innerText = sessionLogs.join("\n");
}

function formatTime(totalSec) {
  let mins = Math.floor(totalSec / 60);
  let secs = totalSec % 60;
  return \`\${mins}:\${secs.toString().padStart(2,'0')}\`;
}

function updateUI() {
  document.getElementById('workTimeDisplay').innerText = formatTime(workSeconds);
  let totalEarnedMinutes = earnedSeconds / 60;
  document.getElementById('earnedMinutes').innerText = totalEarnedMinutes.toFixed(2);
  document.getElementById('ebayDollars').innerText = totalEarnedMinutes.toFixed(2);
  updateSpendSlider();
  saveAll();
}

function startWorkTimer() {
  if (workRunning) return;
  workTimer = setInterval(() => {
    workSeconds++;
    workFraction = 0;
  }, 1000);
  uiUpdateTimer = setInterval(() => {
    workFraction += 0.1;
    if (workFraction > 1) workFraction = 1;
    updateUI();
  }, 100);
  workRunning = true;
  updateUI(); // ensure UI reflects immediately
}

function pauseWorkTimer() {
  clearInterval(workTimer);
  clearInterval(uiUpdateTimer);
  workRunning = false;
  saveAll();
}

function endWorkSession() {
  if (workSeconds > 0) {
    let earnedThisSession = Math.floor(workSeconds / 60) * 60;
    earnedSeconds += earnedThisSession;
    addLogEntry(\`Work session ended: \${formatTime(workSeconds)} — Earned \${earnedThisSession / 60} minutes\`);
    workSeconds = 0;
    workFraction = 0;
    clearInterval(workTimer);
    clearInterval(uiUpdateTimer);
    workRunning = false;
    updateUI();
  }
}

function updateSpendSlider() {
  const slider = document.getElementById('spendSlider');
  const spendDisplay = document.getElementById('spendSecondsDisplay');
  const spendCost = document.getElementById('spendCost');
  slider.max = Math.floor(earnedSeconds / 60);
  spendDisplay.innerText = slider.value;
  spendCost.innerText = (slider.value * COST_PER_SECOND).toFixed(2);
}

document.getElementById('spendSlider').addEventListener('input', updateSpendSlider);

function spendReward() {
  const slider = document.getElementById('spendSlider');
  let toSpend = parseInt(slider.value);
  if (toSpend <= 0 || toSpend * 60 > earnedSeconds) return;
  earnedSeconds -= toSpend * 60;
  addLogEntry(\`Spent \${toSpend} min ($\${(toSpend * COST_PER_SECOND).toFixed(2)})\`);
  updateUI();
}

window.onload = () => {
  renderLogs();
  updateUI();
};