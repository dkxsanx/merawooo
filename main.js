/* ==========================================================
   main.js — Lógica principal
   Secciones:
     1. Utilidades
     2. AuthService  ← único punto que toca los datos (migrable a backend)
     3. Visor de fotografías (Lightbox)
     4. Construcción de la carta (mensaje + fotos intercaladas + efectos)
     5. Flujo de pantallas (nombre → contraseña → carta)
   ========================================================== */
(() => {
    'use strict';

    const CONFIG = {
        maxIntentos: 5,        // intentos fallidos antes de bloquear un momento
        bloqueoSegundos: 15,   // duración del bloqueo
        retardoRed: 450        // simula la latencia de un servidor real (ms)
    };

    /* ======================================================
       1. UTILIDADES
       ====================================================== */
    const $ = (s, r = document) => r.querySelector(s);
    const esperar = ms => new Promise(r => setTimeout(r, ms));

    const esc = t => String(t == null ? '' : t)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    const el = (tag, clase, html) => {
        const n = document.createElement(tag);
        if (clase) n.className = clase;
        if (html != null) n.innerHTML = html;
        return n;
    };

    const sinTildes = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
    const limpiarNombre = t => String(t || '').trim().replace(/\s+/g, ' ');
    const claveNombre = t => sinTildes(limpiarNombre(t)).toLowerCase();
    const clavePass = t => sinTildes(String(t || '').trim()).toLowerCase().replace(/[^a-z0-9]/g, '');

    let toastTimer = 0;
    function toast(msg) {
        const t = $('#toast');
        t.textContent = msg;
        t.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove('visible'), 3800);
    }

    function normalizarImagenes(lista) {
        return (Array.isArray(lista) ? lista : [])
            .map(i => typeof i === 'string' ? { src: i, pie: '' } : { src: i && i.src, pie: (i && i.pie) || '' })
            .filter(i => i.src);
    }

    /* ======================================================
       2. AUTH SERVICE
       Hoy lee de usuarios.js. Para usar un servidor real,
       reemplaza el cuerpo de estas dos funciones por fetch():
         identificar(nombre)        → POST /api/identificar
         verificar(id, password)    → POST /api/verificar
       Mientras devuelvan la misma forma de objeto, NO hay que
       cambiar nada de la interfaz.
       ====================================================== */
    const AuthService = {
        _tokens: new Map(),

        async identificar(entrada) {
            await esperar(CONFIG.retardoRed);
            const k = claveNombre(entrada);
            const id = Object.keys(usuarios).find(
                clave => claveNombre(clave) === k || claveNombre(usuarios[clave].nombre) === k
            );
            if (!id) return { ok: false };
            // Solo se expone lo necesario para la etapa 2: nunca la contraseña ni la carta.
            return { ok: true, id, nombre: usuarios[id].nombre, pista: usuarios[id].pista };
        },

        async verificar(id, password) {
            await esperar(CONFIG.retardoRed);
            const u = usuarios[id];
            if (!u) return { ok: false };
            const correcta = u.passwordExacta
                ? String(password).trim() === String(u.password)
                : clavePass(password) === clavePass(u.password);
            if (!correcta) return { ok: false };

            const token = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : String(Math.random()).slice(2) + Date.now();
            this._tokens.set(id, token);

            const { password: _omitida, pista: _pista, ...carta } = u;
            carta.imagenes = normalizarImagenes(carta.imagenes);
            return { ok: true, id, token, carta };
        },

        sesionValida(s) { return !!s && this._tokens.get(s.id) === s.token; },
        cerrar(id) { this._tokens.delete(id); }
    };

    /* ======================================================
       3. LIGHTBOX
       ====================================================== */
    const Lightbox = {
        raiz: $('#lightbox'),
        img: $('#lightbox img'),
        pie: $('#lightbox figcaption'),
        cont: $('.lb-contador'),
        lista: [], i: 0, previo: null,

        init() {
            $('.lb-cerrar').addEventListener('click', () => this.cerrar());
            $('.lb-prev').addEventListener('click', () => this.mover(-1));
            $('.lb-next').addEventListener('click', () => this.mover(1));
            this.raiz.addEventListener('click', e => {
                if (e.target === this.raiz) this.cerrar();
            });
            this.teclas = e => {
                if (e.key === 'Escape') this.cerrar();
                else if (e.key === 'ArrowLeft') this.mover(-1);
                else if (e.key === 'ArrowRight') this.mover(1);
            };
            let x0 = null;
            this.raiz.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
            this.raiz.addEventListener('touchend', e => {
                if (x0 == null) return;
                const dx = e.changedTouches[0].clientX - x0;
                if (Math.abs(dx) > 50) this.mover(dx < 0 ? 1 : -1);
                x0 = null;
            });
            this.img.addEventListener('error', () => {
                this.img.alt = 'No se pudo cargar la fotografía';
                this.pie.textContent = 'No se pudo cargar la fotografía.';
            });
        },

        abrir(lista, indice) {
            this.lista = lista; this.i = indice;
            this.previo = document.activeElement;
            this.raiz.classList.toggle('una', lista.length < 2);
            this.mostrar(false);
            this.raiz.classList.add('abierto');
            this.raiz.setAttribute('aria-hidden', 'false');
            document.addEventListener('keydown', this.teclas);
            $('.lb-cerrar').focus({ preventScroll: true });
        },

        mostrar(animar) {
            const poner = () => {
                const f = this.lista[this.i];
                this.img.src = f.src;
                this.img.alt = f.pie || `Fotografía ${this.i + 1}`;
                this.pie.textContent = f.pie || '';
                this.cont.textContent = `${this.i + 1} / ${this.lista.length}`;
                this.img.classList.remove('cambiando');
            };
            if (!animar) return poner();
            this.img.classList.add('cambiando');
            setTimeout(poner, 180);
        },

        mover(d) {
            if (this.lista.length < 2) return;
            this.i = (this.i + d + this.lista.length) % this.lista.length;
            this.mostrar(true);
        },

        cerrar() {
            this.raiz.classList.remove('abierto');
            this.raiz.setAttribute('aria-hidden', 'true');
            document.removeEventListener('keydown', this.teclas);
            if (this.previo && this.previo.focus) this.previo.focus({ preventScroll: true });
        }
    };

    /* ======================================================
       4. CARTA
       ====================================================== */
    const pantallaCarta = $('#pantalla-carta');
    const raizCarta = $('#carta-root');
    let sesion = null;          // solo existe tras verificar nombre + contraseña
    let acceso = null;          // resultado de identificar() (id, nombre, pista)
    let cartaActiva = null;     // { particulas, audio }

    /* --- Texto en línea: **destacado**, ==resaltado==, *cursiva*, ||secreto|| --- */
    function enLinea(txt) {
        return esc(txt)
            .replace(/\|\|(.+?)\|\|/g, '<span class="secreto" tabindex="0">$1</span>')
            .replace(/\*\*(.+?)\*\*/g, '<strong class="destacado">$1</strong>')
            .replace(/==(.+?)==/g, '<mark>$1</mark>')
            .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>');
    }

    /* --- Mensaje: texto libre → bloques --- */
    const RE_FOTO = /^\[fotos?\s*:?\s*([\d\s,;-]*)\]$/i;

    function numerosDeMarca(txt) {
        const out = [];
        String(txt || '').split(/[\s,;]+/).filter(Boolean).forEach(parte => {
            const r = /^(\d+)-(\d+)$/.exec(parte);
            if (r) { for (let n = +r[1]; n <= +r[2] && n - +r[1] < 30; n++) out.push(n - 1); }
            else if (/^\d+$/.test(parte)) out.push(+parte - 1);
        });
        return out.filter(n => n >= 0);
    }

    function parsearBloques(texto) {
        const bloques = [];
        let actual = [];
        const cerrar = () => { if (actual.length) { bloques.push({ lineas: actual }); actual = []; } };

        String(texto || '').replace(/\r/g, '').split('\n').map(l => l.trim()).forEach(l => {
            if (l === '') return cerrar();
            const marca = RE_FOTO.exec(l);
            if (marca) { cerrar(); bloques.push({ tipo: 'foto', idx: numerosDeMarca(marca[1]) }); return; }
            if (/^(#{1,2}\s|---+$)/.test(l)) { cerrar(); bloques.push({ lineas: [l] }); return; }
            actual.push(l);
        });
        cerrar();

        bloques.forEach(b => {
            if (b.tipo === 'foto') return;
            const p = b.lineas[0];
            b.tipo = /^---+$/.test(p) ? 'sep'
                : p.startsWith('## ') ? 'sub'
                : p.startsWith('# ') ? 'titulo'
                : p.startsWith('> ') ? 'frase'
                : p.startsWith('~ ') ? 'firma'
                : 'parrafo';
        });
        return bloques;
    }

    function bloqueANodo(b) {
        const p = b.lineas[0];
        let nodo;
        switch (b.tipo) {
            case 'sep':    nodo = el('div', 'msg-sep'); nodo.setAttribute('role', 'separator'); break;
            case 'sub':    nodo = el('h3', 'msg-sub', enLinea(p.slice(3))); break;
            case 'titulo': nodo = el('h2', 'msg-titulo', enLinea(p.slice(2))); break;
            case 'frase':  nodo = el('blockquote', 'msg-frase', b.lineas.map(l => enLinea(l.replace(/^>\s?/, ''))).join('<br>')); break;
            case 'firma':  nodo = el('p', 'msg-firma', b.lineas.map(l => enLinea(l.replace(/^~\s?/, ''))).join('<br>')); break;
            default:       nodo = el('p', 'msg-parrafo', b.lineas.map(enLinea).join('<br>'));
        }
        nodo.classList.add('revelar');
        return nodo;
    }

    /* --- Una fotografía dentro del flujo de lectura --- */
    function crearFoto(imagenes, indice, o, n, ladoFijo) {
        const im = imagenes[indice];
        const fig = el('figure', 'foto-inline revelar');
        fig.dataset.lado = ladoFijo || o.lados[n % o.lados.length];
        fig.dataset.pie = im.pie || '';
        fig.style.setProperty('--rot', ((indice % 2 ? 1 : -1) * (1 + ((indice * 37) % 25) / 10)).toFixed(1) + 'deg');

        const b = el('button', o.item);
        b.type = 'button';
        b.setAttribute('aria-label', `Ampliar fotografía ${indice + 1}${im.pie ? ': ' + im.pie : ''}`);

        const img = new Image();
        img.loading = 'lazy';
        img.decoding = 'async';
        img.alt = im.pie || `Fotografía ${indice + 1}`;
        img.src = im.src;
        img.addEventListener('error', () => { b.classList.add('sin-imagen'); img.remove(); });
        b.appendChild(img);

        if (im.pie) {
            const p = el('span', 'pie');
            p.textContent = im.pie;
            b.appendChild(p);
        }
        b.addEventListener('click', () => Lightbox.abrir(imagenes, indice));
        fig.appendChild(b);
        return fig;
    }

    /* --- Cuerpo completo: texto + fotos intercaladas mientras se lee ---
       · Sin marcas [foto] en el mensaje → se reparten solas, de forma pareja.
       · Con marcas [foto], [foto 2], [foto 1,3] → van exactamente ahí.
       · Fotos sin colocar (o diseno.fotos = "final") → galería al final. */
    function construirCuerpo(d, opciones) {
        const o = Object.assign({ item: 'foto', lados: ['izq', 'der'] }, opciones);
        const imgs = d.imagenes || [];
        const di = d.diseno || {};
        const modo = di.fotos === 'final' ? 'final' : 'intercaladas';
        const bloques = parsearBloques(d.mensaje);
        const usadas = new Set();
        const despues = new Map();     // índice de bloque → fotos que van tras él
        const hayMarcas = bloques.some(b => b.tipo === 'foto');

        if (modo === 'intercaladas' && !hayMarcas && imgs.length) {
            const firma = bloques.findIndex(b => b.tipo === 'firma');
            const limite = firma === -1 ? bloques.length : firma;
            const cand = [];
            bloques.forEach((b, i) => { if (i < limite && (b.tipo === 'parrafo' || b.tipo === 'frase')) cand.push(i); });
            if (cand.length) {
                imgs.forEach((_, k) => {
                    const c = cand[Math.min(cand.length - 1, Math.floor((k + 1) * cand.length / (imgs.length + 1)))];
                    if (!despues.has(c)) despues.set(c, []);
                    despues.get(c).push(k);
                    usadas.add(k);
                });
            }
        }

        const frag = document.createDocumentFragment();
        let nLado = 0;
        const colocar = lista => {
            lista = lista.filter(i => imgs[i]);
            if (!lista.length) return;
            if (lista.length === 1) { frag.appendChild(crearFoto(imgs, lista[0], o, nLado++)); return; }
            const g = el('div', 'foto-grupo');
            lista.forEach(i => g.appendChild(crearFoto(imgs, i, o, 0, 'centro')));
            frag.appendChild(g);
        };

        bloques.forEach((b, i) => {
            if (b.tipo === 'foto') {
                let lista = b.idx;
                if (!lista.length) { const libre = imgs.findIndex((_, k) => !usadas.has(k)); lista = libre === -1 ? [] : [libre]; }
                lista.forEach(k => usadas.add(k));
                colocar(lista);
                return;
            }
            frag.appendChild(bloqueANodo(b));
            if (despues.has(i)) colocar(despues.get(i));
        });

        const resto = imgs.map((_, i) => i).filter(i => !usadas.has(i));
        if (resto.length) {
            const sec = el('section', 'galeria-final');
            sec.appendChild(el('h2', 'seccion-titulo revelar', esc(d.tituloGaleria || 'Recuerdos')));
            const grid = el('div', 'galeria-grid');
            resto.forEach(i => grid.appendChild(crearFoto(imgs, i, o, 0, 'centro')));
            sec.appendChild(grid);
            frag.appendChild(sec);
        }
        return frag;
    }

    /* --- Música opcional --- */
    
function crearMusica(src) {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.55;
    audio.preload = 'auto';

    const caja = el('div', 'musica');

    const bPlay = el('button', 'btn-carta', '❚❚');
    bPlay.type = 'button';
    bPlay.setAttribute('aria-label', 'Pausar música');

    const estado = sonando => {
        bPlay.textContent = sonando ? '❚❚' : '♪';
        bPlay.classList.toggle('activo', sonando);
        bPlay.setAttribute(
            'aria-label',
            sonando ? 'Pausar música' : 'Reproducir música'
        );
    };

    // Intentar reproducir automáticamente
    const reproducir = () => {
        audio.play()
            .then(() => estado(true))
            .catch(() => estado(false));
    };

    // Botón para pausar y reanudar
    bPlay.addEventListener('click', () => {
        if (audio.paused) {
            reproducir();
        } else {
            audio.pause();
            estado(false);
        }
    });

    audio.addEventListener('play', () => estado(true));
    audio.addEventListener('pause', () => estado(false));

    audio.addEventListener('error', () => {
        estado(false);
        toast('No se encontró el archivo de música.');
    });

    caja.append(bPlay);

    // Iniciar música automáticamente
    reproducir();

    return { caja, audio };
}


    const EFECTOS_VALIDOS = ['grano', 'vineta', 'linterna', 'luz', 'rayas'];

    function iniciarCarta(s) {
        // Barrera de seguridad: solo se construye con una sesión verificada
        if (!AuthService.sesionValida(s)) { volverAlInicio(true); return; }

        const d = s.carta;
        const di = d.diseno || {};
        const plantilla = (Plantillas.registro[di.plantilla || di.tema]) ? (di.plantilla || di.tema) : 'sobre';
        const def = Plantillas.def[plantilla] || {};
        const niv = AnimNiveles.nivel(di.animacion || def.animacion);

        raizCarta.innerHTML = '';
        raizCarta.className = `carta plantilla-${plantilla}`;
        const set = (k, v) => { if (v) raizCarta.style.setProperty(k, v); };
        set('--fondo', di.fondo); set('--principal', di.principal); set('--secundario', di.secundario);
        set('--realce', di.realce || di.secundario);
        set('--texto', di.texto); set('--papel', di.papel);
        set('--fuente-titulo', di.fuenteTitulo); set('--fuente-texto', di.fuenteTexto);
        raizCarta.style.setProperty('--dur', niv.dur);
        raizCarta.dataset.apTexto = di.aparicionTexto || def.aparicionTexto || 'subir';
        raizCarta.dataset.apFotos = di.aparicionFotos || def.aparicionFotos || 'subir';

        // Partículas
        const canvas = el('canvas', 'carta-particulas');
        canvas.setAttribute('aria-hidden', 'true');
        raizCarta.appendChild(canvas);

        // Efectos de ambiente: grano, viñeta, linterna, luz, rayas
        const efectos = [].concat(di.efectos || def.efectos || []).filter(n => EFECTOS_VALIDOS.includes(n));
        if (efectos.length) {
            const capa = el('div', 'fx-capa');
            capa.setAttribute('aria-hidden', 'true');
            efectos.forEach(n => capa.appendChild(el('div', 'fx fx-' + n)));
            raizCarta.appendChild(capa);
        }

        // Barra superior: cerrar + música
        const barra = el('div', 'carta-barra');
        const bCerrar = el('button', 'btn-carta', '✕ <span class="txt">&nbsp;Cerrar carta</span>');
        bCerrar.type = 'button';
        bCerrar.setAttribute('aria-label', 'Cerrar la carta y volver al inicio');
        bCerrar.addEventListener('click', () => volverAlInicio(false));
        barra.appendChild(bCerrar);

        let musica = null;
        if (d.musica) { musica = crearMusica(d.musica); barra.appendChild(musica.caja); }
        raizCarta.appendChild(barra);

        const colores = (di.coloresParticulas && di.coloresParticulas.length)
            ? di.coloresParticulas : (def.coloresParticulas || [di.secundario || '#bbb', di.principal || '#888']);
        const particulas = new Particulas(canvas, {
            tipos: AnimNiveles.resolverTipos(di.decoracion || def.decoracion),
            colores, cantidad: niv.cantidad, velocidad: niv.velocidad, reactivo: true
        });

        // Plantilla
        let abierta = false;
        const util = {
            el, esc,
            cuerpo: (datos, opciones) => construirCuerpo(datos, opciones),
            abrirLightbox: (l, i) => Lightbox.abrir(l, i),
            explosion: (x, y, n) => particulas.explosion(x, y, n),
            esperar,
            vivo: () => raizCarta.isConnected && !!cartaActiva,
            abrir: () => {
                if (abierta) return;
                abierta = true;
                if (puerta) { puerta.classList.add('fuera'); setTimeout(() => puerta.remove(), 1300); }
                pantallaCarta.style.overflowY = '';
                contenido.classList.add('visible');
                pantallaCarta.scrollTop = 0;
                contenido.querySelectorAll('[data-letras]').forEach(Efectos.letras);
                Reveal.iniciar(pantallaCarta, contenido);
                Parallax.iniciar(contenido, niv.parallax);
                ParalajeScroll.iniciar(pantallaCarta, raizCarta, contenido);
            }
        };

        cartaActiva = { particulas, audio: musica && musica.audio };
        const construida = Plantillas.obtener(plantilla)(d, util);
        const contenido = construida.contenido;
        const puerta = construida.puerta;
        contenido.classList.add('carta-contenido');
        raizCarta.appendChild(contenido);
        if (puerta) { raizCarta.appendChild(puerta); pantallaCarta.style.overflowY = 'hidden'; }
        else util.abrir();

        document.title = d.titulo || 'Una carta para ti';
    }

    function limpiarCarta() {
        if (cartaActiva) {
            cartaActiva.particulas.detener();
            if (cartaActiva.audio) { cartaActiva.audio.pause(); cartaActiva.audio.removeAttribute('src'); }
            cartaActiva = null;
        }
        Reveal.detener(); Parallax.detener(); ParalajeScroll.detener(); Lightbox.cerrar();
        if (sesion) AuthService.cerrar(sesion.id);
        sesion = null; acceso = null;
        raizCarta.innerHTML = '';
        raizCarta.removeAttribute('style');
        raizCarta.removeAttribute('data-ap-texto');
        raizCarta.removeAttribute('data-ap-fotos');
        pantallaCarta.style.overflowY = '';
        pantallaCarta.scrollTop = 0;
        document.title = 'Hay algo especial esperándote…';
    }

    /* ======================================================
       5. FLUJO DE PANTALLAS
       ====================================================== */
    Cursor.iniciar();

    const fondo = new Particulas($('#canvas-fondo'), {
        tipos: ['niebla', 'ceniza', 'ceniza', 'polvo', 'brasas'],
        colores: ['#8f8a99', '#a56376', '#6f6a80', '#bdb4c2', '#7a5a8a'],
        cantidad: 60, velocidad: .55, reactivo: true
    });

    const formNombre = $('#form-nombre'), inputNombre = $('#input-nombre'), errNombre = $('#error-nombre'), btnNombre = $('#btn-nombre');
    const formPass = $('#form-password'), inputPass = $('#input-password'), errPass = $('#error-password'), btnPass = $('#btn-password');
    const btnVer = $('#btn-ver'), btnVolver = $('#btn-volver');

    function mostrarPantalla(id) {
        const nueva = $('#pantalla-' + id);
        const actual = $('.pantalla.activa');
        if (actual === nueva) return;
        if (actual) {
            actual.classList.add('saliendo');
            setTimeout(() => actual.classList.remove('activa', 'saliendo'), 450);
        }
        setTimeout(() => nueva.classList.add('activa'), actual ? 450 : 0);
    }

    function mostrarError(nodo, msg) {
        nodo.textContent = msg;
        nodo.classList.add('visible');
    }
    function ocultarError(nodo) { nodo.classList.remove('visible'); }
    function cargando(btn, si) { btn.disabled = si; btn.classList.toggle('cargando', si); }

    /* --- Etapa 1: nombre --- */
    inputNombre.addEventListener('input', () => ocultarError(errNombre));

    formNombre.addEventListener('submit', async e => {
        e.preventDefault();
        const valor = limpiarNombre(inputNombre.value);
        const tarjeta = $('#tarjeta-nombre');

        if (!valor) { mostrarError(errNombre, 'Escribe tu nombre para continuar.'); Efectos.sacudir(tarjeta); inputNombre.focus(); return; }
        if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(valor)) {
            mostrarError(errNombre, 'Usa solo letras en tu nombre (sin números ni símbolos).');
            Efectos.sacudir(tarjeta); return;
        }

        cargando(btnNombre, true);
        let res;
        try { res = await AuthService.identificar(valor); }
        catch (err) { res = null; console.error(err); }
        cargando(btnNombre, false);

        if (!res) { mostrarError(errNombre, 'Algo salió mal. Inténtalo de nuevo en un momento.'); return; }
        if (!res.ok) {
            mostrarError(errNombre, 'No encontré ningún acceso asociado a ese nombre. Revisa cómo lo escribiste e inténtalo otra vez.');
            Efectos.sacudir(tarjeta); return;
        }

        acceso = res;                       // solo { id, nombre, pista } de ESTA persona
        intentos = 0; bloqueadoHasta = 0;
        $('#saludo').textContent = `Hola, ${res.nombre}`;
        $('#pista-texto').textContent = res.pista;
        inputPass.value = ''; ocultarError(errPass);
        mostrarPantalla('password');
        setTimeout(() => inputPass.focus({ preventScroll: true }), 1200);
    });

    /* --- Etapa 2: contraseña --- */
    let intentos = 0, bloqueadoHasta = 0;

    inputPass.addEventListener('input', () => ocultarError(errPass));

    btnVer.addEventListener('click', () => {
        const visible = inputPass.type === 'text';
        inputPass.type = visible ? 'password' : 'text';
        btnVer.setAttribute('aria-pressed', String(!visible));
        btnVer.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
        inputPass.focus();
    });

    btnVolver.addEventListener('click', () => {
        acceso = null; inputNombre.value = ''; inputPass.value = '';
        inputPass.type = 'password'; btnVer.setAttribute('aria-pressed', 'false');
        ocultarError(errNombre); ocultarError(errPass);
        mostrarPantalla('nombre');
        setTimeout(() => inputNombre.focus({ preventScroll: true }), 1100);
    });

    formPass.addEventListener('submit', async e => {
        e.preventDefault();
        const tarjeta = $('#tarjeta-password');
        if (!acceso) { volverAlInicio(true); return; }

        const resto = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
        if (resto > 0) { mostrarError(errPass, `Demasiados intentos. Espera ${resto} s y vuelve a probar.`); Efectos.sacudir(tarjeta); return; }

        const valor = inputPass.value;
        if (!valor.trim()) { mostrarError(errPass, 'Escribe la contraseña para continuar.'); Efectos.sacudir(tarjeta); inputPass.focus(); return; }

        cargando(btnPass, true);
        let res;
        try { res = await AuthService.verificar(acceso.id, valor); }
        catch (err) { res = null; console.error(err); }
        cargando(btnPass, false);

        if (!res) { mostrarError(errPass, 'Algo salió mal. Inténtalo de nuevo en un momento.'); return; }

        if (!res.ok) {
            intentos++;
            if (intentos >= CONFIG.maxIntentos) {
                bloqueadoHasta = Date.now() + CONFIG.bloqueoSegundos * 1000;
                intentos = 0;
                mostrarError(errPass, `Pasado de bruto al parecer, ve y me preguntas mientras se desbloquea otra vez JAJAJA ${CONFIG.bloqueoSegundos} s.`);
            } else {
                mostrarError(errPass, 'Uy q bruto.');
            }
            Efectos.sacudir(tarjeta);
            inputPass.select();
            return;
        }

        // ¡Correcta! Transición cinematográfica hacia la carta
        sesion = res;
        const di = res.carta.diseno || {};
        const luz = `radial-gradient(circle at 50% 55%, ${di.secundario || '#999'}, ${di.principal || '#444'} 70%, ${'#050406'} 100%)`;
        inputPass.value = '';
        formPass.querySelectorAll('button').forEach(b => { b.disabled = true; });

        await Transicion.cinematica(luz, () => {
            fondo.pausar();
            document.querySelectorAll('.pantalla.activa, .pantalla.saliendo').forEach(p => p.classList.remove('activa', 'saliendo'));
            iniciarCarta(sesion);
            pantallaCarta.classList.add('activa');
            formPass.querySelectorAll('button').forEach(b => { b.disabled = false; });
        });
    });

    /* --- Cerrar carta y volver al inicio --- */
    function volverAlInicio(inmediato) {
        const reiniciar = () => {
            limpiarCarta();
            pantallaCarta.classList.remove('activa', 'saliendo');
            document.querySelectorAll('.pantalla.activa').forEach(p => p.classList.remove('activa'));
            inputNombre.value = ''; inputPass.value = '';
            inputPass.type = 'password'; btnVer.setAttribute('aria-pressed', 'false');
            ocultarError(errNombre); ocultarError(errPass);
            $('#pantalla-nombre').classList.add('activa');
            fondo.reanudar();
        };
        if (inmediato) return reiniciar();
        Transicion.fundido('#07060d', reiniciar);
    }

    /* Inicio */
    Lightbox.init();
    setTimeout(() => inputNombre.focus({ preventScroll: true }), 900);
})();
