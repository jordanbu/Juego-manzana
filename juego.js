"use strict";

// Configuración de frutas
const fruits = [
    { name: 'Manzana', icon: '🍎', oxidationTime: 5000 },
    { name: 'Plátano', icon: '🍌', oxidationTime: 4000 },
    { name: 'Pera', icon: '🍐', oxidationTime: 5500 },
    { name: 'Aguacate', icon: '🥑', oxidationTime: 4500 },
];

// Datos educativos
const educationalFacts = [
    "La oxidación de frutas ocurre cuando la enzima polifenol oxidasa (PPO) reacciona con compuestos fenólicos en presencia de oxígeno.",
    "La vitamina C (ácido ascórbico) actúa como antioxidante natural inhibiendo la formación de quinonas y melaninas.",
    "El pH ácido inhibe la actividad de la PPO. Por eso el jugo de limón previene el pardeamiento.",
    "La refrigeración ralentiza la actividad enzimática, reduciendo la velocidad de oxidación.",
    "Los polifenoles son compuestos naturales que se oxidan formando pigmentos marrones (melaninas).",
    "El pardeamiento enzimático no solo afecta la apariencia, también reduce el valor nutricional de las frutas.",
];

// Variables del juego
let score = 0;
let lost = 0;
let level = 1;
let selectedAntioxidant = null;
let activeFruits = [];
let gameInterval;

// Elementos DOM
const scoreEl = document.getElementById('score');
const lostEl = document.getElementById('lost');
const levelEl = document.getElementById('level');
const fruitsContainer = document.getElementById('fruitsContainer');
const gameArea = document.getElementById('gameArea');
const educationalText = document.getElementById('educationalText');

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initAntioxidants();
    startGame();
    
    // Crear frutas iniciales
    setTimeout(createFruit, 500);
    setTimeout(createFruit, 1500);
});

// Configurar botones de antioxidantes
function initAntioxidants() {
    document.querySelectorAll('.antioxidant').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.antioxidant').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedAntioxidant = btn.dataset.antioxidant;
        });
    });
    
    // Auto-seleccionar primer antioxidante
    document.querySelector('.antioxidant').click();
}

// Crear una nueva fruta
function createFruit() {
    const fruit = fruits[Math.floor(Math.random() * fruits.length)];
    const fruitEl = document.createElement('div');
    fruitEl.className = 'fruit oxidizing';
    fruitEl.innerHTML = `
        <div class="fruit-icon">${fruit.icon}</div>
        <div class="fruit-name">${fruit.name}</div>
        <div class="oxidation-bar">
            <div class="oxidation-progress"></div>
        </div>
    `;

    const fruitData = {
        element: fruitEl,
        oxidationTime: Math.max(2000, fruit.oxidationTime - (level * 200)),
        startTime: Date.now(),
        saved: false
    };

    fruitEl.addEventListener('click', () => saveFruit(fruitData));

    fruitsContainer.appendChild(fruitEl);
    activeFruits.push(fruitData);

    updateOxidation(fruitData);
}

// Actualizar barra de oxidación
function updateOxidation(fruitData) {
    const interval = setInterval(() => {
        if (fruitData.saved) {
            clearInterval(interval);
            return;
        }

        const elapsed = Date.now() - fruitData.startTime;
        const progress = Math.min((elapsed / fruitData.oxidationTime) * 100, 100);
        
        const progressBar = fruitData.element.querySelector('.oxidation-progress');
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }

        if (progress >= 100) {
            clearInterval(interval);
            oxidizeFruit(fruitData);
        }
    }, 50);
}

// Salvar fruta
function saveFruit(fruitData) {
    if (fruitData.saved || !selectedAntioxidant) return;

    fruitData.saved = true;
    fruitData.element.classList.remove('oxidizing');
    fruitData.element.classList.add('saved');
    
    createParticle('✨', fruitData.element);
    
    score++;
    scoreEl.textContent = score;

    setTimeout(() => {
        fruitData.element.remove();
        activeFruits = activeFruits.filter(f => f !== fruitData);
    }, 1000);

    // Subir de nivel cada 5 frutas salvadas
    if (score % 5 === 0) {
        level++;
        levelEl.textContent = level;
        showLevelUp();
    }

    // Cambiar dato educativo
    educationalText.textContent = educationalFacts[Math.floor(Math.random() * educationalFacts.length)];
}

// Oxidar fruta (perdida)
function oxidizeFruit(fruitData) {
    fruitData.saved = true;
    fruitData.element.classList.remove('oxidizing');
    fruitData.element.classList.add('oxidized');
    
    createParticle('💔', fruitData.element);
    
    lost++;
    lostEl.textContent = lost;

    setTimeout(() => {
        fruitData.element.remove();
        activeFruits = activeFruits.filter(f => f !== fruitData);
    }, 2000);

    // Game over si se pierden 10 frutas
    if (lost >= 10) {
        endGame();
    }
}

// Crear partícula de efecto
function createParticle(emoji, targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = emoji;
    particle.style.left = rect.left + rect.width / 2 + 'px';
    particle.style.top = rect.top + 'px';
    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 2000);
}

// Mostrar subida de nivel
function showLevelUp() {
    const levelUpEl = document.createElement('div');
    levelUpEl.className = 'particle';
    levelUpEl.textContent = '⬆️ Nivel ' + level;
    levelUpEl.style.left = '50%';
    levelUpEl.style.top = '50%';
    levelUpEl.style.fontSize = '3em';
    document.body.appendChild(levelUpEl);

    setTimeout(() => levelUpEl.remove(), 2000);
}

// Iniciar juego
function startGame() {
    // Generar frutas a intervalos
    gameInterval = setInterval(() => {
        if (activeFruits.length < 4 + Math.floor(level / 2)) {
            createFruit();
        }
    }, Math.max(1000, 2000 - (level * 100)));
}

// Terminar juego
function endGame() {
    clearInterval(gameInterval);
    
    gameArea.innerHTML = `
        <div class="game-over">
            <h2>¡Juego Terminado! 😢</h2>
            <p>Salvaste <strong>${score}</strong> frutas de la oxidación</p>
            <p>Alcanzaste el nivel <strong>${level}</strong></p>
            <div class="educational-info">
                <h3>🎓 Recuerda:</h3>
                <p>En la vida real, puedes evitar la oxidación de frutas usando jugo de limón, manteniéndolas refrigeradas o usando recubrimientos comestibles. ¡La química está en todas partes!</p>
            </div>
            <button class="btn-restart" onclick="location.reload()">🔄 Jugar de Nuevo</button>
        </div>
    `;
}