// Elementos de la página
const escena = document.querySelector('#escena');
const lienzo = document.querySelector('#lienzo');
const ctx = lienzo.getContext('2d');
const pausa = document.querySelector('#pausa');
const noche = document.querySelector('#noche');
const amanecer = document.querySelector('#amanecer');
const sonido = document.querySelector('#sonido');
const ambiente = document.querySelector('#ambiente');
const mensaje = document.querySelector('#mensaje');

// Estado de la animación
const luces = [];
const cantidad = 80;
const puntero = { x: 0, y: 0, activo: false };
const encuentro = { x: 0, y: 0, segundos: 0 };
let ancho, alto, portada;
let deDia = false;
let enPausa = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let tiempo = 0;
let anterior = 0;
let fotograma;

function ajustarLienzo() {
    const escala = Math.min(window.devicePixelRatio, 2);
    portada = document.querySelector('.portada').getBoundingClientRect();
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    puntero.activo = false;
    encuentro.segundos = 0;

    for (const luz of luces) {
        luz.x = luz.origenX * ancho;
        luz.y = luz.origenY * alto;
    }
    dibujar();
}

// Cada luz tiene un origen, un tamaño y un ritmo
function crearLuces() {
    for (let i = 0; i < cantidad; i++) {
        luces.push({
            origenX: Math.random(),
            origenY: 0.23 + Math.random() * 0.69,
            radio: 1 + Math.random() ** 2 * 2.9,
            fase: Math.random() * Math.PI * 2,
            ritmo: 0.45 + Math.random() * 0.8
        });
    }
}

function moverLuz(luz, paso) {
    const angulo = tiempo * luz.ritmo + luz.fase;
    let destinoX = luz.origenX * ancho + Math.cos(angulo) * 38;
    let destinoY = luz.origenY * alto + Math.sin(angulo * 1.5) * 22;

    // Al amanecer el vuelo es más rápido y vertical
    if (deDia) {
        destinoY -= 36 + Math.sin(angulo * 2) * 27;
    }

    if (encuentro.segundos > 0) {
        // Al hacer clic se forma un remolino
        const radio = 12 + luz.ritmo * Math.min(ancho * 0.16, 88);
        const giro = luz.fase + tiempo * 1.7;
        destinoX = encuentro.x + Math.cos(giro) * radio;
        destinoY = encuentro.y + Math.sin(giro) * radio * 0.72;
    } else if (puntero.activo) {
        // Apartar las luces que están cerca del cursor
        const dx = destinoX - puntero.x;
        const dy = destinoY - puntero.y;
        const distancia = Math.hypot(dx, dy);
        const alcance = Math.min(ancho * 0.26, 155);

        if (distancia < alcance) {
            const direccion = Math.atan2(dy, dx);
            destinoX = puntero.x + Math.cos(direccion) * alcance;
            destinoY = puntero.y + Math.sin(direccion) * alcance;
        }
    }

    // Acercamiento gradual al destino
    const avance = 1 - Math.exp(-5 * paso);
    luz.x += (destinoX - luz.x) * avance;
    luz.y += (destinoY - luz.y) * avance;
}

function dibujar() {
    ctx.clearRect(0, 0, ancho, alto);
    for (const luz of luces) {
        // Menos brillo detrás del título
        const sobreTexto = luz.x > portada.left && luz.x < portada.right &&
                           luz.y > portada.top && luz.y < portada.bottom;
        ctx.globalAlpha = sobreTexto && encuentro.segundos <= 0 ? 0.22 : 1;
        const brillo = 0.74 + 0.26 * Math.sin(tiempo * 2.2 + luz.fase);
        const radio = luz.radio * brillo * (Math.min(ancho, alto) < 600 ? 0.66 : 1);
        const halo = ctx.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, radio * 7);
        halo.addColorStop(0, '#fffde5');
        halo.addColorStop(0.12, deDia ? '#fffacf' : '#fffaaf');
        halo.addColorStop(0.23, deDia ? '#ff963baf' : '#ffe15d99');
        halo.addColorStop(1, deDia ? '#ff842200' : '#ffdc3800');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(luz.x, luz.y, radio * 7, 0, Math.PI * 2);
        ctx.fill();
    }
}

// El paso depende del tiempo transcurrido entre cuadros
function animar(ahora) {
    const paso = Math.max(0, (ahora - anterior) / 1000);
    anterior = ahora;
    tiempo += paso * (deDia ? 1.6 : 1);
    encuentro.segundos = Math.max(0, encuentro.segundos - paso);

    for (const luz of luces) {
        moverLuz(luz, paso);
    }
    dibujar();
    fotograma = requestAnimationFrame(animar);
}

// Ratón y pantalla táctil
function abrirPaso(x, y) {
    if (enPausa) return;
    puntero.x = x;
    puntero.y = y;
    puntero.activo = true;
}

function reunir(x, y) {
    if (enPausa) return;
    encuentro.x = x;
    encuentro.y = y;
    encuentro.segundos = 2.6;
    puntero.activo = false;
}

let inicioX, inicioY;
let arrastre = false;

lienzo.addEventListener('pointerdown', (evento) => {
    inicioX = evento.offsetX;
    inicioY = evento.offsetY;
    arrastre = false;
});

lienzo.addEventListener('pointermove', (evento) => {
    const x = evento.offsetX;
    const y = evento.offsetY;
    if (Math.hypot(x - inicioX, y - inicioY) > 8) arrastre = true;
    abrirPaso(x, y);
});

lienzo.addEventListener('pointerup', (evento) => {
    if (!arrastre && evento.button === 0) reunir(evento.offsetX, evento.offsetY);
});

lienzo.addEventListener('pointerleave', () => {
    puntero.activo = false;
});

// Un mismo control modifica JavaScript y CSS
function cambiarAmbiente(esDia) {
    deDia = esDia;
    escena.classList.toggle('deDia', deDia);
    noche.setAttribute('aria-pressed', !deDia);
    amanecer.setAttribute('aria-pressed', deDia);
    dibujar();
}

noche.addEventListener('click', () => cambiarAmbiente(false));
amanecer.addEventListener('click', () => cambiarAmbiente(true));

function actualizarPausa() {
    escena.classList.toggle('enPausa', enPausa);
    pausa.querySelector('span').textContent = enPausa ? 'Reanudar' : 'Pausar';
    cancelAnimationFrame(fotograma);

    if (!enPausa) {
        anterior = performance.now();
        fotograma = requestAnimationFrame(animar);
    }
}

function alternarPausa() {
    enPausa = !enPausa;
    actualizarPausa();
}

pausa.addEventListener('click', alternarPausa);

// Teclado
document.addEventListener('keydown', (evento) => {
    if (evento.target.closest('button')) return;
    if (evento.code === 'Space') {
        evento.preventDefault();
        if (!evento.repeat) alternarPausa();
    }
});

lienzo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter' && !evento.key.startsWith('Arrow')) return;
    if (!puntero.activo) abrirPaso(ancho / 2, alto / 2);
    if (evento.key === 'Enter') reunir(puntero.x, puntero.y);
    if (!evento.key.startsWith('Arrow') || enPausa) return;
    evento.preventDefault();
    if (evento.key === 'ArrowLeft') puntero.x = Math.max(0, puntero.x - 35);
    if (evento.key === 'ArrowRight') puntero.x = Math.min(ancho, puntero.x + 35);
    if (evento.key === 'ArrowUp') puntero.y = Math.max(0, puntero.y - 35);
    if (evento.key === 'ArrowDown') puntero.y = Math.min(alto, puntero.y + 35);
});

// Sonido opcional
sonido.addEventListener('click', async () => {
    try {
        if (ambiente.paused) {
            ambiente.volume = 0.52;
            await ambiente.play();
        } else {
            ambiente.pause();
        }
        sonido.setAttribute('aria-pressed', !ambiente.paused);
        sonido.title = ambiente.paused ? 'Activar sonido' : 'Silenciar';
        sonido.setAttribute('aria-label', sonido.title);
    } catch {
        mensaje.textContent = 'No se pudo reproducir el audio.';
        setTimeout(() => mensaje.textContent = '', 3500);
    }
});

// Inicio
crearLuces();
ajustarLienzo();
document.fonts.ready.then(() => {
    portada = document.querySelector('.portada').getBoundingClientRect();
    dibujar();
});
window.addEventListener('resize', ajustarLienzo);
actualizarPausa();
