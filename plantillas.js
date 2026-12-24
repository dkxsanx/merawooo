/* ==========================================================
   plantillas.js — 10 composiciones de carta
   Cada plantilla es una función que recibe:
       d : la carta del usuario (sin contraseña ni pista)
       u : utilidades { el, esc, cuerpo, explosion, abrir, esperar }
   y devuelve  { puerta, contenido }
       puerta    : la animación de apertura (sobre, libro, vela…) o null
       contenido : la carta completa
   La plantilla llama a u.abrir() cuando termina su apertura.
   u.cuerpo(d, {item, lados}) devuelve el mensaje con las fotos ya
   intercaladas; la plantilla solo decide cómo se ven (clase item).

   Plantillas:  sobre · album · recuerdos · expediente · cine
                constelacion · catedral · vinilo · terminal · vela

   Para crear una nueva:
       Plantillas.registrar('mi-plantilla', (d, u) => {...}, { predeterminados });
   y añade su CSS en css/plantillas.css (.plantilla-mi-plantilla).
   ========================================================== */
(function (global) {
    'use strict';

    const Plantillas = {
        registro: {},
        def: {},
        registrar(nombre, fn, predeterminados) {
            this.registro[nombre] = fn;
            this.def[nombre] = predeterminados || {};
        },
        obtener(nombre) { return this.registro[nombre] || this.registro.sobre; }
    };

    /* Puerta clicable (ratón, táctil o teclado), de un solo uso */
    function activarPuerta(elemento, accion) {
        let usado = false;
        const ir = e => {
            if (usado) return;
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            usado = true;
            accion();
        };
        elemento.addEventListener('click', ir);
        elemento.addEventListener('keydown', ir);
        setTimeout(() => elemento.focus({ preventScroll: true }), 400);
    }

    const encabezado = (u, d) =>
        `<h1 class="titulo-carta" data-letras>${u.esc(d.titulo)}</h1>` +
        (d.subtitulo ? `<p class="subtitulo-carta revelar">${u.esc(d.subtitulo)}</p>` : '');

    const centro = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

    /* ==========================================================
       1. SOBRE — carta sellada con cera
       ========================================================== */
    Plantillas.registrar('sobre', (d, u) => {
        const di = d.diseno || {};
        const sello = u.esc(di.sello || '✦');
        const puerta = u.el('div', 'puerta puerta-sobre');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="sobre" role="button" tabindex="0" aria-label="Abrir el sobre">
                <div class="sobre-fondo"></div>
                <div class="sobre-papel"><span>${u.esc(d.nombre)}</span></div>
                <div class="sobre-lado sobre-izq"></div>
                <div class="sobre-lado sobre-der"></div>
                <div class="sobre-lado sobre-inf"></div>
                <div class="sobre-solapa"></div>
                <div class="sello" aria-hidden="true"><span>${sello}</span></div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Rompe el sello para abrirlo')}</p>`;

        const sobre = puerta.querySelector('.sobre');
        activarPuerta(sobre, () => {
            sobre.classList.add('abierto');
            puerta.classList.add('abriendo');
            const [x, y] = centro(sobre);
            u.explosion(x, y - 20, 26);
            setTimeout(() => u.explosion(x, y - 70, 16), 900);
            setTimeout(u.abrir, 2400);
        });

        const c = u.el('div', 'contenido-sobre');
        c.innerHTML = `
            <header class="sob-cabecera">
                <div class="sob-regla" aria-hidden="true"><span></span><i>${sello}</i><span></span></div>
                ${encabezado(u, d)}
            </header>
            <article class="sob-hoja"><div class="msg"></div></article>
            <footer class="sob-pie revelar" aria-hidden="true"><span>${sello}</span></footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto sob-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['brasas', 'ceniza'], efectos: ['grano', 'vineta'],
        aparicionTexto: 'desenfoque', aparicionFotos: 'revelado'
    });

    /* ==========================================================
       2. ÁLBUM — libro de cuero con correa
       ========================================================== */
    Plantillas.registrar('album', (d, u) => {
        const di = d.diseno || {};
        const puerta = u.el('div', 'puerta puerta-album');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="libro" role="button" tabindex="0" aria-label="Abrir el álbum">
                <div class="libro-paginas"></div>
                <div class="libro-tapa">
                    <div class="libro-tapa-frente">
                        <span class="libro-marco" aria-hidden="true">✦</span>
                        <h2>${u.esc(d.titulo)}</h2>
                        <small>Para ${u.esc(d.nombre)}</small>
                    </div>
                    <div class="libro-tapa-dorso"></div>
                </div>
                <div class="libro-correa" aria-hidden="true"><i></i></div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Desabrocha la correa')}</p>`;

        const libro = puerta.querySelector('.libro');
        activarPuerta(libro, () => {
            libro.classList.add('abierto');
            puerta.classList.add('abriendo');
            setTimeout(() => { const [x, y] = centro(libro); u.explosion(x, y, 34); }, 900);
            setTimeout(u.abrir, 2500);
        });

        const c = u.el('div', 'contenido-album');
        c.innerHTML = `
            <div class="alb-ambiente" aria-hidden="true"><i class="haz h1"></i><i class="haz h2"></i></div>
            <header class="alb-cabecera">${encabezado(u, d)}</header>
            <article class="alb-pagina"><div class="msg"></div></article>
            <footer class="alb-pie revelar" aria-hidden="true">✦</footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto alb-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['niebla', 'polvo'], efectos: ['grano', 'vineta'],
        aparicionTexto: 'subir', aparicionFotos: 'enfoque'
    });

    /* ==========================================================
       3. RECUERDOS — esfera de luz y polaroids
       ========================================================== */
    Plantillas.registrar('recuerdos', (d, u) => {
        const di = d.diseno || {};
        const puerta = u.el('div', 'puerta puerta-recuerdos');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="orbe" role="button" tabindex="0" aria-label="Tocar la luz para empezar">
                <span class="orbe-n"></span><span class="orbe-anillo"></span><span class="orbe-anillo a2"></span>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Toca la luz')}</p>`;

        const orbe = puerta.querySelector('.orbe');
        activarPuerta(orbe, () => {
            orbe.classList.add('estalla');
            puerta.classList.add('abriendo');
            const [x, y] = centro(orbe);
            u.explosion(x, y, 46);
            setTimeout(u.abrir, 1500);
        });

        const motas = [[8, 14, 120], [82, 10, 90], [90, 58, 150], [14, 72, 110], [50, 88, 130], [66, 34, 70]]
            .map(([x, y, s], i) => `<span class="rec-mota" style="left:${x}%;top:${y}%;--s:${s}px;animation-delay:${-i * 3}s" data-prof="${(i % 2 ? -1 : 1) * (1 + i % 3)}"></span>`).join('');

        const c = u.el('div', 'contenido-recuerdos');
        c.innerHTML = `
            <div class="rec-fondo" aria-hidden="true">${motas}</div>
            <header class="rec-cabecera">${encabezado(u, d)}</header>
            <section class="rec-panel"><div class="cinta" aria-hidden="true"></div><div class="msg"></div></section>
            <footer class="rec-pie revelar" aria-hidden="true">· · ·</footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto polaroid' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['luciernagas', 'polvo'], efectos: ['grano'],
        aparicionTexto: 'subir', aparicionFotos: 'giro'
    });

    /* ==========================================================
       4. EXPEDIENTE — carpeta confidencial con sello
       ========================================================== */
    Plantillas.registrar('expediente', (d, u) => {
        const di = d.diseno || {};
        let h = 0;
        for (const ch of String(d.nombre)) h = (h * 31 + ch.charCodeAt(0)) % 900;
        const num = String(h + 100);

        const puerta = u.el('div', 'puerta puerta-exp');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="carpeta" role="button" tabindex="0" aria-label="Abrir el expediente">
                <div class="carpeta-fondo"></div>
                <div class="carpeta-hojas"><i></i><i></i><i></i></div>
                <div class="carpeta-tapa">
                    <div class="carpeta-pestana">Nº ${num}</div>
                    <div class="carpeta-etiqueta"><small>Expediente</small><strong>${u.esc(d.nombre)}</strong></div>
                    <div class="sello-conf" aria-hidden="true">Confidencial</div>
                </div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Abre el expediente')}</p>`;

        const carpeta = puerta.querySelector('.carpeta');
        activarPuerta(carpeta, () => {
            carpeta.classList.add('sellando');
            puerta.classList.add('abriendo');
            setTimeout(() => carpeta.classList.add('abierto'), 900);
            setTimeout(u.abrir, 2800);
        });

        const c = u.el('div', 'contenido-expediente');
        c.innerHTML = `
            <header class="exp-cabecera">
                <div class="exp-meta" aria-hidden="true"><span>Expediente Nº ${num}</span><span>Estado: abierto</span></div>
                ${encabezado(u, d)}
                <div class="exp-sello" aria-hidden="true">Desclasificado</div>
            </header>
            <article class="exp-hoja"><div class="msg"></div></article>
            <footer class="exp-pie revelar" aria-hidden="true">— fin del documento —</footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto exp-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['ceniza'], efectos: ['grano', 'vineta'],
        aparicionTexto: 'cortina', aparicionFotos: 'cortina'
    });

    /* ==========================================================
       5. CINE — cuenta regresiva, barras y pantalla ancha
       ========================================================== */
    Plantillas.registrar('cine', (d, u) => {
        const di = d.diseno || {};
        const puerta = u.el('div', 'puerta puerta-cine');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <button type="button" class="cine-play" aria-label="Iniciar la proyección">
                <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg>
            </button>
            <p class="puerta-texto">${u.esc(di.intro || 'Pulsa para iniciar')}</p>
            <div class="cine-cuenta" aria-hidden="true">
                <svg viewBox="0 0 200 200">
                    <circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="70"/>
                    <line x1="0" y1="100" x2="200" y2="100"/><line x1="100" y1="0" x2="100" y2="200"/>
                </svg>
                <div class="cine-barrido"></div>
                <span class="cine-num">3</span>
            </div>`;

        const play = puerta.querySelector('.cine-play');
        activarPuerta(play, async () => {
            puerta.classList.add('cuenta');
            const num = puerta.querySelector('.cine-num');
            for (const n of ['3', '2', '1']) {
                if (!puerta.isConnected) return;
                num.textContent = n;
                num.classList.remove('late'); void num.offsetWidth; num.classList.add('late');
                await u.esperar(900);
            }
            if (!puerta.isConnected) return;
            puerta.classList.add('flash');
            await u.esperar(280);
            u.abrir();
        });

        const c = u.el('div', 'contenido-cine');
        c.innerHTML = `
            <div class="cine-barra cine-barra-sup" aria-hidden="true"></div>
            <div class="cine-barra cine-barra-inf" aria-hidden="true"></div>
            <header class="cine-portada">
                <p class="cine-pre">Una carta para ${u.esc(d.nombre)}</p>
                ${encabezado(u, d)}
                <span class="cine-scroll" aria-hidden="true"></span>
            </header>
            <div class="cine-cuerpo"><div class="msg"></div></div>
            <footer class="cine-fin revelar" aria-hidden="true"><span>Fin</span></footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto cine-foto px', lados: ['centro'] }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['polvo', 'nieve'], efectos: ['grano', 'vineta'],
        aparicionTexto: 'desenfoque', aparicionFotos: 'zoom'
    });

    /* ==========================================================
       6. CONSTELACIÓN — estrellas que se unen y viaje al cielo
       ========================================================== */
    Plantillas.registrar('constelacion', (d, u) => {
        const di = d.diseno || {};
        const pts = [[46, 214], [104, 168], [170, 184], [226, 132], [262, 64], [334, 92], [356, 168]];
        const lineas = pts.slice(1).map((p, i) =>
            `<line pathLength="1" x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${p[0]}" y2="${p[1]}" style="--i:${i}"/>`).join('');
        const estrellas = pts.map((p, i) =>
            `<circle class="est${i === 3 ? ' mayor' : ''}" cx="${p[0]}" cy="${p[1]}" r="${i === 3 ? 6 : 3.2}" style="--i:${i}"/>`).join('');

        const puerta = u.el('div', 'puerta puerta-cons');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <svg class="cons-svg" viewBox="0 0 400 280" role="button" tabindex="0" aria-label="Tocar la estrella para entrar">
                <g class="cons-lineas">${lineas}</g>
                <g class="cons-estrellas">${estrellas}</g>
            </svg>
            <p class="puerta-texto">${u.esc(di.intro || 'Toca la estrella más brillante')}</p>`;

        const svg = puerta.querySelector('.cons-svg');
        svg.style.transformOrigin = `${226 / 400 * 100}% ${132 / 280 * 100}%`;
        activarPuerta(svg, () => {
            puerta.classList.add('abriendo');
            svg.classList.add('abierto');
            const r = svg.getBoundingClientRect();
            u.explosion(r.left + r.width * .565, r.top + r.height * .47, 40);
            setTimeout(u.abrir, 1900);
        });

        const nodos = Array.from({ length: 9 }, (_, k) => `<b style="--t:${(k / 8).toFixed(3)}"></b>`).join('');
        const c = u.el('div', 'contenido-cons');
        c.innerHTML = `
            <div class="cons-progreso" aria-hidden="true"><span class="cons-linea"><i></i></span>${nodos}</div>
            <header class="cons-cabecera">
                <span class="cons-signo" aria-hidden="true">✦</span>
                ${encabezado(u, d)}
            </header>
            <div class="cons-cuerpo"><div class="msg"></div></div>
            <footer class="cons-pie revelar" aria-hidden="true">· ✦ ·</footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto cons-foto px' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['estrellas', 'meteoros'], efectos: ['luz'],
        aparicionTexto: 'subir', aparicionFotos: 'zoom'
    });

    /* ==========================================================
       7. CATEDRAL — puertas de hierro y marcos en arco
       ========================================================== */
    Plantillas.registrar('catedral', (d, u) => {
        const di = d.diseno || {};
        const hoja = lado => `
            <div class="cat-hoja cat-${lado}">
                <i class="banda b1"></i><i class="banda b2"></i><i class="arco-int"></i>
            </div>`;
        const puerta = u.el('div', 'puerta puerta-cat');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="cat-puertas" role="button" tabindex="0" aria-label="Abrir las puertas">
                <div class="cat-luz" aria-hidden="true"></div>
                ${hoja('izq')}${hoja('der')}
                <div class="cat-aro" aria-hidden="true"></div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Llama a la puerta')}</p>`;

        const puertas = puerta.querySelector('.cat-puertas');
        activarPuerta(puertas, () => {
            puerta.classList.add('abriendo');
            puertas.classList.add('llama');
            setTimeout(() => puertas.classList.add('abierto'), 900);
            setTimeout(() => { const [x, y] = centro(puertas); u.explosion(x, y, 30); }, 1500);
            setTimeout(u.abrir, 3000);
        });

        const c = u.el('div', 'contenido-cat');
        c.innerHTML = `
            <header class="cat-cabecera">
                <div class="cat-arco" aria-hidden="true"></div>
                ${encabezado(u, d)}
                <p class="cat-filete" aria-hidden="true"><span></span>◆<span></span></p>
            </header>
            <article class="cat-panel"><div class="msg"></div></article>
            <footer class="cat-pie revelar" aria-hidden="true">◆</footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto cat-foto px' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['brasas', 'niebla'], efectos: ['vineta', 'grano'],
        aparicionTexto: 'subir', aparicionFotos: 'lado'
    });

    /* ==========================================================
       8. VINILO — tocadiscos, pistas y fundas
       ========================================================== */
    Plantillas.registrar('vinilo', (d, u) => {
        const di = d.diseno || {};
        const puerta = u.el('div', 'puerta puerta-vin');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="vin-plato" role="button" tabindex="0" aria-label="Poner el disco">
                <div class="vin-disco">
                    <div class="vin-surcos"></div><div class="vin-brillo"></div>
                    <div class="vin-etiqueta"><span>${u.esc(d.nombre)}</span><i></i></div>
                </div>
                <div class="vin-brazo" aria-hidden="true"><b></b><i></i><u></u></div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Pon el disco')}</p>`;

        const plato = puerta.querySelector('.vin-plato');
        activarPuerta(plato, () => {
            puerta.classList.add('abriendo');
            plato.classList.add('sonando');
            setTimeout(() => { const [x, y] = centro(plato); u.explosion(x, y, 22); }, 1200);
            setTimeout(u.abrir, 2700);
        });

        const eq = Array.from({ length: 9 }, (_, i) => `<i style="--k:${i}"></i>`).join('');
        const c = u.el('div', 'contenido-vin');
        c.innerHTML = `
            <header class="vin-cabecera">
                <div class="vin-eq" aria-hidden="true">${eq}</div>
                <p class="vin-lado">Lado A</p>
                ${encabezado(u, d)}
            </header>
            <div class="vin-cuerpo"><div class="msg"></div></div>
            <footer class="vin-pie revelar" aria-hidden="true">— fin del lado A —</footer>
            <div class="vin-progreso" aria-hidden="true"><i></i></div>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto vin-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['humo', 'polvo'], efectos: ['grano'],
        aparicionTexto: 'izquierda', aparicionFotos: 'lado'
    });

    /* ==========================================================
       9. TERMINAL — arranque de consola y ventanas
       ========================================================== */
    Plantillas.registrar('terminal', (d, u) => {
        const di = d.diseno || {};
        const lineas = [
            '> iniciando conexión segura…',
            '> verificando identidad ........ OK',
            `> usuario: ${d.nombre}`,
            '> descifrando mensaje .......... OK',
            '> acceso concedido'
        ];
        const puerta = u.el('div', 'puerta puerta-term');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="term-caja" role="button" tabindex="0" aria-label="Continuar">
                <pre class="term-pantalla" aria-live="polite"></pre>
                <p class="term-aviso">[ ${u.esc(di.intro || 'pulsa Enter o toca para continuar')} ]<span class="term-cursor"></span></p>
            </div>`;

        const caja = puerta.querySelector('.term-caja');
        const pantalla = puerta.querySelector('.term-pantalla');
        let listo = false, saltar = false, entrando = false;

        (async () => {
            await u.esperar(700);   // la puerta aún no está en pantalla al construirse
            for (const l of lineas) {
                for (const ch of l) {
                    if (!puerta.isConnected) return;
                    pantalla.textContent += ch;
                    if (!saltar) await u.esperar(12 + Math.random() * 22);
                }
                pantalla.textContent += '\n';
                if (!saltar) await u.esperar(200);
            }
            listo = true;
            puerta.classList.add('listo');
        })();

        const ir = async e => {
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            if (!listo) { saltar = true; return; }
            if (entrando) return;
            entrando = true;
            puerta.classList.add('glitch', 'abriendo');
            await u.esperar(650);
            if (puerta.isConnected) u.abrir();
        };
        caja.addEventListener('click', ir);
        caja.addEventListener('keydown', ir);
        setTimeout(() => caja.focus({ preventScroll: true }), 400);

        const archivo = String(d.nombre).toLowerCase().replace(/[^a-z0-9]+/g, '_');
        const c = u.el('div', 'contenido-term');
        c.innerHTML = `
            <div class="term-ventana">
                <div class="term-barra" aria-hidden="true"><i></i><i></i><i></i><span>carta_${u.esc(archivo)}.txt</span><em>—  □  ×</em></div>
                <div class="term-cuerpo">
                    <p class="term-prompt" aria-hidden="true">$ cat carta_${u.esc(archivo)}.txt</p>
                    ${encabezado(u, d)}
                    <div class="msg"></div>
                    <p class="term-prompt fin" aria-hidden="true">$ <span class="term-cursor"></span></p>
                </div>
            </div>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto term-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['polvo'], efectos: ['rayas', 'vineta'],
        aparicionTexto: 'cortina', aparicionFotos: 'glitch'
    });

    /* ==========================================================
       10. VELA — enciende la vela y lee a su luz
       ========================================================== */
    Plantillas.registrar('vela', (d, u) => {
        const di = d.diseno || {};
        const puerta = u.el('div', 'puerta puerta-vela');
        puerta.innerHTML = `
            <div class="puerta-fondo"></div>
            <div class="vela-halo" aria-hidden="true"></div>
            <div class="vela" role="button" tabindex="0" aria-label="Encender la vela">
                <div class="vela-llama" aria-hidden="true"><i></i></div>
                <div class="vela-mecha" aria-hidden="true"></div>
                <div class="vela-cuerpo" aria-hidden="true"><i class="goteo"></i><i class="goteo g2"></i></div>
                <div class="vela-base" aria-hidden="true"></div>
            </div>
            <p class="puerta-texto">${u.esc(di.intro || 'Enciende la vela')}</p>`;

        const vela = puerta.querySelector('.vela');
        activarPuerta(vela, () => {
            vela.classList.add('encendida');
            puerta.classList.add('abriendo');
            setTimeout(() => puerta.classList.add('expande'), 700);
            setTimeout(() => { const [x, y] = centro(vela); u.explosion(x, y - 70, 14); }, 900);
            setTimeout(u.abrir, 2600);
        });

        const c = u.el('div', 'contenido-vela');
        c.innerHTML = `
            <div class="vela-aura" aria-hidden="true"></div>
            <header class="vela-cabecera">
                <span class="mini-llama" aria-hidden="true"></span>
                ${encabezado(u, d)}
            </header>
            <article class="vela-pagina"><div class="msg"></div></article>
            <footer class="vela-pie revelar" aria-hidden="true"><span class="mini-llama"></span></footer>`;
        c.querySelector('.msg').appendChild(u.cuerpo(d, { item: 'foto vela-foto' }));
        return { puerta, contenido: c };
    }, {
        decoracion: ['brasas', 'polvo'], efectos: ['linterna', 'grano'],
        aparicionTexto: 'desenfoque', aparicionFotos: 'revelado'
    });

    global.Plantillas = Plantillas;
})(window);
