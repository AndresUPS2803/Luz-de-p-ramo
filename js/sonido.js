// Actividad 14: sonido y respuesta visual
const audioVisual = (() => {
    const pista = document.querySelector('#ambiente');
    const boton = document.querySelector('#sonido');
    const volumen = document.querySelector('#volumen');
    const escenaAudio = document.querySelector('#escena');
    const aviso = document.querySelector('#mensaje');
    let contexto, analizador, datos, salida, fuente;
    let activo = false, ocupado = false;
    let ultimoPaso = -Infinity, ultimoEncuentro = -Infinity;
    let ultimoX, ultimoY;
    const nivel = { graves: 0, medios: 0 };

    function iniciar() {
        if (contexto) return;
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw new Error('Web Audio no disponible');
        contexto = new Audio();
        analizador = contexto.createAnalyser();
        analizador.fftSize = 2048;
        analizador.smoothingTimeConstant = 0.8;
        datos = new Uint8Array(analizador.frequencyBinCount);
        salida = contexto.createGain();
        fuente = contexto.createMediaElementSource(pista);
        fuente.connect(analizador);
        analizador.connect(salida);
        salida.connect(contexto.destination);
        salida.gain.value = 0;
    }

    function ganancia() {
        if (salida) salida.gain.setTargetAtTime(activo ? Number(volumen.value) / 100 : 0, contexto.currentTime, 0.04);
    }

    function interfaz() {
        boton.setAttribute('aria-pressed', String(activo));
        boton.title = activo ? 'Pausar sonido' : 'Reproducir sonido';
        boton.setAttribute('aria-label', boton.title);
    }

    function reiniciarVisual() {
        nivel.graves = nivel.medios = 0;
        escenaAudio.style.setProperty('--pulso-audio', '0');
    }

    boton.addEventListener('click', async () => {
        if (ocupado) return;
        ocupado = true;
        boton.disabled = true;
        try {
            if (activo) {
                activo = false;
                ganancia();
                pista.pause();
                reiniciarVisual();
            } else {
                iniciar();
                // Ambas operaciones se solicitan desde el gesto del usuario.
                await Promise.all([contexto.resume(), pista.play()]);
                activo = true;
                ganancia();
            }
        } catch {
            activo = false;
            pista.pause();
            ganancia();
            reiniciarVisual();
            aviso.textContent = 'No se pudo reproducir el audio. Puedes seguir explorando.';
            setTimeout(() => aviso.textContent = '', 3500);
        } finally {
            interfaz();
            boton.disabled = false;
            ocupado = false;
        }
    });

    volumen.addEventListener('input', () => {
        ganancia();
        volumen.setAttribute('aria-valuetext', volumen.value + '%');
        if (Number(volumen.value) === 0) reiniciarVisual();
    });
    pista.addEventListener('error', () => {
        activo = false;
        ganancia();
        reiniciarVisual();
        interfaz();
    });

    // Efectos originales sintetizados: un soplo tonal y tres notas suaves.
    function nota(frecuencia, final, duracion, retraso, intensidad, tipo) {
        const inicio = contexto.currentTime + retraso;
        const oscilador = contexto.createOscillator();
        const envolvente = contexto.createGain();
        oscilador.type = tipo;
        oscilador.frequency.setValueAtTime(frecuencia, inicio);
        oscilador.frequency.exponentialRampToValueAtTime(final, inicio + duracion);
        envolvente.gain.setValueAtTime(0.0001, inicio);
        envolvente.gain.exponentialRampToValueAtTime(intensidad, inicio + 0.045);
        envolvente.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(envolvente);
        envolvente.connect(analizador);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion + 0.01);
        oscilador.onended = () => { oscilador.disconnect(); envolvente.disconnect(); };
    }

    function puedeSonar() {
        return activo && contexto.state === 'running' && Number(volumen.value) > 0;
    }

    function paso(x, y) {
        if (!puedeSonar()) return;
        const ahora = performance.now();
        const distancia = ultimoX === undefined ? Infinity : Math.hypot(x - ultimoX, y - ultimoY);
        if (ahora - ultimoPaso < 700 || distancia < 35) return;
        ultimoPaso = ahora;
        ultimoX = x; ultimoY = y;
        nota(380, 190, 0.32, 0, 0.055, 'sine');
    }

    function reunir() {
        if (!puedeSonar()) return;
        const ahora = performance.now();
        if (ahora - ultimoEncuentro < 450) return;
        ultimoEncuentro = ahora;
        [523.25, 659.25, 783.99].forEach((f, i) => nota(f, f * 0.99, 0.58, i * 0.11, 0.055, 'sine'));
    }

    function banda(desde, hasta) {
        const hz = contexto.sampleRate / analizador.fftSize;
        const a = Math.max(1, Math.ceil(desde / hz));
        const b = Math.min(datos.length - 1, Math.floor(hasta / hz));
        let suma = 0;
        for (let i = a; i <= b; i++) suma += datos[i];
        return b >= a ? suma / (b - a + 1) / 255 : 0;
    }

    function actualizar() {
        if (!puedeSonar()) { reiniciarVisual(); return; }
        analizador.getByteFrequencyData(datos);
        nivel.graves += (banda(40, 250) - nivel.graves) * 0.12;
        nivel.medios += (banda(250, 2500) - nivel.medios) * 0.12;
        const pulso = Math.min(1, nivel.graves * 0.65 + nivel.medios * 0.8);
        escenaAudio.style.setProperty('--pulso-audio', pulso.toFixed(3));
    }

    return { nivel, actualizar, paso, reunir, reiniciarVisual };
})();
