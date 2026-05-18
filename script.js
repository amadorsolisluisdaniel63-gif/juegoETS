/* ============================================
   SEMÁFORO DE LA PREVENCIÓN - ETS
   script.js
   ============================================ */

// ---- Data -------------------------------------------------------

const situations = [
    {
        text: "Usar correctamente un preservativo en cada relación sexual.",
        color: "verde",
        category: "Protección",
        info: "El preservativo es el método más eficaz para prevenir la mayoría de las ETS cuando se usa correctamente en cada relación.",
        hint: "¿Qué nivel de riesgo implica este comportamiento?"
    },
    {
        text: "Tener múltiples parejas sexuales sin ningún método de barrera.",
        color: "rojo",
        category: "Conducta sexual",
        info: "Sin protección y con múltiples parejas, el riesgo de transmisión de ETS se multiplica considerablemente.",
        hint: "Considera la ausencia de protección y el número de parejas."
    },
    {
        text: "Dar un beso en la mejilla o abrazar a alguien.",
        color: "verde",
        category: "Contacto social",
        info: "Las ETS no se transmiten mediante el contacto social superficial como abrazos o besos en la mejilla.",
        hint: "¿Existe intercambio de fluidos en este tipo de contacto?"
    },
    {
        text: "Consumir alcohol antes de tener relaciones sexuales.",
        color: "amarillo",
        category: "Factores de riesgo",
        info: "El alcohol altera la toma de decisiones, reduce la percepción del riesgo y disminuye la probabilidad de usar protección.",
        hint: "¿Cómo afecta el alcohol al juicio y la protección?"
    },
    {
        text: "Compartir juguetes sexuales sin limpiarlos ni usar condón.",
        color: "rojo",
        category: "Higiene íntima",
        info: "Los fluidos corporales presentes en objetos sin desinfectar pueden transmitir diversas infecciones sexuales.",
        hint: "Piensa en el contacto de fluidos corporales."
    },
    {
        text: "Realizarse pruebas de detección de ETS periódicamente.",
        color: "verde",
        category: "Prevención",
        info: "Las pruebas regulares permiten detección temprana, tratamiento oportuno y protegen tanto la salud propia como la de las parejas.",
        hint: "¿Es este un comportamiento preventivo?"
    },
    {
        text: "Tener relaciones sexuales sin protección con una persona de quien no conoces el estado de salud.",
        color: "rojo",
        category: "Conducta sexual",
        info: "No conocer el estatus de salud sexual de la pareja y no usar protección representa un riesgo alto de transmisión.",
        hint: "¿Qué pasa cuando se desconoce el estado de salud?"
    },
    {
        text: "Recibir la vacuna contra el VPH según las indicaciones médicas.",
        color: "verde",
        category: "Vacunación",
        info: "La vacuna contra el VPH protege eficazmente contra los tipos del virus que causan verrugas genitales y varios tipos de cáncer.",
        hint: "¿Las vacunas reducen o aumentan el riesgo?"
    },
    {
        text: "Hablar abiertamente con tu pareja sobre su historial de salud sexual.",
        color: "verde",
        category: "Comunicación",
        info: "La comunicación honesta entre parejas facilita la toma de decisiones informadas sobre protección y pruebas.",
        hint: "¿Cómo influye la comunicación en la prevención?"
    },
    {
        text: "Compartir agujas o jeringas con otras personas.",
        color: "rojo",
        category: "Transmisión sanguínea",
        info: "Compartir instrumentos con contacto a sangre es una vía directa de transmisión del VIH, hepatitis B y C, y otras infecciones.",
        hint: "¿Existe contacto directo con sangre en este caso?"
    },
    {
        text: "Usar el mismo condón más de una vez.",
        color: "rojo",
        category: "Uso de protección",
        info: "Los preservativos son de uso único. Reutilizarlos compromete su integridad y protección, aumentando el riesgo.",
        hint: "¿Un condón ya usado sigue ofreciendo protección adecuada?"
    },
    {
        text: "Mantener relaciones en una pareja mutuamente monógama y previamente evaluada.",
        color: "verde",
        category: "Relaciones",
        info: "La monogamia mutua, cuando ambas personas han sido evaluadas, reduce significativamente el riesgo de ETS.",
        hint: "¿Existe riesgo cuando ambas partes han sido verificadas?"
    }
];

// ---- State ------------------------------------------------------

const QUESTIONS_PER_GAME = 10;
const TIME_PER_Q = 15;

let shuffled   = [];
let idx        = 0;
let score      = 0;
let streak     = 0;
let maxStreak  = 0;
let correct    = 0;
let timeLeft   = TIME_PER_Q;
let timer      = null;
let answered   = false;

// ---- Helpers ----------------------------------------------------

function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
}

function $(id) {
    return document.getElementById(id);
}

// ---- Game flow --------------------------------------------------

function startGame() {
    shuffled  = shuffle(situations).slice(0, QUESTIONS_PER_GAME);
    idx       = 0;
    score     = 0;
    streak    = 0;
    maxStreak = 0;
    correct   = 0;

    if (!$('sit-box')) {
        $('main-card').innerHTML = getGameHTML();
        attachButtonListeners();
    }

    renderStreak();
    loadQuestion();
}

function loadQuestion() {
    if (idx >= shuffled.length) {
        showResults();
        return;
    }

    answered = false;
    setButtonsDisabled(false);
    $('feedback-area').innerHTML = '';

    const q = shuffled[idx];
    $('sit-text').textContent  = q.text;
    $('cat-tag').textContent   = q.category;
    $('sit-hint').textContent  = q.hint;

    const box = $('sit-box');
    box.classList.remove('correct-flash', 'wrong-flash');

    const pct = Math.round((idx / shuffled.length) * 100);
    $('prog-fill').style.width  = pct + '%';
    $('prog-label').textContent = 'Pregunta ' + (idx + 1) + ' de ' + shuffled.length;
    $('prog-pct').textContent   = pct + '%';

    startTimer();
}

// ---- Timer ------------------------------------------------------

function startTimer() {
    clearInterval(timer);
    timeLeft = TIME_PER_Q;
    updateTimerUI();
    timer = setInterval(function() {
        timeLeft--;
        updateTimerUI();
        if (timeLeft <= 0) {
            clearInterval(timer);
            if (!answered) timeOut();
        }
    }, 1000);
}

function updateTimerUI() {
    var pct  = (timeLeft / TIME_PER_Q) * 100;
    var fill = $('timer-fill');
    var txt  = $('timer-text');

    fill.style.width = pct + '%';
    txt.textContent  = timeLeft;

    fill.className = 'timer-fill' +
        (pct <= 33 ? ' urgent' : pct <= 60 ? ' half' : '');
    txt.className = 'timer-text' +
        (pct <= 33 ? ' urgent' : '');
}

function timeOut() {
    answered = true;
    streak   = 0;
    renderStreak();
    setButtonsDisabled(true);

    var q = shuffled[idx];
    $('sit-box').classList.add('wrong-flash');
    showFeedback(false, 'Tiempo agotado. ' + q.info);

    idx++;
    setTimeout(loadQuestion, 3500);
}

// ---- Answer check -----------------------------------------------

function checkAnswer(choice, event) {
    if (answered) return;
    clearInterval(timer);
    answered = true;
    setButtonsDisabled(true);

    if (event && event.currentTarget) {
        addRipple(event.currentTarget);
    }

    var q         = shuffled[idx];
    var isCorrect = choice === q.color;

    if (isCorrect) {
        streak++;
        correct++;
        maxStreak = Math.max(maxStreak, streak);

        var bonus = streak >= 3 ? 2 : 1;
        score += bonus;

        if (streak >= 3) {
            var bonusEl = $('streak-bonus');
            bonusEl.classList.add('show');
            setTimeout(function() { bonusEl.classList.remove('show'); }, 1500);
        }

        $('sit-box').classList.add('correct-flash');
        showFeedback(true, q.info);

        var pts = $('pts');
        pts.textContent = score;
        pts.classList.remove('bump');
        void pts.offsetWidth;
        pts.classList.add('bump');

    } else {
        streak = 0;
        $('sit-box').classList.add('wrong-flash');
        $('sit-box').classList.add('shake');
        setTimeout(function() { $('sit-box').classList.remove('shake'); }, 400);
        showFeedback(false, q.info);
    }

    renderStreak();
    idx++;
    setTimeout(loadQuestion, 3500);
}

// ---- UI helpers -------------------------------------------------

function showFeedback(ok, msg) {
    $('feedback-area').innerHTML =
        '<div class="feedback-box ' + (ok ? 'feedback-correct' : 'feedback-wrong') + '">' +
            '<span class="feedback-mark">' + (ok ? '+' : 'x') + '</span>' +
            '<span class="feedback-text">' + (ok ? '' : 'Incorrecto. ') + msg + '</span>' +
        '</div>';
}

function renderStreak() {
    var dots = $('streak-dots');
    dots.innerHTML = '';
    for (var i = 0; i < 5; i++) {
        var d = document.createElement('span');
        d.className = 'dot' +
            (i < streak ? (streak >= 3 ? ' fire' : ' active') : '');
        dots.appendChild(d);
    }
}

function setButtonsDisabled(state) {
    ['btn-verde', 'btn-amarillo', 'btn-rojo'].forEach(function(id) {
        var el = $(id);
        if (el) el.disabled = state;
    });
}

function addRipple(btn) {
    var r = document.createElement('span');
    r.className = 'ripple';
    btn.appendChild(r);
    setTimeout(function() { r.remove(); }, 500);
}

// ---- Results ----------------------------------------------------

function showResults() {
    clearInterval(timer);

    var pct = Math.round((correct / shuffled.length) * 100);
    var badge, title, msg;

    if (pct >= 90) {
        badge = 'A+';
        title = 'Experto/a en Prevención';
        msg   = 'Tu conocimiento sobre prevención de ETS es sobresaliente. Eres un referente de salud sexual responsable.';
    } else if (pct >= 70) {
        badge = 'B+';
        title = 'Muy bien hecho';
        msg   = 'Tienes un buen nivel de conocimiento preventivo. Sigue informándote para alcanzar el 100%.';
    } else if (pct >= 50) {
        badge = 'C';
        title = 'Vas por buen camino';
        msg   = 'Tienes la base, pero aún hay áreas de mejora. Te recomendamos aprender más sobre métodos de protección y prevención.';
    } else {
        badge = 'D';
        title = 'Momento de aprender';
        msg   = 'La salud sexual es fundamental. Te invitamos a explorar recursos confiables sobre prevención de ETS y salud sexual.';
    }

    $('main-card').innerHTML =
        '<div class="result-screen">' +
            '<div class="result-badge">' + badge + '</div>' +
            '<h2 class="result-title">' + title + '</h2>' +
            '<p class="result-subtitle">' + pct + '% de respuestas correctas en esta partida</p>' +
            '<div class="result-stats">' +
                '<div class="stat-card"><span class="stat-num">' + correct + '</span><span class="stat-label">Correctas</span></div>' +
                '<div class="stat-card"><span class="stat-num">' + score + '</span><span class="stat-label">Puntos</span></div>' +
                '<div class="stat-card"><span class="stat-num">' + maxStreak + '</span><span class="stat-label">Racha max.</span></div>' +
            '</div>' +
            '<div class="result-msg">' + msg + '<br><br><strong>Recuerda:</strong> La información y la prevención son tus mejores aliados para una vida sexual saludable y responsable.</div>' +
            '<button class="btn-restart" onclick="startGame()">Jugar de nuevo</button>' +
        '</div>';
}

// ---- Button listeners -------------------------------------------

function attachButtonListeners() {
    $('btn-verde').addEventListener('click',    function(e) { checkAnswer('verde', e); });
    $('btn-amarillo').addEventListener('click', function(e) { checkAnswer('amarillo', e); });
    $('btn-rojo').addEventListener('click',     function(e) { checkAnswer('rojo', e); });
}

// ---- Template ---------------------------------------------------

function getGameHTML() {
    return '<div class="top-bar">' +
        '<span class="game-title">Semáforo ETS</span>' +
        '<div class="score-pill">Puntos <span class="score-num" id="pts">0</span></div>' +
    '</div>' +
    '<div class="progress-wrap">' +
        '<div class="progress-info"><span id="prog-label">Pregunta 1 de 10</span><span id="prog-pct">0%</span></div>' +
        '<div class="progress-bar"><div class="progress-fill" id="prog-fill" style="width:0%"></div></div>' +
    '</div>' +
    '<div class="streak-bar">' +
        '<span class="streak-label">Racha:</span>' +
        '<div class="streak-dots" id="streak-dots"></div>' +
        '<span class="streak-bonus" id="streak-bonus">+2 bonus!</span>' +
    '</div>' +
    '<div class="timer-ring">' +
        '<div class="timer-track"><div class="timer-fill" id="timer-fill" style="width:100%"></div></div>' +
        '<span class="timer-text" id="timer-text">15</span>' +
    '</div>' +
    '<div class="situation-box" id="sit-box">' +
        '<span class="category-tag" id="cat-tag">Cargando...</span>' +
        '<span class="situation-text" id="sit-text">Preparando situacion...</span>' +
        '<span class="hint-text" id="sit-hint"></span>' +
    '</div>' +
    '<div class="controls">' +
        '<button class="btn-choice btn-verde" id="btn-verde" onclick="checkAnswer(\'verde\', event)">' +
            '<span class="btn-dot"></span><span class="btn-label">Bajo / Nulo</span></button>' +
        '<button class="btn-choice btn-amarillo" id="btn-amarillo" onclick="checkAnswer(\'amarillo\', event)">' +
            '<span class="btn-dot"></span><span class="btn-label">Moderado</span></button>' +
        '<button class="btn-choice btn-rojo" id="btn-rojo" onclick="checkAnswer(\'rojo\', event)">' +
            '<span class="btn-dot"></span><span class="btn-label">Alto Riesgo</span></button>' +
    '</div>' +
    '<div id="feedback-area"></div>';
}

// ---- Init -------------------------------------------------------

startGame();
