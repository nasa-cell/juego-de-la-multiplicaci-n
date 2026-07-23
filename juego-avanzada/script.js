let gameState = {
    username: '',
    totalExercises: 10,
    digitsMultiplicando: 3,
    digitsMultiplicador: 2,
    currentExerciseIndex: 0,
    score: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    startTime: null,
    endTime: null,
    report: [],
    currentMultiplicando: 0,
    currentMultiplicador: 0,
    availableExercises: [],
    stepValues: []
};

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const soundPresets = {
    click: { freq: 460, type: 'triangle', duration: 0.08, volume: 0.28 },
    select: { freq: 620, type: 'sine', duration: 0.10, volume: 0.24 },
    success: { freq: 880, type: 'triangle', duration: 0.14, volume: 0.20 },
    error: { freq: 220, type: 'sawtooth', duration: 0.18, volume: 0.20 },
    focus: { freq: 520, type: 'square', duration: 0.06, volume: 0.12 }
};

const bgMusic = new Audio('../fondo de musica .mp3');
bgMusic.loop = true;
bgMusic.volume = 0.5;
bgMusic.preload = 'auto';
let bgMusicStarted = false;

function loadBackgroundMusicState() {
    const savedTime = parseFloat(localStorage.getItem('bgMusicTime') || '0');
    if (!Number.isNaN(savedTime) && savedTime > 0) {
        bgMusic.currentTime = savedTime;
    }
    bgMusicStarted = localStorage.getItem('bgMusicStarted') === 'true';
}

function saveBackgroundMusicState() {
    try {
        localStorage.setItem('bgMusicTime', String(bgMusic.currentTime));
        localStorage.setItem('bgMusicStarted', String(bgMusicStarted));
    } catch (error) {
        // no-op
    }
}

function startBackgroundMusic() {
    if (!bgMusicStarted) {
        bgMusicStarted = true;
        localStorage.setItem('bgMusicStarted', 'true');
    }
    bgMusic.play().catch(() => {});
}

function initBackgroundMusic() {
    loadBackgroundMusicState();
    document.addEventListener('pointerdown', () => {
        if (!bgMusicStarted) {
            startBackgroundMusic();
        } else {
            bgMusic.play().catch(() => {});
        }
    }, { once: true });
    window.addEventListener('beforeunload', saveBackgroundMusicState);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            saveBackgroundMusicState();
        }
        if (document.visibilityState === 'visible' && bgMusicStarted) {
            bgMusic.play().catch(() => {});
        }
    });
    setInterval(saveBackgroundMusicState, 5000);
}

function playTone(freq, duration = 0.12, type = 'sine', volume = 0.12) {
    if (!audioContext) return;
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    const now = audioContext.currentTime;
    oscillator.start(now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.stop(now + duration + 0.02);
}

function playSound(name) {
    const preset = soundPresets[name];
    if (!preset) return;
    playTone(preset.freq, preset.duration, preset.type, preset.volume);
}

const screens = {
    login: document.getElementById('screen-login'),
    config: document.getElementById('screen-config'),
    game: document.getElementById('screen-game'),
    results: document.getElementById('screen-results')
};

function setupUsernameValidation(inputEl) {
    if (!inputEl) return;
    inputEl.maxLength = 20;
    inputEl.addEventListener('input', () => {
        inputEl.value = inputEl.value
            .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, '')
            .slice(0, 20);
    });
    inputEl.addEventListener('keydown', event => {
        if (event.key.length === 1 && /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/.test(event.key)) {
            event.preventDefault();
        }
    });
    inputEl.addEventListener('paste', event => {
        event.preventDefault();
        const paste = (event.clipboardData || window.clipboardData).getData('text');
        inputEl.value = (inputEl.value + paste)
            .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, '')
            .slice(0, 20);
    });
}

setupUsernameValidation(document.getElementById('username'));

document.getElementById('btn-to-config').addEventListener('click', () => {
    playSound('click');
    startBackgroundMusic();
    const userIn = document.getElementById('username').value.trim();
    const validName = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{6,20}$/;
    if (!userIn) {
        alert('Por favor, introduce tu nombre para jugar.');
        return;
    }
    if (!validName.test(userIn)) {
        alert('El nombre solo puede tener letras y espacios, entre 6 y 20 caracteres.');
        document.getElementById('username').value = '';
        document.getElementById('username').focus();
        return;
    }
    gameState.username = userIn;
    changeScreen('config');
});

document.getElementById('btn-back-main').addEventListener('click', () => {
    playSound('click');
    window.location.href = '../index.html';
});

const btnReturnToConfig = document.getElementById('btn-return-to-config');
if (btnReturnToConfig) {
    btnReturnToConfig.addEventListener('click', () => {
        playSound('click');
        changeScreen('config');
    });
}

const btnBackConfig = document.getElementById('btn-back-config');
if (btnBackConfig) {
    btnBackConfig.addEventListener('click', () => {
        playSound('click');
        changeScreen('login');
    });
}

document.getElementById('btn-start-game').addEventListener('click', () => {
    playSound('click');
    startBackgroundMusic();
    gameState.totalExercises = parseInt(document.getElementById('cfg-exercises').value);
    gameState.digitsMultiplicando = parseInt(document.getElementById('cfg-digits-1').value);
    gameState.digitsMultiplicador = parseInt(document.getElementById('cfg-digits-2').value);
    gameState.currentExerciseIndex = 0;
    gameState.score = 0;
    gameState.correctAnswers = 0;
    gameState.wrongAnswers = 0;
    gameState.report = [];
    gameState.availableExercises = generateUniqueExercises(
        gameState.totalExercises,
        gameState.digitsMultiplicando,
        gameState.digitsMultiplicador
    );
    gameState.totalExercises = gameState.availableExercises.length;
    gameState.startTime = new Date();
    changeScreen('game');
    generateExercise();
});

function generateUniqueExercises(total, digits1, digits2) {
    const exercises = new Set();
    const uniqueList = [];
    const min1 = Math.pow(10, digits1 - 1);
    const max1 = Math.pow(10, digits1) - 1;
    const min2Base = Math.pow(10, digits2 - 1);
    const max2Base = Math.pow(10, digits2) - 1;
    const maxUnique = (max1 - min1 + 1) * (max2Base - min2Base + 1);

    while (uniqueList.length < Math.min(total, maxUnique)) {
        const mult1 = Math.floor(Math.random() * (max1 - min1 + 1)) + min1;
        let mult2 = Math.floor(Math.random() * (max2Base - min2Base + 1)) + min2Base;
        if (digits2 === 1 && mult2 === 1) mult2 = 2;
        const key = `${mult1}x${mult2}`;
        if (!exercises.has(key)) {
            exercises.add(key);
            uniqueList.push({ multiplicando: mult1, multiplicador: mult2 });
        }
        if (exercises.size >= maxUnique) break;
    }
    return uniqueList;
}

document.getElementById('btn-restart').addEventListener('click', () => {
    playSound('click');
    changeScreen('config');
});

function changeScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function generateExercise() {
    const feedbackBox = document.getElementById('feedback-message');
    feedbackBox.className = 'feedback-box';
    feedbackBox.style.display = 'none';

    const btnAction = document.getElementById('btn-action');
    btnAction.innerText = 'Verificar Respuestas';
    btnAction.onclick = evaluateUserAnswers;
    btnAction.addEventListener('mouseenter', () => playSound('focus'));

    let min1 = Math.pow(10, gameState.digitsMultiplicando - 1);
    let max1 = Math.pow(10, gameState.digitsMultiplicando) - 1;
    gameState.currentMultiplicando = Math.floor(Math.random() * (max1 - min1 + 1)) + min1;

    let min2 = Math.pow(10, gameState.digitsMultiplicador - 1);
    let max2 = Math.pow(10, gameState.digitsMultiplicador) - 1;
    if (gameState.digitsMultiplicador === 1 && min2 === 1) min2 = 2;
    gameState.currentMultiplicador = Math.floor(Math.random() * (max2 - min2 + 1)) + min2;

    const exercise = gameState.availableExercises[gameState.currentExerciseIndex];
    gameState.currentMultiplicando = exercise.multiplicando;
    gameState.currentMultiplicador = exercise.multiplicador;
    document.getElementById('num-multiplicando').innerText = gameState.currentMultiplicando;
    const multStr = gameState.currentMultiplicador.toString();
    let multHtml = '';
    for (let i = 0; i < multStr.length; i++) {
        multHtml += `<span id="digit-mult-${i}">${multStr[i]}</span>`;
    }
    document.getElementById('num-multiplicador').innerHTML = multHtml;
    document.getElementById('game-progress').innerText = `Ejercicios: ${gameState.currentExerciseIndex + 1}/${gameState.totalExercises}`;
    document.getElementById('game-score').innerText = `Puntos: ${gameState.score}`;
    buildStepInputs();
}

function buildStepInputs() {
    const container = document.getElementById('dynamic-inputs');
    container.innerHTML = '';

    const multiplicando = gameState.currentMultiplicando;
    const multStr = gameState.currentMultiplicador.toString();
    gameState.stepValues = [];
    const posiciones = ['Unidades', 'Decenas', 'Centenas', 'Unidades de millar'];

    if (multStr.length > 1) {
        for (let i = multStr.length - 1; i >= 0; i--) {
            let digito = parseInt(multStr[i]);
            let idxPosicion = multStr.length - 1 - i;
            let posicion = posiciones[idxPosicion] || `Posición ${idxPosicion + 1}`;
            let shift = Math.pow(10, idxPosicion);
            let parcial = multiplicando * digito;
            const suffix = shift > 1 ? '0'.repeat(idxPosicion) : '';
            const notaPosicional = suffix ? ` (añade ${suffix})` : '';
            gameState.stepValues.push({
                id: `parcial-${i}`,
                label: `Parcial de ${posicion}: ${multiplicando} × ${digito}${notaPosicional}`,
                correctValue: parcial,
                suffix,
                digitIndex: i
            });
        }
    }

    const totalCorrecto = multStr.length > 1
        ? gameState.stepValues.reduce((sum, step) => sum + step.correctValue, 0)
        : multiplicando * gameState.currentMultiplicador;
    gameState.stepValues.push({
        id: 'step-total',
        label: multStr.length > 1 ? 'Suma total de los parciales:' : `Resultado: ${multiplicando} × ${gameState.currentMultiplicador}`,
        correctValue: totalCorrecto,
        digitIndex: null
    });

    gameState.stepValues.forEach(step => {
        const row = document.createElement('div');
        row.className = 'step-row';
        row.innerHTML = `
            <span class="step-label">${step.label}</span>
            <div class="math-input-wrapper">
                <input type="number" class="math-input" id="${step.id}" pattern="[0-9]*" inputmode="numeric" autocomplete="off" min="0" step="1">
                ${step.suffix ? `<span class="input-suffix">${step.suffix}</span>` : ''}
                <span class="feedback-icon" id="icon-${step.id}"></span>
            </div>
        `;
        container.appendChild(row);

        const inputEl = row.querySelector('.math-input');
        inputEl.addEventListener('input', () => {
            inputEl.value = inputEl.value.replace(/[^0-9]/g, '');
        });

        if (step.digitIndex !== null) {
            const targetDigit = document.getElementById(`digit-mult-${step.digitIndex}`);
            inputEl.addEventListener('focus', () => {
                if (targetDigit) targetDigit.classList.add('highlight-digit');
                playSound('focus');
            });
            inputEl.addEventListener('blur', () => {
                if (targetDigit) targetDigit.classList.remove('highlight-digit');
            });
        } else if (step.id === 'step-total') {
            inputEl.addEventListener('focus', () => {
                for (let i = 0; i < multStr.length; i++) {
                    const digit = document.getElementById(`digit-mult-${i}`);
                    if (digit) digit.classList.add('highlight-digit');
                }
                playSound('focus');
            });
            inputEl.addEventListener('blur', () => {
                for (let i = 0; i < multStr.length; i++) {
                    const digit = document.getElementById(`digit-mult-${i}`);
                    if (digit) digit.classList.remove('highlight-digit');
                }
            });
        }
    });
}

function evaluateUserAnswers() {
    let allCorrect = true;
    let diagnosticLog = [];

    gameState.stepValues.forEach(step => {
        const inputEl = document.getElementById(step.id);
        const iconEl = document.getElementById(`icon-${step.id}`);
        const userVal = parseInt(inputEl.value.trim());
        if (!isNaN(userVal) && userVal === step.correctValue) {
            iconEl.innerHTML = '✔';
            iconEl.className = 'feedback-icon correct';
            inputEl.style.borderColor = 'var(--success)';
        } else {
            allCorrect = false;
            iconEl.innerHTML = '✖';
            iconEl.className = 'feedback-icon incorrect';
            inputEl.style.borderColor = 'var(--danger)';
        }
        diagnosticLog.push({ label: step.label, expected: step.correctValue, user: inputEl.value });
    });

    const feedbackBox = document.getElementById('feedback-message');
    const finalExpected = gameState.currentMultiplicando * gameState.currentMultiplicador;
    const userFinalInput = document.getElementById('step-total').value.trim();

    const btnAction = document.getElementById('btn-action');

    if (allCorrect) {
        playSound('success');
        gameState.score += 10;
        gameState.correctAnswers++;
        feedbackBox.className = 'feedback-box correct-bg';
        feedbackBox.innerText = '✔ ¡Formidable! Todo el proceso de multiplicación y la suma final están correctos. (+10 puntos)';
        gameState.report.push({
            op: `${gameState.currentMultiplicando} × ${gameState.currentMultiplicador}`,
            user: userFinalInput,
            correct: finalExpected,
            status: 'Correcto'
        });

        gameState.currentExerciseIndex++;
        if (gameState.currentExerciseIndex < gameState.totalExercises) {
            btnAction.innerText = 'Siguiente Ejercicio';
            btnAction.onclick = generateExercise;
        } else {
            btnAction.innerText = 'Ver Resultados Finales';
            btnAction.onclick = finishGame;
        }
    } else {
        playSound('error');
        gameState.wrongAnswers++;
        feedbackBox.className = 'feedback-box incorrect-bg';
        let helperText = `✖ ¡Hay errores en el procedimiento! Revisa la guía de resolución:\n`;
        diagnosticLog.forEach(d => {
            helperText += `• ${d.label} ➔ Correcto: ${d.expected} (Colocaste: ${d.user || 'vacío'})\n`;
        });
        feedbackBox.innerText = helperText;
        btnAction.innerText = 'Reintentar Ejercicio';
        btnAction.onclick = evaluateUserAnswers;
    }
}

function finishGame() {
    gameState.endTime = new Date();
    const durationSeconds = Math.round((gameState.endTime - gameState.startTime) / 1000);
    const pct = gameState.totalExercises > 0 ? Math.round((gameState.correctAnswers / gameState.totalExercises) * 100) : 0;
    document.getElementById('res-name').innerText = gameState.username;
    document.getElementById('res-score').innerText = gameState.score;
    document.getElementById('res-accuracy').innerText = `${gameState.correctAnswers} aciertos / ${gameState.wrongAnswers} errores`;
    document.getElementById('res-percent').innerText = `${pct}%`;
    document.getElementById('res-time').innerText = `${durationSeconds} segundos`;
    const tbody = document.querySelector('#table-report tbody');
    tbody.innerHTML = '';
    gameState.report.forEach((item, index) => {
        const tr = document.createElement('tr');
        const statusStyle = item.status === 'Correcto' ? 'color: var(--success); font-weight: 700;' : 'color: var(--danger); font-weight: 700;';
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td style="font-family: monospace; font-size: 15px;">${item.op}</td>
            <td>${item.user}</td>
            <td><strong>${item.correct}</strong></td>
            <td style="${statusStyle}">${item.status}</td>
        `;
        tbody.appendChild(tr);
    });
    changeScreen('results');
    showCompletionOverlay();
}

function showCompletionOverlay() {
    const overlay = document.getElementById('celebration-overlay');
    const phrase = document.getElementById('completion-phrase');
    const corrects = document.getElementById('overlay-corrects');
    const wrongs = document.getElementById('overlay-wrongs');
    const percent = document.getElementById('overlay-percent');
    const balloonContainer = document.getElementById('balloon-container');
    const confettiContainer = document.getElementById('confetti-container');

    if (!overlay || !phrase || !corrects || !wrongs || !percent) return;

    const pct = gameState.totalExercises > 0 ? Math.round((gameState.correctAnswers / gameState.totalExercises) * 100) : 0;
    phrase.textContent = gameState.wrongAnswers === 0
        ? '¡Perfecto! Terminaste sin errores.'
        : `Has completado el juego con ${gameState.wrongAnswers} equivocaciones. Sigue así.`;
    corrects.textContent = `Aciertos: ${gameState.correctAnswers}`;
    wrongs.textContent = `Equivocaciones: ${gameState.wrongAnswers}`;
    percent.textContent = `Precisión: ${pct}%`;

    overlay.classList.remove('hidden');
    overlay.classList.add('active');
    if (balloonContainer) balloonContainer.innerHTML = '';
    if (confettiContainer) confettiContainer.innerHTML = '';
    startCelebration();
}

function hideCompletionOverlay() {
    const overlay = document.getElementById('celebration-overlay');
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.classList.remove('active');
    stopCelebration();
}

const celebrationColors = ['#FF4136', '#FFDC00', '#2ECC40', '#0074D9', '#B10DC9', '#FF69B4', '#7FDBFF'];
let celebrationInterval = null;
let balloonInterval = null;

function createConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    const color = celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
    const left = Math.random() * 100;
    const width = Math.random() * 8 + 4;
    const height = Math.random() * 30 + 12;
    const duration = Math.random() * 1.5 + 2.5;
    const delay = Math.random() * 0.5;
    confetti.style.backgroundColor = color;
    confetti.style.left = `${left}%`;
    confetti.style.width = `${width}px`;
    confetti.style.height = `${height}px`;
    confetti.style.animationDuration = `${duration}s`;
    confetti.style.animationDelay = `${delay}s`;
    container.appendChild(confetti);
    setTimeout(() => confetti.remove(), (duration + delay) * 1000 + 500);
}

function createBalloon() {
    const container = document.getElementById('balloon-container');
    if (!container) return;
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    const color = celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
    const left = Math.random() * 80 + 10;
    const size = Math.random() * 0.4 + 0.9;
    const duration = Math.random() * 3 + 4;
    balloon.style.backgroundColor = color;
    balloon.style.left = `${left}%`;
    balloon.style.transform = `scale(${size})`;
    balloon.style.animationDuration = `${duration}s`;
    container.appendChild(balloon);
    setTimeout(() => balloon.remove(), duration * 1000 + 500);
}

function startCelebration() {
    stopCelebration();
    celebrationInterval = setInterval(createConfetti, 120);
    balloonInterval = setInterval(createBalloon, 450);
}

function stopCelebration() {
    if (celebrationInterval) {
        clearInterval(celebrationInterval);
        celebrationInterval = null;
    }
    if (balloonInterval) {
        clearInterval(balloonInterval);
        balloonInterval = null;
    }
    const confettiContainer = document.getElementById('confetti-container');
    const balloonContainer = document.getElementById('balloon-container');
    if (confettiContainer) confettiContainer.innerHTML = '';
    if (balloonContainer) balloonContainer.innerHTML = '';
}

const overlayRestartButton = document.getElementById('overlay-restart');
const overlayBackButton = document.getElementById('overlay-back');
initBackgroundMusic();
if (overlayRestartButton) {
    overlayRestartButton.addEventListener('click', () => {
        playSound('click');
        hideCompletionOverlay();
        changeScreen('config');
    });
}
if (overlayBackButton) {
    overlayBackButton.addEventListener('click', () => {
        playSound('click');
        hideCompletionOverlay();
        changeScreen('login');
    });
}
