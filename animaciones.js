/* ==========================================================
   animaciones.js — Efectos reutilizables
   · Particulas       : partículas en <canvas> (16 tipos)
   · Reveal           : aparición progresiva al hacer scroll
   · Parallax         : elementos que reaccionan al cursor
   · ParalajeScroll   : progreso de lectura + parallax de fotos
   · Cursor           : expone la posición del mouse como --mx / --my
   · Efectos          : título letra a letra, sacudida
   · Transicion       : transición cinematográfica entre pantallas
   Todo se expone en window.* para main.js y plantillas.js
   ========================================================== */
(function (global) {
    'use strict';

    const reducir = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);
    const elegir = arr => arr[Math.floor(Math.random() * arr.length)];
    const TAU = Math.PI * 2;

    /* ---------- Intensidad de animación (configurable en usuarios.js) ---------- */
    const NIVELES = {
        ninguna: { cantidad: 0,  velocidad: 0,   dur: '.4s',  parallax: 0 },
        minima:  { cantidad: 14, velocidad: .5,  dur: '1.5s', parallax: 8 },
        suave:   { cantidad: 30, velocidad: .8,  dur: '1.1s', parallax: 16 },
        normal:  { cantidad: 46, velocidad: 1,   dur: '.95s', parallax: 22 },
        intensa: { cantidad: 75, velocidad: 1.4, dur: '.8s',  parallax: 32 }
    };
    const nivel = nombre => NIVELES[nombre] || NIVELES.suave;

    /* ---------- Color con transparencia (solo hex: #rgb o #rrggbb) ---------- */
    function conAlfa(color, a) {
        let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color).trim());
        if (!m) return color;
        let h = m[1];
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const n = parseInt(h, 16);
        return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
    }

    /* ---------- Formas ---------- */
    function trazarCorazon(ctx, x, y, s) {
        const t = s / 2;
        ctx.beginPath();
        ctx.moveTo(x, y + t * .9);
        ctx.bezierCurveTo(x - t * 1.6, y - t * .2, x - t * .6, y - t * 1.6, x, y - t * .6);
        ctx.bezierCurveTo(x + t * .6, y - t * 1.6, x + t * 1.6, y - t * .2, x, y + t * .9);
        ctx.closePath();
    }
    function trazarDestello(ctx, x, y, s) {
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.quadraticCurveTo(x, y, x + s, y);
        ctx.quadraticCurveTo(x, y, x, y + s);
        ctx.quadraticCurveTo(x, y, x - s, y);
        ctx.quadraticCurveTo(x, y, x, y - s);
        ctx.closePath();
    }
    function trazarEstrella(ctx, x, y, r) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const rad = i % 2 === 0 ? r : r * .45;
            const ang = -Math.PI / 2 + i * Math.PI / 5;
            const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    /* ---------- Nombre en usuarios.js → tipo de partícula ---------- */
    const TIPOS = {
        // clásicas
        corazones: ['corazon'], burbujas: ['burbuja'], destellos: ['destello'],
        estrellas: ['estrella'], petalos: ['petalo'], luces: ['luz'], polvo: ['polvo'],
        // oscuras / atmosféricas
        ceniza: ['ceniza'], brasas: ['brasas'], lluvia: ['lluvia'], niebla: ['niebla'],
        luciernagas: ['luciernagas'], nieve: ['nieve'], humo: ['humo'], meteoros: ['meteoro']
    };
    // Densidad relativa de cada tipo (cuántas partículas por «cantidad»)
    const DENS = { ceniza: 1.6, lluvia: 3, niebla: .14, nieve: 1.4, humo: .35, luciernagas: .6, meteoro: .07, luz: .5, brasas: 1.1 };
    // Tipos que se apartan del cursor
    const REACTIVOS = new Set(['corazon', 'burbuja', 'petalo', 'estrella', 'polvo', 'destello', 'ceniza', 'nieve', 'luciernaga', 'brasas']);

    function resolverTipos(decoracion) {
        const lista = Array.isArray(decoracion) ? decoracion : [decoracion];
        const tipos = [];
        lista.forEach(d => (TIPOS[d] || []).forEach(t => tipos.push(t)));
        return tipos.length ? tipos : ['destello'];
    }

    /* ==========================================================
       Sistema de partículas
       ========================================================== */
    class Particulas {
        constructor(canvas, opciones) {
            this.c = canvas;
            this.ctx = canvas.getContext('2d');
            this.o = Object.assign({
                tipos: ['destello'], colores: ['#ffffff'], cantidad: 40, velocidad: 1, reactivo: true
            }, opciones || {});
            this.ps = [];
            this.chispas = [];
            this.mouse = { x: -9999, y: -9999 };
            this.raf = 0;
            this.ultimo = 0;
            this.activo = false;

            this._resize = () => { this.resize(); };
            this._move = e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; };
            global.addEventListener('resize', this._resize);
            if (this.o.reactivo) global.addEventListener('pointermove', this._move, { passive: true });

            this.resize();
            this.crear();
            this.iniciar();
        }

        resize() {
            const dpr = Math.min(global.devicePixelRatio || 1, 2);
            this.w = global.innerWidth;
            this.h = global.innerHeight;
            this.c.width = Math.round(this.w * dpr);
            this.c.height = Math.round(this.h * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (this.ps.length) this.crear();
        }

        crear() {
            const area = (this.w * this.h) / (1280 * 720);
            const factor = Math.min(Math.max(area, .45), 1.2);
            const mult = this.o.tipos.reduce((a, t) => a + (DENS[t] || 1), 0) / this.o.tipos.length;
            const n = this.o.cantidad === 0 ? 0 : Math.max(1, Math.round(this.o.cantidad * factor * mult * (reducir ? .3 : 1)));
            this.ps = [];
            for (let i = 0; i < n; i++) this.ps.push(this.nueva(true));
        }

        nueva(inicial) {
            const tipo = elegir(this.o.tipos);
            const p = {
                tipo, color: elegir(this.o.colores),
                x: rand(0, this.w), y: rand(0, this.h),
                vx: rand(-.15, .15), vy: 0, s: rand(6, 14), a: rand(.3, .85),
                fase: rand(0, TAU), vf: rand(.008, .022),
                rot: rand(0, TAU), vr: rand(-.01, .01), vida: 1, vd: 0
            };
            const desdeAbajo = () => { p.y = inicial ? rand(0, this.h) : this.h + 30; };
            const desdeArriba = () => { p.y = inicial ? rand(0, this.h) : -30; };

            switch (tipo) {
                case 'corazon':  p.s = rand(9, 24);  p.vy = -rand(.25, .8);  p.a = rand(.25, .7); desdeAbajo(); break;
                case 'burbuja':  p.s = rand(6, 30);  p.vy = -rand(.2, .7);   p.a = rand(.3, .65); desdeAbajo(); break;
                case 'petalo':   p.s = rand(7, 15);  p.vy = rand(.3, .9);    p.vx = rand(-.3, .3); p.a = rand(.4, .8); desdeArriba(); break;
                case 'estrella': p.s = rand(4, 9);   p.vy = rand(.05, .25);  p.vx = rand(-.1, .1); p.a = rand(.5, 1); desdeArriba(); break;
                case 'luz':      p.s = rand(30, 90); p.vy = -rand(.05, .2);  p.a = rand(.08, .22); desdeAbajo(); break;
                case 'polvo':    p.s = rand(.8, 2.2); p.vy = -rand(.03, .18); p.a = rand(.2, .7); desdeAbajo(); break;
                case 'ceniza':   p.s = rand(1, 3.2); p.vy = rand(.15, .5);   p.vx = rand(-.25, .05); p.a = rand(.15, .5); p.vr = rand(-.03, .03); desdeArriba(); break;
                case 'brasas':   p.s = rand(.8, 2.4); p.vy = -rand(.3, 1);   p.vx = rand(-.2, .2); p.a = rand(.4, .9); desdeAbajo(); break;
                case 'lluvia':   p.s = rand(10, 22); p.vy = rand(9, 15);     p.vx = -rand(.8, 2.2); p.a = rand(.08, .25); desdeArriba(); break;
                case 'niebla':   p.s = rand(160, 340); p.vx = rand(.08, .3) * (Math.random() < .5 ? -1 : 1); p.vy = rand(-.02, .02);
                                 p.a = rand(.03, .075); p.y = rand(this.h * .3, this.h * 1.05); break;
                case 'luciernaga': case 'luciernagas':
                                 p.tipo = 'luciernaga'; p.s = rand(1.4, 3); p.vx = rand(-.3, .3); p.vy = rand(-.3, .3); p.a = rand(.5, 1); break;
                case 'nieve':    p.s = rand(1, 3);   p.vy = rand(.25, .8);   p.vx = rand(-.2, .2); p.a = rand(.3, .7); desdeArriba(); break;
                case 'humo':     p.s = rand(18, 40); p.vy = -rand(.15, .45); p.vx = rand(-.15, .15); p.a = rand(.05, .12);
                                 p.vd = rand(.0015, .004); p.vida = inicial ? rand(.2, 1) : 1; desdeAbajo(); break;
                case 'meteoro':  p.activa = false; p.espera = inicial ? rand(500, 5000) : rand(3000, 9000); p.s = rand(90, 170); break;
                default:         p.s = rand(3, 8);   p.vy = rand(-.06, .06); p.vx = rand(-.08, .08); break;
            }
            return p;
        }

        iniciar() {
            if (this.activo) return;
            this.activo = true;
            if (reducir || this.o.cantidad === 0) { this.dibujar(); return; }
            this.ultimo = performance.now();
            const bucle = t => {
                if (!this.activo) return;
                if (document.hidden) { this.ultimo = t; this.raf = requestAnimationFrame(bucle); return; }
                const dt = Math.min(t - this.ultimo, 50);
                this.ultimo = t;
                this.actualizar(dt);
                this.dibujar();
                this.raf = requestAnimationFrame(bucle);
            };
            this.raf = requestAnimationFrame(bucle);
        }

        pausar() { this.activo = false; cancelAnimationFrame(this.raf); }
        reanudar() { this.iniciar(); }

        detener() {
            this.pausar();
            global.removeEventListener('resize', this._resize);
            global.removeEventListener('pointermove', this._move);
            this.ctx.clearRect(0, 0, this.w, this.h);
        }

        actualizar(dt) {
            const f = (dt / 16.67) * this.o.velocidad;
            const m = this.mouse;
            const W = this.w, H = this.h;
            for (let i = 0; i < this.ps.length; i++) {
                const p = this.ps[i];
                p.fase += p.vf * f;

                switch (p.tipo) {
                    case 'meteoro':
                        if (!p.activa) {
                            p.espera -= dt;
                            if (p.espera <= 0) {
                                p.activa = true; p.vida = 1;
                                p.x = rand(W * .35, W * 1.05); p.y = rand(-20, H * .35);
                                p.vx = -rand(7, 11); p.vy = rand(3.5, 6);
                            }
                        } else {
                            p.x += p.vx * f; p.y += p.vy * f; p.vida -= .011 * f;
                            if (p.vida <= 0 || p.x < -200 || p.y > H + 50) { p.activa = false; p.espera = rand(3500, 10000); }
                        }
                        continue;
                    case 'niebla':
                        p.x += p.vx * f; p.y += p.vy * f;
                        if (p.x < -p.s) p.x = W + p.s; else if (p.x > W + p.s) p.x = -p.s;
                        continue;
                    case 'luciernaga':
                        p.vx = Math.max(-.55, Math.min(.55, p.vx + rand(-.03, .03) * f));
                        p.vy = Math.max(-.55, Math.min(.55, p.vy + rand(-.03, .03) * f));
                        p.x += p.vx * f; p.y += p.vy * f;
                        if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
                        if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
                        continue;
                    case 'humo':
                        p.vida -= p.vd * f;
                        p.x += (p.vx + Math.sin(p.fase) * .18) * f; p.y += p.vy * f;
                        if (p.vida <= 0) this.ps[i] = this.nueva(false);
                        continue;
                    case 'lluvia':
                        p.x += p.vx * f; p.y += p.vy * f;
                        if (p.y > H + 30 || p.x < -40) { const n = this.nueva(false); n.x = rand(0, W + 120); this.ps[i] = n; }
                        continue;
                }

                p.x += p.vx * f + Math.sin(p.fase) * .25 * f;
                p.y += p.vy * f;
                p.rot += p.vr * f;

                if (this.o.reactivo && REACTIVOS.has(p.tipo)) {
                    const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
                    if (d2 < 14400 && d2 > 1) {
                        const d = Math.sqrt(d2), fuerza = (120 - d) / 120 * 1.4 * f;
                        p.x += (dx / d) * fuerza;
                        p.y += (dy / d) * fuerza;
                    }
                }
                const margen = 60;
                if (p.y < -margen || p.y > H + margen || p.x < -margen || p.x > W + margen) {
                    const n = this.nueva(false);
                    if (Math.abs(p.vy) < .08) { n.y = rand(0, H); n.x = rand(0, W); }
                    else if (p.x < -margen || p.x > W + margen) n.x = rand(0, W);
                    this.ps[i] = n;
                }
            }
            for (let i = this.chispas.length - 1; i >= 0; i--) {
                const c = this.chispas[i];
                c.x += c.vx * f; c.y += c.vy * f; c.vy += .03 * f; c.vida -= .016 * f;
                if (c.vida <= 0) this.chispas.splice(i, 1);
            }
        }

        dibujar() {
            const ctx = this.ctx;
            ctx.clearRect(0, 0, this.w, this.h);
            for (const p of this.ps) {
                if (p.tipo === 'meteoro' && !p.activa) continue;
                ctx.save();
                ctx.globalAlpha = p.a;
                ctx.fillStyle = p.color;
                ctx.strokeStyle = p.color;
                switch (p.tipo) {
                    case 'corazon':
                        ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.fase) * .35);
                        trazarCorazon(ctx, 0, 0, p.s); ctx.fill(); break;
                    case 'burbuja':
                        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU);
                        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.stroke();
                        ctx.globalAlpha = p.a * .9; ctx.fillStyle = '#fff';
                        ctx.beginPath(); ctx.arc(p.x - p.s * .35, p.y - p.s * .35, p.s * .18, 0, TAU); ctx.fill(); break;
                    case 'petalo':
                        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
                        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .55, 0, 0, TAU); ctx.fill(); break;
                    case 'estrella':
                        ctx.globalAlpha = p.a * (.55 + .45 * Math.sin(p.fase * 3));
                        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
                        ctx.shadowColor = p.color; ctx.shadowBlur = 8;
                        trazarEstrella(ctx, 0, 0, p.s); ctx.fill(); break;
                    case 'luz': {
                        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s);
                        g.addColorStop(0, conAlfa(p.color, 1)); g.addColorStop(1, conAlfa(p.color, 0));
                        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;
                    }
                    case 'polvo':
                        ctx.globalAlpha = p.a * (.5 + .5 * Math.sin(p.fase * 2));
                        ctx.shadowColor = p.color; ctx.shadowBlur = 6;
                        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;

                    case 'ceniza':
                        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
                        ctx.fillRect(-p.s, -p.s * .4, p.s * 2, p.s * .8); break;
                    case 'brasas': {
                        const subida = Math.min(1, Math.max(0, p.y / (this.h * .85)));
                        ctx.globalAlpha = p.a * subida * (.55 + .45 * Math.sin(p.fase * 4));
                        ctx.shadowColor = p.color; ctx.shadowBlur = 9;
                        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;
                    }
                    case 'lluvia': {
                        const tx = p.x - (p.vx / p.vy) * p.s, ty = p.y - p.s;
                        ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke(); break;
                    }
                    case 'niebla': {
                        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s);
                        g.addColorStop(0, conAlfa(p.color, 1)); g.addColorStop(1, conAlfa(p.color, 0));
                        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;
                    }
                    case 'luciernaga':
                        ctx.globalAlpha = p.a * (.15 + .85 * Math.abs(Math.sin(p.fase * 1.6)));
                        ctx.shadowColor = p.color; ctx.shadowBlur = 14;
                        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;
                    case 'nieve':
                        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); break;
                    case 'humo': {
                        const r = p.s * (1 + (1 - p.vida) * 2.4);
                        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
                        g.addColorStop(0, conAlfa(p.color, 1)); g.addColorStop(1, conAlfa(p.color, 0));
                        ctx.globalAlpha = p.a * Math.sin(Math.min(1, p.vida) * Math.PI * .9 + .15);
                        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); break;
                    }
                    case 'meteoro': {
                        const v = Math.hypot(p.vx, p.vy);
                        const tx = p.x - (p.vx / v) * p.s, ty = p.y - (p.vy / v) * p.s;
                        const g = ctx.createLinearGradient(tx, ty, p.x, p.y);
                        g.addColorStop(0, conAlfa(p.color, 0)); g.addColorStop(1, conAlfa(p.color, 1));
                        ctx.globalAlpha = Math.min(1, p.vida * 1.6) * .9;
                        ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
                        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
                        ctx.shadowColor = p.color; ctx.shadowBlur = 8;
                        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, TAU); ctx.fill(); break;
                    }
                    default: // destello
                        ctx.globalAlpha = p.a * (.35 + .65 * Math.abs(Math.sin(p.fase * 2.4)));
                        ctx.shadowColor = p.color; ctx.shadowBlur = 10;
                        trazarDestello(ctx, p.x, p.y, p.s); ctx.fill();
                }
                ctx.restore();
            }
            for (const c of this.chispas) {
                ctx.save();
                ctx.globalAlpha = Math.max(c.vida, 0);
                ctx.fillStyle = c.color; ctx.shadowColor = c.color; ctx.shadowBlur = 10;
                trazarDestello(ctx, c.x, c.y, c.s * c.vida + 1.5);
                ctx.fill();
                ctx.restore();
            }
        }

        /** Explosión de destellos en (x, y) — usada al abrir sobre/libro/luz. */
        explosion(x, y, cantidad) {
            const n = cantidad || 34;
            for (let i = 0; i < n; i++) {
                const ang = rand(0, TAU), vel = rand(1.5, 6);
                this.chispas.push({
                    x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 1.2,
                    s: rand(4, 10), vida: rand(.7, 1.3), color: elegir(this.o.colores)
                });
            }
            if (!this.activo || reducir) this.dibujar();
        }
    }

    /* ==========================================================
       Reveal — aparición progresiva con IntersectionObserver
       Los elementos con clase .revelar reciben .visible al entrar
       en pantalla. El estilo de la aparición lo decide el CSS según
       data-ap-texto / data-ap-fotos de la carta.
       ========================================================== */
    const Reveal = {
        obs: null,
        iniciar(raiz, contenedor) {
            this.detener();
            const items = contenedor.querySelectorAll('.revelar');
            if (!('IntersectionObserver' in global) || reducir) {
                items.forEach(el => el.classList.add('visible'));
                return;
            }
            this.obs = new IntersectionObserver(entradas => {
                let k = 0;
                entradas.forEach(e => {
                    if (!e.isIntersecting) return;
                    e.target.style.setProperty('--i', Math.min(k++, 4));   // escalonado solo dentro del mismo lote
                    e.target.classList.add('visible');
                    this.obs.unobserve(e.target);
                });
            }, { root: raiz, threshold: .12, rootMargin: '0px 0px -6% 0px' });
            items.forEach(el => this.obs.observe(el));
        },
        detener() { if (this.obs) { this.obs.disconnect(); this.obs = null; } }
    };

    /* ==========================================================
       Parallax con el cursor — elementos [data-prof]
       ========================================================== */
    const Parallax = {
        handler: null, pendiente: false, elementos: [],
        iniciar(contenedor, fuerza) {
            this.detener();
            if (!fuerza || reducir) return;
            this.elementos = Array.from(contenedor.querySelectorAll('[data-prof]'));
            if (!this.elementos.length) return;
            let ex = 0, ey = 0;
            const aplicar = () => {
                this.pendiente = false;
                const cx = ex / global.innerWidth - .5, cy = ey / global.innerHeight - .5;
                this.elementos.forEach(el => {
                    const p = parseFloat(el.dataset.prof) || 1;
                    el.style.setProperty('--px', (cx * fuerza * p).toFixed(1) + 'px');
                    el.style.setProperty('--py', (cy * fuerza * p).toFixed(1) + 'px');
                });
            };
            this.handler = e => {
                ex = e.clientX; ey = e.clientY;
                if (!this.pendiente) { this.pendiente = true; requestAnimationFrame(aplicar); }
            };
            global.addEventListener('pointermove', this.handler, { passive: true });
        },
        detener() {
            if (this.handler) global.removeEventListener('pointermove', this.handler);
            this.handler = null; this.elementos = [];
        }
    };

    /* ==========================================================
       ParalajeScroll
       · Escribe --prog (0 → 1) en la carta según lo leído.
       · Mueve suavemente las imágenes de los marcos .px (--desp).
       ========================================================== */
    const ParalajeScroll = {
        scroller: null, handler: null,
        iniciar(scroller, raiz, contenedor) {
            this.detener();
            this.scroller = scroller;
            const marcos = Array.from(contenedor.querySelectorAll('.px'));
            let pendiente = false;
            const actualizar = () => {
                pendiente = false;
                const max = scroller.scrollHeight - scroller.clientHeight;
                raiz.style.setProperty('--prog', max > 0 ? Math.min(1, scroller.scrollTop / max).toFixed(4) : '0');
                if (reducir) return;
                const vh = scroller.clientHeight;
                marcos.forEach(el => {
                    const r = el.getBoundingClientRect();
                    if (r.bottom < -120 || r.top > vh + 120) return;
                    const rel = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
                    const amp = Math.min(26, r.height * .07);
                    el.style.setProperty('--desp', (-rel * amp).toFixed(1));
                });
            };
            this.handler = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };
            scroller.addEventListener('scroll', this.handler, { passive: true });
            global.addEventListener('resize', this.handler);
            actualizar();
        },
        detener() {
            if (this.scroller && this.handler) {
                this.scroller.removeEventListener('scroll', this.handler);
                global.removeEventListener('resize', this.handler);
            }
            this.scroller = null; this.handler = null;
        }
    };

    /* ==========================================================
       Cursor — expone --mx / --my en <html> (luz que sigue al mouse)
       ========================================================== */
    const Cursor = {
        listo: false,
        iniciar() {
            if (this.listo) return;
            this.listo = true;
            const raiz = document.documentElement;
            raiz.style.setProperty('--mx', '50vw'); raiz.style.setProperty('--my', '40vh');
            let pend = false, x = 0, y = 0;
            global.addEventListener('pointermove', e => {
                x = e.clientX; y = e.clientY;
                if (pend) return;
                pend = true;
                requestAnimationFrame(() => {
                    pend = false;
                    raiz.style.setProperty('--mx', x + 'px');
                    raiz.style.setProperty('--my', y + 'px');
                });
            }, { passive: true });
        }
    };

    /* ==========================================================
       Efectos varios
       ========================================================== */
    const Efectos = {
        /** Divide el texto en palabras/letras que aparecen en cascada. */
        letras(el) {
            if (!el || el.dataset.hecho) return;
            el.dataset.hecho = '1';
            const texto = el.textContent;
            el.setAttribute('aria-label', texto);
            el.textContent = '';
            let n = 0;
            texto.split(' ').forEach((pal, i, arr) => {
                const w = document.createElement('span');
                w.className = 'palabra'; w.setAttribute('aria-hidden', 'true');
                Array.from(pal).forEach(ch => {
                    const s = document.createElement('span');
                    s.className = 'letra'; s.textContent = ch; s.style.setProperty('--n', n++);
                    w.appendChild(s);
                });
                el.appendChild(w);
                if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
            });
        },
        sacudir(el) {
            if (!el) return;
            el.classList.remove('sacudir');
            void el.offsetWidth;
            el.classList.add('sacudir');
            el.addEventListener('animationend', () => el.classList.remove('sacudir'), { once: true });
        }
    };

    /* ==========================================================
       Transiciones a pantalla completa
       ========================================================== */
    const Transicion = {
        _el() { return document.getElementById('transicion'); },

        /** Círculo de luz que se expande, cambia el contenido y se disuelve. */
        cinematica(fondo, alMitad) {
            return new Promise(resolver => {
                const t = this._el();
                t.className = '';
                t.style.background = fondo;
                void t.offsetWidth;
                t.classList.add('expandir');
                setTimeout(() => {
                    alMitad();
                    t.className = 'desvanecer';
                    setTimeout(() => { t.className = ''; resolver(); }, 1000);
                }, reducir ? 50 : 1100);
            });
        },

        /** Fundido simple (para cerrar la carta). */
        fundido(color, alMitad) {
            return new Promise(resolver => {
                const t = this._el();
                t.className = '';
                t.style.background = color;
                void t.offsetWidth;
                t.classList.add('cubrir');
                setTimeout(() => {
                    alMitad();
                    t.className = 'desvanecer';
                    setTimeout(() => { t.className = ''; resolver(); }, 1000);
                }, 750);
            });
        }
    };

    global.Particulas = Particulas;
    global.Reveal = Reveal;
    global.Parallax = Parallax;
    global.ParalajeScroll = ParalajeScroll;
    global.Cursor = Cursor;
    global.Efectos = Efectos;
    global.Transicion = Transicion;
    global.AnimNiveles = { nivel, resolverTipos };
})(window);
