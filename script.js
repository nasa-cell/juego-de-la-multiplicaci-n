const usernameInput = document.getElementById('username');
const startLoginButton = document.getElementById('start-login');
const startGameButton = document.getElementById('start-game');
const tablaOptions = document.getElementById('tabla-options');
const setupError = document.getElementById('setup-error');
const tablasSeleccionadasText = document.getElementById('tabla-seleccionadas');
const msgElement = document.getElementById('msg');
const displayUser = document.getElementById('display-user');
const ptsElement = document.getElementById('pts');
const tablaElement = document.getElementById('tabla');
const numElement = document.getElementById('num');
const totalPregElement = document.getElementById('total-preg');
const barElement = document.getElementById('bar');
const returnGameButton = document.getElementById('return-game');
const pregElement = document.getElementById('preg');
const desgloseElement = document.getElementById('desglose-text');
const desgloseGrid = document.getElementById('desglose-grid');
const desgloseGrid2 = document.getElementById('desglose-grid-2');
const submitButton = document.getElementById('submit-answer');
const finalAnswerRow = document.getElementById('final-answer-row');
const finalAnswerInput = document.getElementById('final-answer');
const finalSubmitButton = document.getElementById('submit-final');
const operacionWrapper = document.getElementById('operacion-wrapper');
const celebrationOverlay = document.getElementById('celebration-overlay');
const completionPhrase = document.getElementById('completion-phrase');
const statCorrects = document.getElementById('stat-corrects');
const statMistakes = document.getElementById('stat-mistakes');
const statStreak = document.getElementById('stat-streak');
const playAgainButton = document.getElementById('play-again');
const returnSetupButton = document.getElementById('return-setup');
const backToLoginButton = document.getElementById('back-to-login');
const confettiContainer = document.getElementById('confetti-container');
const balloonContainer = document.getElementById('balloon-container');
const STATUS_LEVEL1 = 1;
const STATUS_LEVEL2 = 2;

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const soundPresets = {
    click: { freq: 420, type: 'triangle', duration: 0.08, volume: 0.28 },
    select: { freq: 560, type: 'sine', duration: 0.10, volume: 0.24 },
    success: { freq: 880, type: 'triangle', duration: 0.16, volume: 0.20 },
    error: { freq: 180, type: 'sawtooth', duration: 0.22, volume: 0.20 },
};

const bgMusic = new Audio('fondo de musica .mp3');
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

setupUsernameValidation(usernameInput);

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

let desgloseStatus = STATUS_LEVEL1;

let usuario = '';
let tablasSeleccionadas = [];
const preguntasPorTabla = 12;
let indiceTablaActual = 0;
let preguntaEnTabla = 1;
let preguntaActualIndex = 0;
let preguntaGlobal = 1;
let totalPreguntas = 0;
let puntos = 0;
let a = 0;
let b = 0;
let tablaPreguntas = {};
let preguntasOrdenadas = [];
const ANCHO_NODO = 50;

let aciertos = 0;
let errores = 0;
let rachaActual = 0;
let mejorRacha = 0;
let celebrationInterval = null;
let balloonInterval = null;

const tablasDisponibles = [2, 3, 4, 5, 6, 7, 8, 9];

function cambiarVista(idVista) {
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    document.getElementById(idVista).classList.add('active');
}

function renderTablaOptions() {
    tablaOptions.innerHTML = '';
    tablasDisponibles.forEach(numero => {
        const label = document.createElement('label');
        label.className = 'chk-card';
        label.id = `lbl-${numero}`;
        label.innerHTML = `\n            <input type="checkbox" value="${numero}" aria-label="Tabla del ${numero}">\n            Tabla del ${numero}\n        `;
        label.addEventListener('click', () => toggleCard(numero));
        tablaOptions.appendChild(label);
    });
}

function toggleCard(num) {
    const label = document.getElementById(`lbl-${num}`);
    const checkbox = label.querySelector('input');
    checkbox.checked = !checkbox.checked;
    label.classList.toggle('selected', checkbox.checked);
    playSound('select');
}

function generarNumerosUnicos(min, max, cantidad) {
    const numeros = [];
    for (let i = min; i <= max; i += 1) {
        numeros.push(i);
    }
    for (let i = numeros.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [numeros[i], numeros[j]] = [numeros[j], numeros[i]];
    }
    return numeros.slice(0, cantidad);
}

function mezclarArray(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function construirPreguntasOrdenadas(tablas, tablaPreguntasMap) {
    const tablasConGrupos = tablas.map(tabla => {
        const valores = tablaPreguntasMap[tabla].slice();
        const grupos = [];
        for (let i = 0; i < valores.length; i += 2) {
            const par = valores.slice(i, i + 2);
            mezclarArray(par);
            grupos.push(par);
        }
        return { tabla, grupos };
    });

    const ciclos = Math.max(...tablasConGrupos.map(item => item.grupos.length));
    const orden = [];

    for (let ciclo = 0; ciclo < ciclos; ciclo += 1) {
        tablasConGrupos.forEach(item => {
            const grupo = item.grupos[ciclo] || [];
            grupo.forEach(valor => {
                orden.push({ tabla: item.tabla, valor });
            });
        });
    }

    return orden;
}

function validarNombreUsuario(nombre) {
    const patron = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{6,20}$/;
    return patron.test(nombre);
}

function irASeleccion() {
    usuario = usernameInput.value.trim();

    if (!usuario) {
        usernameInput.placeholder = '⚠️ Escribe un nombre aquí';
        usernameInput.focus();
        return;
    }

    if (!validarNombreUsuario(usuario)) {
        usernameInput.value = '';
        usernameInput.placeholder = '⚠️ Solo letras y espacios, 6-20 caracteres';
        usernameInput.focus();
        return;
    }

    setupError.textContent = '';
    cambiarVista('view-setup');
}

function iniciarJuego() {
    tablasSeleccionadas = Array.from(document.querySelectorAll('.grid-tablas input:checked')).map(input => Number(input.value));

    if (tablasSeleccionadas.length === 0) {
        setupError.textContent = '⚠️ Selecciona al menos una tabla para jugar.';
        tablasSeleccionadasText.textContent = 'No hay tablas seleccionadas.';
        return;
    }

    tablasSeleccionadas.sort((a, b) => a - b);
    tablasSeleccionadasText.textContent = `Has seleccionado ${tablasSeleccionadas.length} tabla(s): ${tablasSeleccionadas.join(', ')}`;
    tablaPreguntas = {};
    tablasSeleccionadas.forEach(tabla => {
        tablaPreguntas[tabla] = generarNumerosUnicos(1, 12, preguntasPorTabla);
    });
    preguntasOrdenadas = construirPreguntasOrdenadas(tablasSeleccionadas, tablaPreguntas);
    totalPreguntas = preguntasOrdenadas.length;
    puntos = 0;
    aciertos = 0;
    errores = 0;
    rachaActual = 0;
    mejorRacha = 0;
    indiceTablaActual = 0;
    preguntaEnTabla = 1;
    preguntaActualIndex = 0;
    preguntaGlobal = 1;

    displayUser.textContent = usuario;
    ptsElement.textContent = puntos;
    totalPregElement.textContent = totalPreguntas;
    msgElement.textContent = '';
    setupError.textContent = '';

    hideCelebrationOverlay();
    cambiarVista('view-game');
    nuevaPregunta();
}

backToLoginButton?.addEventListener('click', () => {
    playSound('click');
    cambiarVista('view-login');
});

function crearElementoNodo(texto, width = ANCHO_NODO, extraStyles = {}) {
    const div = document.createElement('div');
    div.className = 'elemento-nodo';
    div.style.width = `${width}px`;
    Object.entries(extraStyles).forEach(([key, value]) => {
        div.style[key] = value;
    });
    div.textContent = texto;
    return div;
}

function generarDescomposicionGrafica(base, repeticiones) {
    desgloseGrid.innerHTML = '';
    desgloseGrid2.innerHTML = '';
    desgloseGrid2.classList.add('hidden');
    finalAnswerRow.classList.add('hidden');

    if (repeticiones <= 1) {
        operacionWrapper.style.display = 'none';
        desgloseElement.textContent = `Este ejercicio tiene un solo valor: ${base}.`;
        submitButton.style.display = 'none';
        finalAnswerRow.classList.remove('hidden');
        finalAnswerInput.focus();
        finalAnswerInput.value = '';
        finalAnswerInput.classList.remove('grupo-input-error', 'grupo-input-correct');
        msgElement.textContent = '✅ Escribe el resultado total y presiona Enviar resultado.';
        msgElement.style.color = 'var(--success)';
        return;
    }

    operacionWrapper.style.display = 'block';
    desgloseStatus = STATUS_LEVEL1;
    submitButton.style.display = 'inline-flex';
    submitButton.textContent = 'Validar grupos';

    const pares = Math.floor(repeticiones / 2);
    const grupos = [];

    for (let i = 0; i < pares; i += 1) {
        grupos.push({ numeros: [base, base], resultado: base + base });
    }

    if (repeticiones % 2 !== 0) {
        grupos.push({ numeros: [base], resultado: base });
    }

    grupos.forEach((grupo, index) => {
        const card = document.createElement('div');
        card.className = `grupo-card${grupo.numeros.length === 1 ? ' solo' : ''}`;

        const top = document.createElement('div');
        top.className = 'grupo-top';

        grupo.numeros.forEach((valor, idx) => {
            const span = document.createElement('span');
            span.className = 'grupo-num';
            span.textContent = valor;
            top.appendChild(span);

            if (idx < grupo.numeros.length - 1) {
                const plus = document.createElement('span');
                plus.className = 'grupo-plus';
                plus.textContent = '+';
                top.appendChild(plus);
            }
        });

        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'grupo-input';
        input.placeholder = '?';
        input.min = '0';
        input.setAttribute('aria-label', `Resultado del grupo ${index + 1}`);
        input.dataset.expected = String(grupo.resultado);

        card.appendChild(top);
        card.appendChild(input);
        desgloseGrid.appendChild(card);
    });

    desgloseElement.textContent = `Completa cada casilla del primer nivel para poder sumar los resultados.`;
}

function nuevaPregunta() {
    if (preguntaActualIndex >= totalPreguntas) {
        showCompletionOverlay();
        return;
    }

    const pregunta = preguntasOrdenadas[preguntaActualIndex];
    a = pregunta.tabla;
    b = pregunta.valor;

    tablaElement.textContent = a;
    pregElement.textContent = `${a} × ${b} = ?`;
    generarDescomposicionGrafica(a, b);

    numElement.textContent = preguntaGlobal;
    const progressPercent = totalPreguntas > 0 ? Math.round(((preguntaGlobal - 1) / totalPreguntas) * 100) : 0;
    barElement.style.width = `${progressPercent}%`;
    const progressLabel = document.getElementById('progress-label');
    if (progressLabel) {
        progressLabel.textContent = `${progressPercent}%`;
    }
}

function verificarGrupos() {
    if (desgloseStatus === STATUS_LEVEL1) {
        const inputs = Array.from(document.querySelectorAll('.grupo-input'));

        if (inputs.length === 0) {
            msgElement.textContent = '⚠️ No hay grupos para responder en este ejercicio.';
            msgElement.style.color = '#ff9800';
            return;
        }

        let allCorrect = true;
        const nivel1Valores = [];
        inputs.forEach(input => {
            const expected = Number(input.dataset.expected);
            const value = Number(input.value);
            nivel1Valores.push(value);
            if (value !== expected) {
                allCorrect = false;
                input.classList.add('grupo-input-error');
                input.classList.remove('grupo-input-correct');
            } else {
                input.classList.remove('grupo-input-error');
                input.classList.add('grupo-input-correct');
            }
        });

        if (!allCorrect) {
            errores += 1;
            rachaActual = 0;
            playSound('error');
            msgElement.textContent = '❌ Revisa los valores de las casillas. Algunos no coinciden.';
            msgElement.style.color = 'var(--accent)';
            finalAnswerRow.classList.add('hidden');
            return;
        }

        playSound('success');
        const nivel2 = [];
        for (let i = 0; i < nivel1Valores.length; i += 2) {
            if (i + 1 < nivel1Valores.length) {
                const left = nivel1Valores[i];
                const right = nivel1Valores[i + 1];
                nivel2.push({ left, right, expected: left + right });
            } else {
                const left = nivel1Valores[i];
                nivel2.push({ left, expected: left });
            }
        }

        generarNivel2(nivel2);
        desgloseStatus = STATUS_LEVEL2;
        submitButton.textContent = 'Validar siguiente nivel';
        desgloseElement.textContent = `Ahora agrupa los resultados del primer nivel y completa los campos con las sumas.`;
        msgElement.textContent = '✅ Nivel 1 correcto. Completa el segundo nivel para llegar al total.';
        msgElement.style.color = 'var(--success)';
    } else if (desgloseStatus === STATUS_LEVEL2) {
        const inputs = Array.from(document.querySelectorAll('.nivel2-input'));

        if (inputs.length === 0) {
            msgElement.textContent = '⚠️ No hay resultados de segundo nivel para validar.';
            msgElement.style.color = '#ff9800';
            return;
        }

        let allCorrect = true;
        const nivel2Valores = [];
        inputs.forEach(input => {
            const expected = Number(input.dataset.expected);
            const value = Number(input.value);
            nivel2Valores.push(value);
            if (value !== expected) {
                allCorrect = false;
                input.classList.add('grupo-input-error');
                input.classList.remove('grupo-input-correct');
            } else {
                input.classList.remove('grupo-input-error');
                input.classList.add('grupo-input-correct');
            }
        });

        if (!allCorrect) {
            msgElement.textContent = '❌ Revisa los valores del segundo nivel.';
            msgElement.style.color = 'var(--accent)';
            finalAnswerRow.classList.add('hidden');
            return;
        }

        if (nivel2Valores.length === 1) {
            msgElement.textContent = '✅ Segundo nivel correcto. Ahora completa el resultado total.';
            msgElement.style.color = 'var(--success)';
            finalAnswerRow.classList.remove('hidden');
            finalAnswerInput.focus();
            return;
        }

        const siguienteNivel = [];
        for (let i = 0; i < nivel2Valores.length; i += 2) {
            if (i + 1 < nivel2Valores.length) {
                siguienteNivel.push({
                    left: nivel2Valores[i],
                    right: nivel2Valores[i + 1],
                    expected: nivel2Valores[i] + nivel2Valores[i + 1],
                });
            } else {
                siguienteNivel.push({
                    left: nivel2Valores[i],
                    expected: nivel2Valores[i],
                });
            }
        }

        generarNivel2(siguienteNivel);
        desgloseElement.textContent = `Continúa agrupando los resultados hasta llegar a un solo total.`;
        msgElement.textContent = '✅ ¡Sigue adelante! Completa el siguiente nivel.';
        msgElement.style.color = 'var(--success)';
    }
}

function generarNivel2(valores) {
    desgloseGrid2.innerHTML = '';
    desgloseGrid2.classList.remove('hidden');

    valores.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'grupo-card';

        const top = document.createElement('div');
        top.className = 'grupo-top';

        if (typeof item === 'object') {
            const left = document.createElement('span');
            left.className = 'grupo-num';
            left.textContent = item.left;
            top.appendChild(left);

            if ('right' in item) {
                const plus = document.createElement('span');
                plus.className = 'grupo-plus';
                plus.textContent = '+';
                top.appendChild(plus);

                const right = document.createElement('span');
                right.className = 'grupo-num';
                right.textContent = item.right;
                top.appendChild(right);
            }
        } else {
            const value = document.createElement('span');
            value.className = 'grupo-num';
            value.textContent = item;
            top.appendChild(value);
        }

        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'nivel2-input';
        input.placeholder = '?';
        input.min = '0';
        input.setAttribute('aria-label', `Resultado de segundo nivel ${index + 1}`);
        const expectedValue = typeof item === 'object' && item.expected !== undefined ? item.expected : item;
        input.dataset.expected = String(expectedValue);

        card.appendChild(top);
        card.appendChild(input);
        desgloseGrid2.appendChild(card);
    });
}

function verificarResultadoFinal() {
    const total = Number(finalAnswerInput.value);
    const esperado = a * b;

    if (!Number.isFinite(total) || finalAnswerInput.value === '') {
        msgElement.textContent = '⚠️ Escribe el resultado total.';
        msgElement.style.color = '#ff9800';
        return;
    }

    if (total !== esperado) {
        errores += 1;
        rachaActual = 0;
        playSound('error');
        msgElement.textContent = `❌ Aún no es correcto. El resultado de ${a} × ${b} es distinto.`;
        msgElement.style.color = 'var(--accent)';
        finalAnswerInput.classList.add('grupo-input-error');
        finalAnswerInput.classList.remove('grupo-input-correct');
        return;
    }

    playSound('success');
    aciertos += 1;
    rachaActual += 1;
    mejorRacha = Math.max(mejorRacha, rachaActual);
    finalAnswerInput.classList.remove('grupo-input-error');
    finalAnswerInput.classList.add('grupo-input-correct');
    puntos += 10;
    ptsElement.textContent = puntos;
    msgElement.textContent = '🎉 ¡Respuesta final correcta! Avanzando a la siguiente pregunta.';
    msgElement.style.color = 'var(--success)';

    preguntaGlobal += 1;
    preguntaActualIndex += 1;

    setTimeout(() => {
        msgElement.textContent = '';
        finalAnswerRow.classList.add('hidden');
        finalAnswerInput.value = '';
        nuevaPregunta();
    }, 900);
}

usernameInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        irASeleccion();
    }
});

submitButton.addEventListener('click', event => {
    playSound('click');
    verificarGrupos(event);
});
finalSubmitButton.addEventListener('click', event => {
    playSound('click');
    verificarResultadoFinal(event);
});

startLoginButton.addEventListener('click', event => {
    playSound('click');
    startBackgroundMusic();
    irASeleccion(event);
});
startGameButton.addEventListener('click', event => {
    playSound('click');
    startBackgroundMusic();
    iniciarJuego(event);
});
if (playAgainButton) {
    playAgainButton.addEventListener('click', () => {
        playSound('click');
        hideCelebrationOverlay();
        window.location.reload();
    });
}
const returnHomeButton = document.getElementById('return-home');

if (returnSetupButton) {
    returnSetupButton.addEventListener('click', () => {
        playSound('click');
        hideCelebrationOverlay();
        cambiarVista('view-setup');
    });
}
if (returnGameButton) {
    returnGameButton.addEventListener('click', () => {
        playSound('click');
        cambiarVista('view-setup');
    });
}
if (returnHomeButton) {
    returnHomeButton.addEventListener('click', () => {
        playSound('click');
        cambiarVista('view-login');
    });
}

const openAdvancedButton = document.getElementById('btn-open-advanced');
if (openAdvancedButton) {
    openAdvancedButton.addEventListener('click', () => {
        playSound('click');
        startBackgroundMusic();
        window.location.href = 'juego-avanzada/index.html';
    });
}

renderTablaOptions();
initBackgroundMusic();

function showCompletionOverlay() {
    if (!celebrationOverlay) return;
    playSound('success');
    completionPhrase.textContent = errores === 0
        ? '¡Perfecto! Terminaste sin errores.'
        : `Has completado el juego con ${errores} error(es). Sigue así y mejora tu racha.`;
    statCorrects.textContent = `Aciertos totales: ${aciertos}`;
    statMistakes.textContent = `Errores totales: ${errores}`;
    statStreak.textContent = `Mejor racha: ${mejorRacha}`;
    celebrationOverlay.classList.add('active');
    celebrationOverlay.classList.remove('hidden');
    startCelebration();
}

function hideCelebrationOverlay() {
    if (!celebrationOverlay) return;
    celebrationOverlay.classList.remove('active');
    celebrationOverlay.classList.add('hidden');
    stopCelebration();
}

const celebrationColors = ['#FF4136', '#FFDC00', '#2ECC40', '#0074D9', '#B10DC9', '#FF69B4', '#7FDBFF'];

function createBalloon() {
    if (!balloonContainer) return;
    const balloon = document.createElement('div');
    balloon.classList.add('balloon');
    const string = document.createElement('div');
    string.classList.add('string');
    balloon.appendChild(string);
    const color = celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
    const left = Math.random() * 80 + 10;
    const size = Math.random() * 0.4 + 0.8;
    const duration = Math.random() * 4 + 4;
    balloon.style.backgroundColor = color;
    balloon.style.left = `${left}%`;
    balloon.style.transform = `scale(${size})`;
    balloon.style.setProperty('--balloon-color', color);
    balloon.style.animationDuration = `${duration}s`;
    balloonContainer.appendChild(balloon);
    setTimeout(() => {
        balloon.remove();
    }, duration * 1000 + 500);
}

function createConfetti() {
    if (!confettiContainer) return;
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    const color = celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
    const left = Math.random() * 100;
    const width = Math.random() * 6 + 4;
    const height = Math.random() * 70 + 40;
    const duration = Math.random() * 2 + 3;
    const delay = Math.random() * 0.5;
    confetti.style.backgroundColor = color;
    confetti.style.left = `${left}%`;
    confetti.style.width = `${width}px`;
    confetti.style.height = `${height}px`;
    confetti.style.animationDuration = `${duration}s`;
    confetti.style.animationDelay = `${delay}s`;
    confettiContainer.appendChild(confetti);
    setTimeout(() => {
        confetti.remove();
    }, (duration + delay) * 1000 + 500);
}

function startCelebration() {
    stopCelebration();
    celebrationInterval = setInterval(createConfetti, 100);
    balloonInterval = setInterval(createBalloon, 400);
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
    if (confettiContainer) confettiContainer.innerHTML = '';
    if (balloonContainer) balloonContainer.innerHTML = '';
}

