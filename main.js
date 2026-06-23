'use strict';
/* ============================================================
   PLATINO POOLS — main.js
   100% Vanilla JS — sin librerías externas
   Módulos: Loader · Particles · Hero Entrance · Parallax
            Ripple · Navbar · Mobile Menu · Reveal
            Counters · Card Tilt · Smooth Nav · Form
============================================================ */

const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* ════════════════════════════════════════════════════════════
   1. LOADER
════════════════════════════════════════════════════════════ */
function initLoader() {
    const loader = qs('#loader');
    const bar    = qs('#loaderBar');
    if (!loader || !bar) { startHeroEntrance(); return; }

    let progress = 0;
    const step = () => {
        progress += Math.random() * 12 + 4;
        if (progress >= 100) {
            progress = 100;
            bar.style.width = '100%';
            setTimeout(() => {
                loader.classList.add('loader-out');
                setTimeout(() => {
                    loader.style.display = 'none';
                    startHeroEntrance();
                }, 750);
            }, 280);
            return;
        }
        bar.style.width = progress + '%';
        setTimeout(step, 90 + Math.random() * 80);
    };
    setTimeout(step, 200);
}

/* ════════════════════════════════════════════════════════════
   2. HERO ENTRANCE SEQUENCE
════════════════════════════════════════════════════════════ */
function startHeroEntrance() {
    const sequence = [
        { sel: '#heroBadge',                delay: 80  },
        { sel: '.ht-line:nth-child(1)',     delay: 220 },
        { sel: '.ht-line:nth-child(2)',     delay: 380 },
        { sel: '.ht-line:nth-child(3)',     delay: 530 },
        { sel: '#heroSub',                  delay: 680 },
        { sel: '#heroCTAs',                 delay: 820 },
        { sel: '#heroTrust',                delay: 960 },
        { sel: '.scroll-down',              delay: 1150 },
    ];

    sequence.forEach(({ sel, delay }) => {
        qsa(sel).forEach(el => {
            setTimeout(() => el.classList.add('anim-in'), delay);
        });
    });
}

/* ════════════════════════════════════════════════════════════
   3. PARTICLE CANVAS
════════════════════════════════════════════════════════════ */
function initParticles() {
    const canvas = qs('#particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
        canvas.width  = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const COUNT = 60;

    const mk = (fromBottom = false) => ({
        x:  Math.random() * canvas.width,
        y:  fromBottom ? canvas.height + 8 : Math.random() * canvas.height,
        r:  Math.random() * 1.8 + 0.4,
        vy: -(Math.random() * 0.35 + 0.08),
        vx: (Math.random() - 0.5) * 0.18,
        o:  Math.random() * 0.45 + 0.08,
        c:  Math.random() > 0.5 ? '74,144,217' : '200,203,207',
    });

    const pts = Array.from({ length: COUNT }, () => mk());

    const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.o += (Math.random() - 0.5) * 0.008;
            p.o  = Math.max(0.04, Math.min(0.55, p.o));
            if (p.y < -8) { pts[i] = mk(true); return; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.c},${p.o})`;
            ctx.fill();
        });
        requestAnimationFrame(draw);
    };
    draw();
}

/* ════════════════════════════════════════════════════════════
   4. MOUSE PARALLAX (smooth lerp)
════════════════════════════════════════════════════════════ */
function initParallax() {
    const hero    = qs('.hero');
    const orbs    = qsa('.hero-orb');
    const bgPhoto = qs('.hero-bg-photo');
    if (!hero) return;

    let tx = 0, ty = 0, cx = 0, cy = 0;

    hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width  - 0.5) * 2;
        ty = ((e.clientY - r.top)  / r.height - 0.5) * 2;
    });
    hero.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

    const tick = () => {
        cx += (tx - cx) * 0.055;
        cy += (ty - cy) * 0.055;

        orbs.forEach((orb, i) => {
            const d = (i + 1) * 13;
            orb.style.transform = `translate(${cx * d}px,${cy * d}px)`;
        });

        if (bgPhoto) {
            bgPhoto.style.transform = `scale(1.07) translate(${cx * -9}px,${cy * -6}px)`;
        }

        requestAnimationFrame(tick);
    };
    tick();
}

/* ════════════════════════════════════════════════════════════
   5. BUTTON RIPPLE EFFECT
════════════════════════════════════════════════════════════ */
function initRipple() {
    qsa('.btn-primary, .btn-secondary, .btn-nav-cta, .btn-impact').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const r  = this.getBoundingClientRect();
            const sp = document.createElement('span');
            sp.className = 'btn-ripple';
            sp.style.left = (e.clientX - r.left) + 'px';
            sp.style.top  = (e.clientY - r.top)  + 'px';
            this.appendChild(sp);
            setTimeout(() => sp.remove(), 700);
        });
    });
}

/* ════════════════════════════════════════════════════════════
   6. NAVBAR — scroll hide + glass effect (sin parpadeo)
════════════════════════════════════════════════════════════ */
function initNavbar() {
    const nav  = qs('#navbar');
    let last   = 0;
    let ticking = false;

    const update = () => {
        const y = window.scrollY;

        nav.classList.toggle('scrolled', y > 40);

        if (y < 80) {
            // siempre visible en el top
            nav.classList.remove('navbar-hidden');
        } else if (y > last + 60) {
            // scroll hacia abajo con margen amplio → ocultar
            nav.classList.add('navbar-hidden');
        } else if (y < last - 30) {
            // scroll hacia arriba con margen → mostrar
            nav.classList.remove('navbar-hidden');
        }

        last   = y;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });
}

/* ════════════════════════════════════════════════════════════
   7. MOBILE MENU
════════════════════════════════════════════════════════════ */
function initMobileMenu() {
    const btn  = qs('#mobileBtn');
    const menu = qs('#mobileMenu');
    if (!btn || !menu) return;

    let open = false;
    const spans = qsa('span', btn);

    const toggle = state => {
        open = state;
        menu.classList.toggle('open', open);
        spans[0].style.transform = open ? 'translateY(7px) rotate(45deg)' : '';
        spans[1].style.opacity   = open ? '0' : '';
        spans[2].style.transform = open ? 'translateY(-7px) rotate(-45deg)' : '';
    };

    btn.addEventListener('click', () => toggle(!open));
    qsa('.mobile-link, .mobile-cta').forEach(l => l.addEventListener('click', () => toggle(false)));
}

/* ════════════════════════════════════════════════════════════
   8. SCROLL REVEAL
════════════════════════════════════════════════════════════ */
function initReveal() {
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const delay = parseInt(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('visible'), delay);
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    qsa('.reveal').forEach(el => obs.observe(el));
}

/* ════════════════════════════════════════════════════════════
   9. COUNTER ANIMATION — easeOutCubic
════════════════════════════════════════════════════════════ */
function animateCounter(el) {
    const target   = parseInt(el.dataset.target);
    const duration = 2000;
    const start    = performance.now();
    const run = now => {
        const p = Math.min((now - start) / duration, 1);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(e * target);
        p < 1 ? requestAnimationFrame(run) : (el.textContent = target);
    };
    requestAnimationFrame(run);
}

function initCounters() {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            qsa('.counter', entry.target).forEach(animateCounter);
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.3 });

    qsa('.sec-impact').forEach(el => obs.observe(el));
}

/* ════════════════════════════════════════════════════════════
   10. 3D CARD TILT
════════════════════════════════════════════════════════════ */
function initCardTilt() {
    qsa('.svc-card, .ben-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width  - 0.5;
            const y = (e.clientY - r.top)  / r.height - 0.5;
            card.style.transform = `translateY(-6px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

/* ════════════════════════════════════════════════════════════
   11. SMOOTH SCROLL + ACTIVE NAV LINK
════════════════════════════════════════════════════════════ */
function initNav() {
    qsa('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = qs(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    const sections = qsa('section[id]');
    const links    = qsa('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(s => { if (window.scrollY >= s.offsetTop - 130) current = s.id; });
        links.forEach(l => {
            const active = l.getAttribute('href') === `#${current}`;
            l.classList.toggle('nav-link-active', active);
        });
    }, { passive: true });
}

/* ════════════════════════════════════════════════════════════
   12. FORM → WHATSAPP
════════════════════════════════════════════════════════════ */
function initForm() {
    const form = qs('#contactForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();

        const btn = qs('.btn-form', form);

        // Recoger valores
        const nombre   = form.nombre?.value.trim()   || '';
        const telefono = form.telefono?.value.trim()  || '';
        const email    = form.email?.value.trim()     || '';
        const servicio = form.servicio?.value.trim()  || '';
        const mensaje  = form.mensaje?.value.trim()   || '';

        // Validación mínima
        if (!nombre || !telefono) {
            form.nombre.focus();
            return;
        }

        // Construir mensaje formateado
        const lines = [
            '🏊 *PLATINO POOLS — Nueva Solicitud*',
            '─────────────────────────',
            `👤 *Nombre:* ${nombre}`,
            `📱 *Teléfono:* ${telefono}`,
        ];
        if (email)    lines.push(`📧 *Email:* ${email}`);
        if (servicio) lines.push(`🔧 *Servicio:* ${servicio}`);
        if (mensaje)  lines.push(`💬 *Mensaje:* ${mensaje}`);
        lines.push('─────────────────────────');

        const texto = encodeURIComponent(lines.join('\n'));
        const waURL = `https://wa.me/523321749372?text=${texto}`;

        // Feedback visual
        const orig = btn.innerHTML;
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg> Abriendo WhatsApp...';
        btn.style.background = 'linear-gradient(135deg,#1DA851,#25D366)';
        btn.disabled = true;

        // Abrir WhatsApp
        window.open(waURL, '_blank');

        // Resetear botón y formulario
        setTimeout(() => {
            btn.innerHTML = orig;
            btn.style.background = '';
            btn.disabled = false;
            form.reset();
        }, 3000);
    });
}

/* ════════════════════════════════════════════════════════════
   13. HERO SECTION SERVICE CARDS STAGGER ON SCROLL
════════════════════════════════════════════════════════════ */
function initServiceStagger() {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            qsa('.svc-card', entry.target).forEach((card, i) => {
                setTimeout(() => card.classList.add('visible'), i * 90);
            });
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.05 });

    const grid = qs('.services-grid');
    if (grid) obs.observe(grid);
}

/* ════════════════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initParticles();
    initParallax();
    initRipple();
    initNavbar();
    initMobileMenu();
    initReveal();
    initCounters();
    initCardTilt();
    initNav();
    initForm();
    initServiceStagger();
});
