const canvas = document.getElementById('coinCanvas');
const ctx = canvas.getContext('2d');

// Variables
let caraCount = 0;
let cruzCount = 0;
let userHits = 0;
let totalUserAttempts = 0;
let prediction = 'Cara';
let isRunning = false;

function setPrediction(choice) {
    if (isRunning) return;
    prediction = choice;
    document.getElementById('btnCara').classList.toggle('active', choice === 'Cara');
    document.getElementById('btnCruz').classList.toggle('active', choice === 'Cruz');
}

function drawCoin(side, angle = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(Math.abs(Math.cos(angle)), 1); 
    
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.fillStyle = "#d4af37";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fillStyle = side === 'Cara' ? '#f1c40f' : '#3498db';
    ctx.fill();
    
    ctx.fillStyle = side === 'Cara' ? "#000" : "#fff";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText(side.toUpperCase(), 0, 7);
    ctx.restore();
}

function updateDisplay() {
    const total = caraCount + cruzCount;
    
    // Stats de la moneda
    document.getElementById('countCara').innerText = caraCount;
    document.getElementById('countCruz').innerText = cruzCount;
    document.getElementById('percCara').innerText = total ? ((caraCount / total) * 100).toFixed(2) + "%" : "0.00%";
    document.getElementById('percCruz').innerText = total ? ((cruzCount / total) * 100).toFixed(2) + "%" : "0.00%";
    
    // Stats del Jugador (Aciertos)
    document.getElementById('userHits').innerText = userHits;
    const accuracy = totalUserAttempts ? ((userHits / totalUserAttempts) * 100).toFixed(2) : "0.00";
    document.getElementById('userAccuracy').innerText = accuracy + "%";
}

function addHistory(res) {
    const log = document.getElementById('historyLog');
    const d = document.createElement('div');
    d.className = 'dot';
    d.style.background = res === 'Cara' ? '#f1c40f' : '#3498db';
    d.style.color = res === 'Cara' ? '#000' : '#fff';
    d.innerText = res[0];
    log.prepend(d);
    if(log.childNodes.length > 25) log.removeChild(log.lastChild);
}

// Función auxiliar para esperar tiempo (ms)
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function animateToss() {
    return new Promise(resolve => {
        const result = Math.random() < 0.5 ? 'Cara' : 'Cruz';
        let angle = 0;
        const start = Date.now();
        const duration = 400;

        function step() {
            const elapsed = Date.now() - start;
            if (elapsed < duration) {
                angle += 0.6;
                drawCoin(angle % (Math.PI * 2) < Math.PI ? 'Cara' : 'Cruz', angle);
                requestAnimationFrame(step);
            } else {
    
                if (result === 'Cara') caraCount++; else cruzCount++;
                
                
                totalUserAttempts++;
                if (result === prediction) userHits++;
                
                addHistory(result);
                updateDisplay();
                drawCoin(result, 0);
                resolve(result);
            }
        }
        step();
    });
}

async function tossCoin() {
    if (isRunning) return;
    isRunning = true;
    toggleButtons(true);
    const res = await animateToss();
    
    const feedback = document.getElementById('feedback');
    feedback.innerText = (res === prediction) ? "¡SÍ! ACERTASTE " : "FALLASTE, SALIÓ " + res.toUpperCase();
    feedback.style.color = (res === prediction) ? "#2ecc71" : "#e74c3c";
    
    isRunning = false;
    toggleButtons(false);
}

async function multiToss(n) {
    if (isRunning) return;
    isRunning = true;
    toggleButtons(true);
    
    for(let i = 0; i < n; i++) {
        document.getElementById('feedback').innerText = `Tiro ${i+1} de ${n}...`;
        document.getElementById('feedback').style.color = "#ffd700";
        
        await animateToss();
        await wait(500);
    }
    
    document.getElementById('feedback').innerText = "RONDA DE 20 COMPLETADA";
    isRunning = false;
    toggleButtons(false);
}

function bulkToss(n) {
    if (isRunning) return;
    for(let i=0; i<n; i++) {
        const res = Math.random() < 0.5 ? 'Cara' : 'Cruz';
        totalUserAttempts++;
        if (res === 'Cara') caraCount++; else cruzCount++;
        if (res === prediction) userHits++;
        addHistory(res);
    }
    updateDisplay();
    drawCoin(Math.random() < 0.5 ? 'Cara' : 'Cruz', 0);
    document.getElementById('feedback').innerText = `PROCESADOS ${n} TIROS INSTANTÁNEOS`;
}

function toggleButtons(state) {
    document.getElementById('btn1').disabled = state;
    document.getElementById('btn20').disabled = state;
    document.getElementById('btn100').disabled = state;
}

drawCoin('Cara');

function toggleTeoria() {
    const seccion = document.getElementById('seccion-teoria');
    const boton = document.getElementById('btn-toggle'); 
    
    if (seccion.style.display === 'none' || seccion.style.display === '') {
        seccion.style.display = 'block';
        boton.innerText = 'OCULTAR ANÁLISIS';
        seccion.scrollIntoView({ behavior: 'smooth' });
    } else {
        seccion.style.display = 'none';
        boton.innerText = '¿POR QUÉ FALLA MI PREDICCIÓN?';
    }
}
