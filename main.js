const modes = {
  classic: {
    name: 'Classic 100',
    icon: '🎯',
    range: [1, 100],
    attempts: 7,
    description: 'Der traditionelle Zahlenrausch: knacke die Zahl zwischen 1 und 100 in nur sieben Versuchen.',
    perks: ['Heiß/Kalt Hinweise', 'Combo-Bonus bei Serie', 'Entspannter Flow'],
    specialRules: 'Jeder Versuch zählt. Tipp abgeben, Feedback lesen, smarter werden.',
  },
  expert: {
    name: 'Expert 500',
    icon: '🧠',
    range: [1, 500],
    attempts: 10,
    description: 'Größere Range, mehr Mindgames. Tüftle dich zum Sieg durch 500 mögliche Zahlen.',
    perks: ['Analysemodus aktiviert', 'Bonus-Hinweise bei großen Sprüngen', 'Belohnung für Präzision'],
    specialRules: 'Bleib cool: Nach jedem Tipp bekommst du zusätzliche Range-Hints.',
  },
  turbo: {
    name: 'Turbo Timer',
    icon: '⏱️',
    range: [1, 150],
    attempts: 6,
    timeLimit: 45,
    description: 'Die Uhr tickt! Errate die Zahl, bevor der Countdown auf Null läuft.',
    perks: ['Countdown-Boost', 'Letzte-Chance-Attempt', 'Spezielle Turbo-Meldungen'],
    specialRules: 'Bei 10 Sekunden Restzeit vibriert das Panel. Keine Zeit zum Grübeln!',
  },
  zen: {
    name: 'Zen Stream',
    icon: '🧘',
    range: [1, 120],
    attempts: Infinity,
    description: 'Chill-Modus ohne Versuchslimit. Trainiere dein Bauchgefühl und perfektioniere die Trefferquote.',
    perks: ['Unendliche Versuche', 'Punktzahl basiert auf Effizienz', 'Beruhigende Visuals'],
    specialRules: 'Je weniger Versuche du brauchst, desto höher dein Zen-Score.',
  },
  chaos: {
    name: 'Chaos Shift',
    icon: '🌪️',
    range: [1, 200],
    attempts: 8,
    timeLimit: 60,
    description: 'Nach jedem Tipp verschiebt sich der mögliche Zahlenbereich näher an die Wahrheit.',
    perks: ['Dynamischer Range-Shrink', 'Bonus bei schnellen Treffern', 'Spezialeffekte bei knappen Tipps'],
    specialRules: 'Triff daneben und der Bereich schrumpft – bleib flexibel!',
    modifiers: { shrinkWindow: true, shrinkStep: 12 },
  },
  duel: {
    name: 'Mind Duel',
    icon: '⚔️',
    range: [1, 220],
    attempts: 9,
    description: 'Highscore-Jäger aufgepasst: Ziel ist es, so wenig Abweichung wie möglich aufzubauen.',
    perks: ['Präzisionswertung', 'Temperaturanzeige in fünf Stufen', 'Extra Punkte bei Serien'],
    specialRules: 'Nach jedem Spiel bekommst du eine Präzisionswertung für deine Session.',
    modifiers: { scoreTracking: true },
  },
};

const state = {
  currentModeKey: null,
  secretNumber: null,
  attemptsLeft: 0,
  totalAttempts: 0,
  history: [],
  timer: null,
  timeRemaining: null,
  currentRange: null,
  streak: Number(localStorage.getItem('ng-best-streak-current')) || 0,
  bestStreak: Number(localStorage.getItem('ng-best-streak')) || 0,
  sessionGames: Number(localStorage.getItem('ng-session-games')) || 0,
  precisionScore: Number(localStorage.getItem('ng-precision-score')) || 0,
};

const elements = {
  modeGrid: document.getElementById('modeGrid'),
  gamePanel: document.getElementById('gamePanel'),
  modeTitle: document.getElementById('modeTitle'),
  modeDescription: document.getElementById('modeDescription'),
  specialRules: document.getElementById('specialRules'),
  rangeInfo: document.getElementById('rangeInfo'),
  attemptInfo: document.getElementById('attemptInfo'),
  timerInfo: document.getElementById('timerInfo'),
  guessInput: document.getElementById('guessInput'),
  guessBtn: document.getElementById('guessBtn'),
  giveUpBtn: document.getElementById('giveUpBtn'),
  feedback: document.getElementById('feedback'),
  progressBar: document.getElementById('progressBar'),
  attemptCounter: document.getElementById('attemptCounter'),
  changeMode: document.getElementById('changeMode'),
  secretRange: document.getElementById('secretRange'),
  lastGuess: document.getElementById('lastGuess'),
  heatHint: document.getElementById('heatHint'),
  history: document.getElementById('history'),
  modePerks: document.getElementById('modePerks'),
  currentStreak: document.getElementById('currentStreak'),
  sessionGames: document.getElementById('sessionGames'),
  bestStreak: document.getElementById('bestStreak'),
  winOverlay: document.getElementById('winOverlay'),
  winMessage: document.getElementById('winMessage'),
  playAgainBtn: document.getElementById('playAgainBtn'),
};

function init() {
  renderModeCards();
  updateSessionWidgets();
  registerEvents();
  updateHeatHintText(null);
}

function renderModeCards() {
  elements.modeGrid.innerHTML = '';
  Object.entries(modes).forEach(([key, mode], index) => {
    const card = document.createElement('button');
    card.className = 'group relative rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6 text-left shadow-xl transition-all duration-300 hover:-translate-y-2 hover:border-cyan-400/40 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950 fade-in';
    card.style.animationDelay = `${index * 0.07}s`;
    card.dataset.mode = key;

    card.innerHTML = `
      <div class="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-cyan-400/10 blur-2xl transition-opacity group-hover:opacity-100"></div>
      <div class="flex items-center gap-3">
        <span class="text-3xl">${mode.icon}</span>
        <div>
          <h3 class="text-xl font-semibold text-slate-100">${mode.name}</h3>
          <p class="text-sm text-slate-400">${mode.description}</p>
        </div>
      </div>
      <ul class="mt-4 space-y-2 text-sm text-slate-300">
        ${mode.perks
          .map(
            (perk) =>
              `<li class="flex items-center gap-2"><span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-200">★</span><span>${perk}</span></li>`
          )
          .join('')}
      </ul>
      <div class="mt-5 flex items-center justify-between text-xs uppercase tracking-widest text-slate-400">
        <span>${mode.range[0]} – ${mode.range[1]}</span>
        <span>${mode.attempts === Infinity ? '∞ Versuche' : `${mode.attempts} Versuche`}</span>
      </div>
    `;

    card.addEventListener('click', () => startMode(key));
    elements.modeGrid.appendChild(card);
  });
}

function registerEvents() {
  elements.guessBtn.addEventListener('click', handleGuess);
  elements.giveUpBtn.addEventListener('click', () => endGame(false, 'Aufgegeben'));
  elements.changeMode.addEventListener('click', resetToModeSelection);
  elements.playAgainBtn.addEventListener('click', () => {
    toggleWinOverlay(false);
    if (state.currentModeKey) {
      startMode(state.currentModeKey);
    }
  });
  elements.guessInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleGuess();
    }
  });
}

function startMode(modeKey) {
  const mode = modes[modeKey];
  state.currentModeKey = modeKey;
  state.secretNumber = randomInt(mode.range[0], mode.range[1]);
  state.attemptsLeft = mode.attempts;
  state.totalAttempts = mode.attempts;
  state.history = [];
  state.timeRemaining = mode.timeLimit || null;
  state.currentRange = { min: mode.range[0], max: mode.range[1] };
  if (mode.modifiers?.scoreTracking) {
    state.precisionScore = 0;
    localStorage.setItem('ng-precision-score', state.precisionScore);
  }
  clearTimer();

  updateModeUI(mode);
  toggleGamePanel(true);
  updateHistory();
  updateFeedback('Der Code ist gesetzt. Lass uns raten!');
  updateHeatHintText(null);
  updateStatsWidgets();
  focusGuessInput();

  if (mode.timeLimit) {
    startTimer(mode.timeLimit);
  }
}

function focusGuessInput() {
  requestAnimationFrame(() => {
    elements.guessInput.value = '';
    elements.guessInput.focus();
  });
}

function updateModeUI(mode) {
  elements.modeTitle.textContent = mode.name;
  elements.modeDescription.textContent = mode.description;
  elements.specialRules.textContent = mode.specialRules || '';
  elements.rangeInfo.textContent = `${state.currentRange.min} – ${state.currentRange.max}`;
  elements.attemptInfo.textContent = mode.attempts === Infinity ? 'Unendlich' : `${mode.attempts}`;
  elements.timerInfo.textContent = mode.timeLimit ? `${mode.timeLimit} s` : 'Kein Timer';
  elements.secretRange.textContent = `${mode.range[0]} – ${mode.range[1]}`;
  elements.lastGuess.textContent = '–';
  elements.modePerks.innerHTML = mode.perks
    .map((perk) => `<li>${perk}</li>`)
    .join('');
  elements.currentStreak.textContent = state.streak;
  updateProgressBar();
}

function handleGuess() {
  if (!state.currentModeKey) return;
  const mode = modes[state.currentModeKey];
  const rawValue = elements.guessInput.value.trim();
  if (rawValue === '') {
    showInputError('Gib erst eine Zahl ein.');
    return;
  }
  const guessValue = Number(rawValue);
  if (!Number.isFinite(guessValue)) {
    showInputError('Nur echte Zahlen bitte!');
    return;
  }
  if (guessValue < state.currentRange.min || guessValue > state.currentRange.max) {
    showInputError(`Nur Werte von ${state.currentRange.min} bis ${state.currentRange.max}.`);
    return;
  }

  elements.guessInput.value = '';
  elements.lastGuess.textContent = guessValue;

  const difference = Math.abs(guessValue - state.secretNumber);
  const status = guessValue === state.secretNumber ? 'win' : guessValue > state.secretNumber ? 'high' : 'low';

  if (mode.attempts !== Infinity) {
    state.attemptsLeft -= 1;
  }
  state.history.unshift({ value: guessValue, status, difference, remaining: state.attemptsLeft });
  updateHistory();
  updateProgressBar();
  updateHeatHintText(difference);

  if (status === 'win') {
    handleWin(mode);
    return;
  }

  if (mode.attempts !== Infinity && state.attemptsLeft <= 0) {
    endGame(false, 'Versuche aufgebraucht');
    return;
  }

  if (mode.modifiers?.shrinkWindow) {
    const shrinkValue = mode.modifiers.shrinkStep;
    const newMin = Math.max(state.currentRange.min, state.secretNumber - shrinkValue);
    const newMax = Math.min(state.currentRange.max, state.secretNumber + shrinkValue);
    state.currentRange = { min: newMin, max: newMax };
    updateRangeInfo();
  }

  if (mode.modifiers?.scoreTracking) {
    const penalty = difference;
    state.precisionScore += penalty;
    localStorage.setItem('ng-precision-score', state.precisionScore);
  }

  if (mode.timeLimit && state.timeRemaining <= 0) {
    endGame(false, 'Zeit abgelaufen');
    return;
  }

  const directionText = status === 'high' ? 'zu hoch' : 'zu niedrig';
  updateFeedback(`Fast! Dein Tipp war <span class="text-cyan-300">${directionText}</span>.`, 'info');
  if (mode.modifiers?.scoreTracking) {
    addHistoryBadge('Präzision', `+${difference} Differenzpunkte`);
  }
}

function handleWin(mode) {
  endGame(true);
  state.streak += 1;
  state.sessionGames += 1;
  if (state.streak > state.bestStreak) {
    state.bestStreak = state.streak;
  }
  updateStatsWidgets();
  toggleWinOverlay(true, mode);
  if (mode.modifiers?.scoreTracking) {
    const efficiency = Math.max(1, state.history.length);
    const efficiencyScore = Math.round((1000 / (state.precisionScore + efficiency)) * 10) / 10;
    elements.winMessage.innerHTML += `<br /><span class="text-cyan-200 text-sm">Präzisionswertung: ${efficiencyScore}</span>`;
  }
  spawnConfetti();
}

function endGame(won, reason = '') {
  clearTimer();
  const mode = modes[state.currentModeKey];
  if (won) {
    updateFeedback('<span class="text-lime-300">Perfekt! Du hast die geheime Zahl geknackt.</span>', 'success');
  } else {
    const reveal = mode ? `Die Zahl war <span class="font-semibold text-pink-300">${state.secretNumber}</span>.` : '';
    updateFeedback(`Game over – ${reason}. ${reveal}`, 'error');
    state.streak = 0;
    state.sessionGames += 1;
    toggleWinOverlay(false);
  }
  updateStatsWidgets();
  disableInput(true);
}

function updateStatsWidgets() {
  elements.currentStreak.textContent = state.streak;
  elements.sessionGames.textContent = `${state.sessionGames} ${state.sessionGames === 1 ? 'Spiel' : 'Spiele'}`;
  elements.bestStreak.textContent = `Beste Serie: ${state.bestStreak}`;
  localStorage.setItem('ng-best-streak', state.bestStreak);
  localStorage.setItem('ng-best-streak-current', state.streak);
  localStorage.setItem('ng-session-games', state.sessionGames);
}

function disableInput(disabled) {
  elements.guessInput.disabled = disabled;
  elements.guessBtn.disabled = disabled;
  elements.guessBtn.classList.toggle('opacity-50', disabled);
}

function updateFeedback(message, variant) {
  elements.feedback.innerHTML = message;
  elements.feedback.className = 'min-h-[72px] text-lg font-medium text-center flex items-center justify-center pop-in';
  if (variant === 'error') {
    elements.feedback.classList.add('text-pink-300');
  } else if (variant === 'success') {
    elements.feedback.classList.add('text-lime-300');
  } else {
    elements.feedback.classList.add('text-slate-200');
  }
}

function showInputError(message) {
  updateFeedback(message, 'error');
  elements.guessInput.classList.add('ring-2', 'ring-pink-400', 'animate-wiggle');
  setTimeout(() => {
    elements.guessInput.classList.remove('ring-2', 'ring-pink-400', 'animate-wiggle');
  }, 600);
}

function updateProgressBar() {
  const mode = modes[state.currentModeKey];
  if (!mode) return;
  let width = 0;
  if (mode.attempts === Infinity) {
    const attemptsUsed = state.history.length;
    width = Math.min(100, attemptsUsed * 8);
    elements.attemptCounter.textContent = `${attemptsUsed} Versuche`;
  } else {
    const used = mode.attempts - state.attemptsLeft;
    width = Math.max(0, (used / mode.attempts) * 100);
    elements.attemptCounter.textContent = `${state.attemptsLeft} übrig`;
  }
  elements.progressBar.style.width = `${width}%`;
}

function updateHistory() {
  elements.history.innerHTML = '';
  if (!state.history.length) {
    elements.history.innerHTML = '<p class="text-slate-500 text-sm">Noch keine Versuche – leg los!</p>';
    return;
  }
  state.history.forEach((entry, index) => {
    const item = document.createElement('div');
    const badgeColor = entry.status === 'win' ? 'bg-lime-400/20 text-lime-200' : 'bg-cyan-400/10 text-cyan-200';
    const statusText = entry.status === 'win' ? 'Treffer' : entry.status === 'high' ? 'Zu hoch' : 'Zu niedrig';
    item.className = 'bg-slate-950/60 border border-white/5 rounded-2xl px-4 py-3 flex items-center justify-between gap-4 fade-in';
    item.style.animationDelay = `${index * 0.05}s`;
    item.innerHTML = `
      <div>
        <p class="text-sm text-slate-200">Versuch ${state.history.length - index}</p>
        <p class="text-lg font-semibold text-slate-100">${entry.value}</p>
      </div>
      <div class="text-right">
        <span class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs uppercase tracking-wide ${badgeColor}">
          ${statusText}
        </span>
        <p class="text-xs text-slate-400 mt-1">Δ ${entry.difference}</p>
      </div>
    `;
    elements.history.appendChild(item);
  });
}

function updateHeatHintText(diff) {
  if (diff === null) {
    elements.heatHint.textContent = 'Keine Daten';
    elements.heatHint.className = 'font-semibold text-slate-400';
    return;
  }
  let hint = '';
  let color = '';
  if (diff === 0) {
    hint = 'Perfekt!';
    color = 'text-lime-300';
  } else if (diff <= 2) {
    hint = '🔥 Glühend heiß';
    color = 'text-red-300';
  } else if (diff <= 6) {
    hint = '🌡️ Sehr warm';
    color = 'text-orange-300';
  } else if (diff <= 15) {
    hint = '🌤️ Lauwarm';
    color = 'text-amber-200';
  } else if (diff <= 30) {
    hint = '💧 Kühl';
    color = 'text-cyan-200';
  } else {
    hint = '❄️ Tiefgefroren';
    color = 'text-slate-200';
  }
  elements.heatHint.textContent = hint;
  elements.heatHint.className = `font-semibold ${color}`;
}

function updateRangeInfo() {
  elements.rangeInfo.textContent = `${state.currentRange.min} – ${state.currentRange.max}`;
  elements.secretRange.textContent = `${state.currentRange.min} – ${state.currentRange.max}`;
  addHistoryBadge('Chaos-Shift', `Neuer Bereich: ${state.currentRange.min} – ${state.currentRange.max}`);
}

function addHistoryBadge(title, text) {
  const badge = document.createElement('div');
  badge.className = 'bg-cyan-400/10 border border-cyan-400/40 text-cyan-200 text-xs rounded-2xl px-3 py-2 fade-in';
  badge.innerHTML = `<strong class="uppercase tracking-widest">${title}:</strong> ${text}`;
  elements.history.prepend(badge);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startTimer(seconds) {
  state.timeRemaining = seconds;
  updateTimerLabel();
  clearTimer();
  state.timer = setInterval(() => {
    state.timeRemaining -= 1;
    updateTimerLabel();
    if (state.timeRemaining === 10) {
      emphasizeTimer();
    }
    if (state.timeRemaining <= 0) {
      clearTimer();
      endGame(false, 'Zeit abgelaufen');
    }
  }, 1000);
}

function updateTimerLabel() {
  if (state.timeRemaining === null) return;
  elements.timerInfo.textContent = `${state.timeRemaining}s`;
}

function emphasizeTimer() {
  elements.timerInfo.classList.add('text-pink-300', 'font-semibold', 'animate-wiggle');
  setTimeout(() => elements.timerInfo.classList.remove('animate-wiggle'), 2000);
}

function clearTimer() {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  elements.timerInfo.classList.remove('text-pink-300', 'font-semibold');
}

function toggleGamePanel(show) {
  if (show) {
    elements.gamePanel.classList.remove('hidden');
    elements.gamePanel.classList.add('fade-in');
    disableInput(false);
  } else {
    elements.gamePanel.classList.add('hidden');
  }
}

function resetToModeSelection() {
  state.currentModeKey = null;
  toggleGamePanel(false);
  clearTimer();
  elements.feedback.innerHTML = '';
  state.currentRange = null;
}

function toggleWinOverlay(show, mode) {
  if (show) {
    elements.winMessage.innerHTML = `Du brauchtest ${state.history.length} Versuche im Modus <span class="text-cyan-200">${mode.name}</span>.`;
    elements.winOverlay.classList.remove('hidden');
    disableInput(true);
  } else {
    elements.winOverlay.classList.add('hidden');
  }
}

function spawnConfetti() {
  const overlay = elements.winOverlay;
  const container = document.createElement('div');
  container.className = 'confetti-container';
  const pieces = 40;
  for (let i = 0; i < pieces; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.9}s`;
    piece.style.background = Math.random() > 0.5 ? 'linear-gradient(135deg, #22d3ee, #a3e635)' : 'linear-gradient(135deg, #f472b6, #818cf8)';
    container.appendChild(piece);
  }
  overlay.appendChild(container);
  setTimeout(() => overlay.removeChild(container), 2500);
}

function updateSessionWidgets() {
  elements.sessionGames.textContent = `${state.sessionGames} ${state.sessionGames === 1 ? 'Spiel' : 'Spiele'}`;
  elements.bestStreak.textContent = `Beste Serie: ${state.bestStreak}`;
  elements.currentStreak.textContent = state.streak;
}

init();
