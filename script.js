/* =========================================================
   НОВОГОДНИЙ САЙТ v3.0 — ПОЛНЫЙ СКРИПТ
   ========================================================= */

const $  = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const rand = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));

/* =========================================================
   1. ЗАГРУЗЧИК
   ========================================================= */
document.body.classList.add('no-scroll');
window.addEventListener('load', () => {
    setTimeout(() => {
        $('#loader').classList.add('hidden');
        document.body.classList.remove('no-scroll');
        $('#music-widget').classList.add('visible');
    }, 2400);
});

/* =========================================================
   2. ЗВЁЗДНОЕ НЕБО
   ========================================================= */
(function initStars() {
    const canvas = $('#stars-canvas');
    const ctx = canvas.getContext('2d');
    let stars = [], W, H;

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
        const count = Math.floor((W * H) / 8000);
        stars = Array.from({ length: count }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            r: Math.random() * 1.4 + 0.3,
            tw: Math.random() * Math.PI * 2,
            speed: Math.random() * 0.02 + 0.005
        }));
    }
    function draw() {
        ctx.clearRect(0, 0, W, H);
        stars.forEach(s => {
            s.tw += s.speed;
            const a = 0.4 + Math.sin(s.tw) * 0.4;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${a})`;
            ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(255,255,255,0.6)';
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    resize(); draw();
})();

/* =========================================================
   3. ПАДАЮЩИЕ ЗВЁЗДЫ
   ========================================================= */
(function initShooting() {
    const canvas = $('#shooting-canvas');
    const ctx = canvas.getContext('2d');
    let W, H, stars = [];

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function spawn() {
        stars.push({
            x: rand(0, W), y: rand(-100, H * 0.5),
            vx: rand(4, 8), vy: rand(2, 4),
            len: rand(60, 120), life: 1
        });
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        for (let i = stars.length - 1; i >= 0; i--) {
            const s = stars[i];
            s.x += s.vx; s.y += s.vy; s.life -= 0.01;
            if (s.life <= 0 || s.x > W + 100 || s.y > H + 100) {
                stars.splice(i, 1); continue;
            }
            const g = ctx.createLinearGradient(
                s.x, s.y, s.x - s.vx * s.len / 8, s.y - s.vy * s.len / 8
            );
            g.addColorStop(0, `rgba(255,255,255,${s.life})`);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = g;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * s.len / 8, s.y - s.vy * s.len / 8);
            ctx.stroke();
        }
        requestAnimationFrame(draw);
    }
    draw();
    setInterval(() => { if (Math.random() < 0.6) spawn(); }, 1500);
})();

/* =========================================================
   4. СНЕГОПАД
   ========================================================= */
(function initSnow() {
    const container = $('#snow-container');
    const symbols = ['❄', '❅', '❆', '•', '*', '·'];
    let active = true, timerId = null;

    function createFlake() {
        if (!active) return;
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.textContent = symbols[randInt(0, symbols.length - 1)];
        flake.style.left = rand(0, 100) + 'vw';
        flake.style.fontSize = rand(0.6, 1.8) + 'em';
        flake.style.animationDuration = rand(6, 14) + 's';
        flake.style.opacity = rand(0.3, 1);
        container.appendChild(flake);
        setTimeout(() => flake.remove(), 15000);
    }
    function start() {
        if (timerId) return;
        active = true; timerId = setInterval(createFlake, 200);
        for (let i = 0; i < 30; i++) setTimeout(createFlake, i * 80);
    }
    function stop() {
        active = false; clearInterval(timerId); timerId = null;
    }
    start();

    $('#snow-toggle').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        if (btn.classList.contains('active')) {
            stop(); btn.classList.remove('active');
            container.classList.add('off');
        } else {
            start(); btn.classList.add('active');
            container.classList.remove('off');
        }
    });
})();

/* =========================================================
   5. ОБРАТНЫЙ ОТСЧЁТ
   ========================================================= */
(function initCountdown() {
    const d = $('#days'), h = $('#hours'), m = $('#minutes'), s = $('#seconds');
    const pad = (n) => String(n).padStart(2, '0');

    function target() {
        const now = new Date();
        const y = now.getFullYear();
        let ny = new Date(y + 1, 0, 1, 0, 0, 0);
        if (now < new Date(y, 0, 1)) ny = new Date(y, 0, 1);
        return ny;
    }
    function tick() {
        const diff = target() - new Date();
        if (diff <= 0) { d.textContent = h.textContent = m.textContent = s.textContent = '00'; return; }
        d.textContent = pad(Math.floor(diff / 86400000));
        h.textContent = pad(Math.floor(diff / 3600000) % 24);
        m.textContent = pad(Math.floor(diff / 60000) % 60);
        s.textContent = pad(Math.floor(diff / 1000) % 60);
    }
    tick(); setInterval(tick, 1000);
})();

/* =========================================================
   6. ЧАСЫ РЕАЛЬНОГО ВРЕМЕНИ
   ========================================================= */
(function initClock() {
    const clockEl = $('#clock');
    const dateEl  = $('#clock-date');
    const days = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
                    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    function tick() {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString('ru-RU');
        dateEl.textContent = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    }
    tick(); setInterval(tick, 1000);
})();

/* =========================================================
   7. САЛЮТ + КОНФЕТТИ
   ========================================================= */
const Fireworks = (function() {
    const canvas = $('#fireworks-canvas');
    const ctx = canvas.getContext('2d');
    let W, H;
    const particles = [], rockets = [];
    const colors = ['#ffd700', '#ff5a5a', '#7ee8fa', '#2ecc71', '#ff8ab5', '#b388ff', '#ffffff'];

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function boom(x, y, count = 60, color = null) {
        const c = color || colors[randInt(0, colors.length - 1)];
        for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + rand(-0.1, 0.1);
            const sp = rand(2, 7);
            particles.push({
                x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                life: 1, decay: rand(0.012, 0.025), color: c, size: rand(1.5, 3.5)
            });
        }
    }
    function confetti(x, y, count = 40) {
        for (let i = 0; i < count; i++) {
            particles.push({
                x, y,
                vx: rand(-8, 8), vy: rand(-15, -5),
                life: 1, decay: rand(0.008, 0.015),
                color: colors[randInt(0, colors.length - 1)],
                size: rand(3, 6), gravity: 0.3
            });
        }
    }
    function launchRocket(x = null) {
        const startX = x ?? rand(W * 0.15, W * 0.85);
        rockets.push({
            x: startX, y: H,
            vx: rand(-0.5, 0.5), vy: rand(-14, -10),
            targetY: rand(H * 0.15, H * 0.45),
            color: colors[randInt(0, colors.length - 1)]
        });
    }
    function update() {
        ctx.clearRect(0, 0, W, H);
        for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.x += r.vx; r.y += r.vy; r.vy += 0.15;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = r.color;
            ctx.shadowBlur = 15; ctx.shadowColor = r.color;
            ctx.fill();
            if (r.y <= r.targetY || r.vy > 0) {
                boom(r.x, r.y, 70, r.color);
                rockets.splice(i, 1);
            }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx; p.y += p.vy;
            p.vx *= 0.97; p.vy *= 0.97;
            p.vy += p.gravity ?? 0.08;
            p.life -= p.decay;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life;
            ctx.shadowBlur = 12; ctx.shadowColor = p.color;
            ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        requestAnimationFrame(update);
    }
    update();

    setInterval(() => {
        if (!document.hidden && Math.random() < 0.4) launchRocket();
    }, 1400);

    return { boom, confetti, launchRocket, multiLaunch(n = 6) {
        for (let i = 0; i < n; i++) setTimeout(launchRocket, i * 150);
    } };
})();

document.addEventListener('click', (e) => {
    const tag = e.target.tagName;
    if (['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'LABEL', 'VIDEO', 'CANVAS'].includes(tag)) return;
    Fireworks.boom(e.clientX, e.clientY, 45);
    Fireworks.boom(e.clientX, e.clientY, 30,
        ['#ffd700', '#ff5a5a', '#7ee8fa', '#2ecc71', '#ff8ab5'][randInt(0, 4)]);
});

/* =========================================================
   8. КАСТОМНЫЙ КУРСОР
   ========================================================= */
(function initCursor() {
    const glow = $('#cursor-glow');
    if (!glow) return;
    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    let gx = x, gy = y;
    document.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
    document.addEventListener('mousedown', () => glow.classList.add('big'));
    document.addEventListener('mouseup',   () => glow.classList.remove('big'));
    (function loop() {
        gx += (x - gx) * 0.2; gy += (y - gy) * 0.2;
        glow.style.left = gx + 'px';
        glow.style.top  = gy + 'px';
        requestAnimationFrame(loop);
    })();
})();

/* =========================================================
   9. ЗВУКИ (Web Audio API)
   ========================================================= */
let audioCtx = null;
function ensureAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}
function playTone(freq, dur, type = 'sine', vol = 0.15, slideTo = null) {
    const ctx = ensureAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
}
const SFX = {
    bell: () => { playTone(880, 0.3, 'sine', 0.2); playTone(1320, 0.4, 'sine', 0.1); },
    whoosh: () => { playTone(400, 0.3, 'sawtooth', 0.05, 1200); },
    boom: () => { playTone(80, 0.4, 'sine', 0.3, 40); playTone(200, 0.15, 'square', 0.1, 60); },
    click: () => playTone(600, 0.08, 'square', 0.08),
    success: () => { playTone(523, 0.15, 'triangle', 0.15); setTimeout(() => playTone(784, 0.2, 'triangle', 0.15), 100); setTimeout(() => playTone(1047, 0.3, 'triangle', 0.15), 200); }
};

/* =========================================================
   10. АДВЕНТ-КАЛЕНДАРЬ
   ========================================================= */
(function initAdvent() {
    const grid = $('#advent-grid');
    const STORAGE_KEY = 'advent2026';
    const messages = [
        '✨ Загадай желание!', '🎁 Скоро подарки!', '❄️ Пусть идёт снег!',
        '🍪 Испеки печенье!', '🎄 Укрась ёлку!', '🔔 Позвони в колокольчик!',
        '☕ Выпей какао!', '🎵 Спой гимн!', '📸 Сделай фото!', '🌟 Улыбнись!',
        '🍊 Съешь мандаринку!', '🕯️ Зажги свечу!', '🛷 Покатайся на санках!',
        '💌 Напиши письмо!', '🧦 Повесь носок!', '🥂 Подними бокал!',
        '🎭 Расскажи стих!', '🍭 Съешь конфету!', '🎊 Хлопни хлопушкой!',
        '🎅 Позвони близким!', '🕊️ Пожелай мира!', '⛄ Слепи снеговика!',
        '🌟 Зажги звезду!', '🎄 С Рождеством!'
    ];
    const icons = ['🎁', '🍬', '🎄', '❄️', '⭐', '🕯️', '🔔', '🎉'];

    let opened = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    function render() {
        grid.innerHTML = '';
        for (let i = 1; i <= 24; i++) {
            const btn = document.createElement('button');
            btn.className = 'advent-door' + (opened.includes(i) ? ' opened' : '');
            btn.dataset.day = i;
            if (opened.includes(i)) {
                btn.textContent = icons[(i - 1) % icons.length];
                btn.title = messages[i - 1];
            } else {
                btn.textContent = i;
            }
            btn.addEventListener('click', () => {
                if (opened.includes(i)) return;
                opened.push(i);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
                render();
                SFX.bell();
                const rect = btn.getBoundingClientRect();
                Fireworks.confetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 25);
                showToast(messages[i - 1]);
            });
            grid.appendChild(btn);
        }
    }
    render();

    $('#advent-reset').addEventListener('click', () => {
        opened = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
        render();
        SFX.click();
    });
})();

// Тост-уведомление
function showToast(text, duration = 2200) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        Object.assign(toast.style, {
            position: 'fixed', bottom: '30px', left: '50%',
            transform: 'translateX(-50%) translateY(100px)',
            background: 'linear-gradient(135deg, #ff5a5a, #ffd700)',
            color: '#1a1a1a', padding: '12px 28px', borderRadius: '50px',
            fontWeight: '700', zIndex: '500',
            boxShadow: '0 10px 30px rgba(255, 107, 107, 0.5)',
            transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            opacity: '1', maxWidth: '90vw', textAlign: 'center'
        });
        document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(100px)';
    }, duration);
}

/* =========================================================
   11. THREE.JS 3D ЁЛКА
   ========================================================= */
(function init3DTree() {
    if (typeof THREE === 'undefined') {
        console.warn('Three.js не загружен');
        return;
    }
    const container = $('#tree3d-container');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        55, container.clientWidth / container.clientHeight, 0.1, 1000
    );
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Ёлка ---
    const treeGroup = new THREE.Group();
    const greenMat = new THREE.MeshStandardMaterial({
        color: 0x2ecc71, emissive: 0x0a3d1f, roughness: 0.6, metalness: 0.1
    });

    for (let i = 0; i < 4; i++) {
        const radius = 1 - i * 0.18;
        const geo = new THREE.ConeGeometry(radius, 1.2, 24);
        const cone = new THREE.Mesh(geo, greenMat);
        cone.position.y = i * 0.85 + 0.5;
        treeGroup.add(cone);
    }

    // Ствол
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.25, 0.7, 12),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 })
    );
    trunk.position.y = -0.15;
    treeGroup.add(trunk);

    // Звезда
    const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28),
        new THREE.MeshStandardMaterial({
            color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 1
        })
    );
    star.position.y = 4.3;
    treeGroup.add(star);

    // Шары
    const colors = [0xff5a5a, 0xffd700, 0x7ee8fa, 0xff8ab5, 0xb388ff, 0xffffff];
    for (let i = 0; i < 55; i++) {
        const y = rand(0.5, 3.8);
        const radius = (1 - y / 5) * 0.85 + 0.1;
        const angle = Math.random() * Math.PI * 2;
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(rand(0.05, 0.09), 8, 8),
            new THREE.MeshStandardMaterial({
                color: colors[randInt(0, colors.length - 1)],
                emissive: 0xffffff, emissiveIntensity: 0.4,
                metalness: 0.5, roughness: 0.2
            })
        );
        ball.position.set(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
        );
        treeGroup.add(ball);
    }

    scene.add(treeGroup);

    // Свет
    scene.add(new THREE.AmbientLight(0x506080, 0.9));
    const keyLight = new THREE.PointLight(0xffd700, 2.5, 25);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x7ee8fa, 1.8, 25);
    fillLight.position.set(-4, 4, -4);
    scene.add(fillLight);
    const rimLight = new THREE.PointLight(0xff5a5a, 1.5, 25);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // Снег
    const snowGeo = new THREE.BufferGeometry();
    const snowCount = 600;
    const positions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 25;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
        color: 0xffffff, size: 0.06, transparent: true, opacity: 0.85
    }));
    snow.position.y = 5;
    scene.add(snow);

    camera.position.set(0, 2.5, 8.5);
    camera.lookAt(0, 1.8, 0);

    // Мышь-вращение
    let mouseX = 0, targetRot = 0;
    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    });
    container.addEventListener('touchmove', (e) => {
        if (e.touches[0]) {
            const rect = container.getBoundingClientRect();
            mouseX = ((e.touches[0].clientX - rect.left) / rect.width - 0.5) * 2;
        }
    }, { passive: true });

    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.012;

        targetRot = mouseX * 1.5;
        treeGroup.rotation.y += (targetRot - treeGroup.rotation.y) * 0.05 + 0.005;

        star.rotation.y = t * 3;
        star.rotation.x = t * 2;

        // Снег падает
        const pos = snow.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
            pos[i] -= 0.025;
            if (pos[i] < -5) pos[i] = 8;
        }
        snow.geometry.attributes.position.needsUpdate = true;
        snow.rotation.y = t * 0.15;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
})();

/* =========================================================
   12. ПОЖЕЛАНИЯ С КАТЕГОРИЯМИ
   ========================================================= */
(function initWishes() {
    const wishes = {
        all: [
            'Пусть Новый год принесёт только радостные события и верных друзей! 🎉',
            'Желаю крепкого здоровья, счастья и исполнения самых смелых желаний! 🥂',
            'Пусть в доме всегда будет тепло, уют и любовь! 🏠❤️',
            'Успехов во всех начинаниях, удачи и вдохновения! 🌟',
            'Пусть Рождество подарит мир, спокойствие и волшебное настроение! ✨',
            'Пусть каждый день будет ярким, как огни новогодней ёлки! 🎆',
            'Благополучия, достатка и исполнения заветных мечтаний! 🎁',
            'Пусть рядом будут любимые люди, а сердце — всегда счастливым! 💖'
        ],
        love: [
            'Пусть любовь согревает сердце в самые холодные зимние вечера! 💕',
            'Желаю, чтобы рядом всегда были те, кто по-настоящему дорог! ❤️',
            'Пусть в твоём доме звучит смех и царят нежность и забота! 🥰',
            'Любви взаимной, чувств искренних и объятий крепких! 💝'
        ],
        luck: [
            'Пусть удача следует за тобой по пятам весь год! 🍀',
            'Пусть всё загаданное под бой курантов обязательно сбудется! ⭐',
            'Везения в делах, попутного ветра и счастливых случайностей! 🌠',
            'Пусть Фортуна улыбается тебе каждый день! 🎰'
        ],
        money: [
            'Пусть кошелёк всегда будет полон, а расходы — приятными! 💰',
            'Достатка, стабильности и выгодных предложений в новом году! 💵',
            'Пусть деньги приходят легко, а тратятся с удовольствием! 🤑',
            'Финансового благополучия и прибыльных начинаний! 💎'
        ],
        health: [
            'Крепкого здоровья, как у богатыря, и настроения, как в праздник! 💪',
            'Пусть тело будет сильным, а дух — бодрым весь год! 🏃',
            'Здоровья тебе и всем твоим близким! 🍎',
            'Пусть каждый день начинается с улыбки и хорошего самочувствия! ☀️'
        ],
        fun: [
            'Пусть праздник длится весь год, а скука обходит стороной! 🎉',
            'Ярких событий, весёлых компаний и незабываемых моментов! 🥳',
            'Пусть будет больше поводов для смеха и радости! 😄',
            'Веселья, задора и хорошего настроения каждый день! 🎊'
        ]
    };
    let currentCat = 'all', lastIndex = -1;
    const card = $('#wish-card');
    const text = $('#wish-text');
    const icon = card.querySelector('.wish-icon');
    const btn  = $('#wish-btn');

    $$('.cat-btn').forEach(b => {
        b.addEventListener('click', () => {
            $$('.cat-btn').forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            currentCat = b.dataset.cat;
            lastIndex = -1;
            SFX.click();
        });
    });

    btn.addEventListener('click', (e) => {
        const list = wishes[currentCat];
        let idx;
        do { idx = randInt(0, list.length - 1); }
        while (idx === lastIndex && list.length > 1);
        lastIndex = idx;

        card.classList.remove('flip');
        void card.offsetWidth;
        card.classList.add('flip');
        text.classList.add('updating');

        SFX.bell();
        const rect = btn.getBoundingClientRect();
        Fireworks.confetti(rect.left + rect.width / 2, rect.top, 30);

        setTimeout(() => {
            text.textContent = list[idx];
            text.classList.remove('updating');
            const icons = ['✨', '🎁', '🌟', '🎄', '❄️', '🔔', '🎊'];
            icon.textContent = icons[randInt(0, icons.length - 1)];
        }, 300);
    });
})();

/* =========================================================
   13. MEMORY ИГРА
   ========================================================= */
(function initMemory() {
    const grid = $('#memory-grid');
    const movesEl = $('#game-moves');
    const foundEl = $('#game-found');
    const EMOJIS = ['🎄', '🎅', '🎁', '⛄', '🦌', '🔔', '❄️', '⭐'];
    let cards = [], flipped = [], moves = 0, found = 0, locked = false;

    function shuffle(a) {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function init() {
        cards = shuffle([...EMOJIS, ...EMOJIS]);
        flipped = []; moves = 0; found = 0; locked = false;
        movesEl.textContent = '0';
        foundEl.textContent = '0';
        grid.innerHTML = '';
        cards.forEach((emoji, i) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = i;
            card.dataset.emoji = emoji;
            card.innerHTML = `
                <div class="memory-inner">
                    <div class="memory-face memory-front">❄️</div>
                    <div class="memory-face memory-back">${emoji}</div>
                </div>`;
            card.addEventListener('click', () => onFlip(card));
            grid.appendChild(card);
        });
    }

    function onFlip(card) {
        if (locked) return;
        if (card.classList.contains('flipped')) return;
        if (card.classList.contains('matched')) return;
        SFX.click();
        card.classList.add('flipped');
        flipped.push(card);
        if (flipped.length === 2) {
            moves++; movesEl.textContent = moves;
            const [a, b] = flipped;
            if (a.dataset.emoji === b.dataset.emoji) {
                setTimeout(() => {
                    a.classList.add('matched');
                    b.classList.add('matched');
                    found++; foundEl.textContent = found;
                    flipped = [];
                    SFX.success();
                    const rect = a.getBoundingClientRect();
                    Fireworks.confetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
                    if (found === EMOJIS.length) {
                        setTimeout(() => {
                            showToast(`🎉 Победа! Ходов: ${moves}`, 3500);
                            Fireworks.multiLaunch(10);
                        }, 400);
                    }
                }, 300);
            } else {
                locked = true;
                setTimeout(() => {
                    a.classList.remove('flipped');
                    b.classList.remove('flipped');
                    flipped = [];
                    locked = false;
                }, 900);
            }
        }
    }

    init();
    $('#game-restart').addEventListener('click', () => { init(); SFX.click(); });
})();

/* =========================================================
   14. СТЕНА ЖЕЛАНИЙ (localStorage)
   ========================================================= */
(function initWall() {
    const STORAGE = 'wishWall2026';
    const form = $('#wall-form');
    const list = $('#wall-list');
    let wishes = JSON.parse(localStorage.getItem(STORAGE) || '[]');

    const seed = [
        { name: 'Аня',  text: 'Счастья, любви и волшебства в новом году! ✨' },
        { name: 'Петя', text: 'Пусть всё получится, а планы сбудутся! 🎯' },
        { name: 'Мама', text: 'Здоровья и мира всей семье! ❤️' }
    ];
    if (!wishes.length && !localStorage.getItem(STORAGE)) {
        wishes = seed;
        localStorage.setItem(STORAGE, JSON.stringify(wishes));
    }

    function render() {
        list.innerHTML = '';
        wishes.slice().reverse().forEach((w, idx) => {
            const card = document.createElement('div');
            card.className = 'wall-card';
            card.innerHTML = `
                <div class="wall-card-name">
                    <span>${escapeHtml(w.name)}</span>
                    <button class="wall-card-del" title="Удалить">✕</button>
                </div>
                <p class="wall-card-text">${escapeHtml(w.text)}</p>`;
            card.querySelector('.wall-card-del').addEventListener('click', () => {
                const realIdx = wishes.length - 1 - idx;
                wishes.splice(realIdx, 1);
                localStorage.setItem(STORAGE, JSON.stringify(wishes));
                render();
                SFX.click();
            });
            list.appendChild(card);
        });
    }

    function escapeHtml(s) {
        const d = document.createElement('div');
        d.textContent = s;
        return d.innerHTML;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#wall-name').value.trim();
        const text = $('#wall-text').value.trim();
        if (!name || !text) return;
        wishes.push({ name, text });
        localStorage.setItem(STORAGE, JSON.stringify(wishes));
        form.reset();
        render();
        SFX.bell();
        const rect = list.getBoundingClientRect();
        Fireworks.confetti(rect.left + rect.width / 2, rect.top + 50, 25);
        showToast('💌 Пожелание добавлено!');
    });

    render();
})();

/* =========================================================
   15. ФОТОБУДКА
   ========================================================= */
(function initPhotoBooth() {
    const video = $('#pb-video');
    const canvas = $('#pb-canvas');
    const startBtn = $('#pb-start');
    const snapBtn = $('#pb-snap');
    const dlBtn = $('#pb-download');
    let stream = null;

    startBtn.addEventListener('click', async () => {
        if (stream) return;
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }, audio: false
            });
            video.srcObject = stream;
            snapBtn.disabled = false;
            startBtn.disabled = true;
            startBtn.textContent = '✅ Камера включена';
            SFX.bell();
        } catch (err) {
            showToast('❌ Нет доступа к камере', 3000);
            console.error(err);
        }
    });

    snapBtn.addEventListener('click', () => {
        const w = video.videoWidth, h = video.videoHeight;
        if (!w) return;
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, w, h);

        // Рамка
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 18;
        ctx.strokeRect(9, 9, w - 18, h - 18);

        // Уголки
        ctx.font = '48px serif';
        ctx.textAlign = 'center';
        ctx.fillText('❄️', 60, 70);
        ctx.fillText('🎄', w - 60, 70);
        ctx.fillText('🎁', 60, h - 40);
        ctx.fillText('⭐', w - 60, h - 40);

        // Текст
        ctx.font = 'bold 42px sans-serif';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.strokeText('С Новым годом!', w / 2, h - 30);
        ctx.fillText('С Новым годом!', w / 2, h - 30);

        // Показать
        video.style.display = 'none';
        canvas.style.display = 'block';
        dlBtn.disabled = false;
        SFX.bell();
        Fireworks.confetti(window.innerWidth / 2, window.innerHeight / 2, 30);
    });

    dlBtn.addEventListener('click', () => {
        const a = document.createElement('a');
        a.download = `newyear-photo-${Date.now()}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        showToast('💾 Фото сохранено!');
    });
})();

/* =========================================================
   16. СНЕГОВИК (drag & drop)
   ========================================================= */
(function initSnowman() {
    const parts = $$('.sm-part');
    const slots = $$('.sm-slot');
    const stage = $('#sm-stage');

    let dragged = null;

    parts.forEach(p => {
        p.addEventListener('dragstart', (e) => {
            dragged = p;
            p.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', p.dataset.part);
        });
        p.addEventListener('dragend', () => {
            p.classList.remove('dragging');
        });
    });

    slots.forEach(slot => {
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => {
            slot.classList.remove('drag-over');
        });
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            const partId = e.dataTransfer.getData('text/plain');
            if (partId === slot.dataset.slot && dragged) {
                slot.textContent = dragged.textContent;
                dragged.classList.add('placed');
                SFX.success();
                const rect = slot.getBoundingClientRect();
                Fireworks.confetti(rect.left + rect.width / 2, rect.top, 15);
                dragged = null;
            }
        });
    });

    // Touch fallback (мобильные)
    parts.forEach(p => {
        p.addEventListener('touchstart', (e) => {
            dragged = p;
            p.classList.add('dragging');
        }, { passive: true });
        p.addEventListener('touchend', (e) => {
            if (!dragged) return;
            const touch = e.changedTouches[0];
            const el = document.elementFromPoint(touch.clientX, touch.clientY);
            const slot = el?.closest('.sm-slot');
            if (slot && slot.dataset.slot === dragged.dataset.part) {
                slot.textContent = dragged.textContent;
                dragged.classList.add('placed');
                SFX.success();
                const rect = slot.getBoundingClientRect();
                Fireworks.confetti(rect.left + rect.width / 2, rect.top, 15);
            }
            dragged.classList.remove('dragging');
            dragged = null;
        });
    });

    $('#sm-reset').addEventListener('click', () => {
        slots.forEach(s => s.textContent = '');
        parts.forEach(p => p.classList.remove('placed'));
        SFX.click();
    });
})();

/* =========================================================
   17. ПИСЬМО ДЕДУ
   ========================================================= */
(function initLetter() {
    const form = $('#letter-form');
    const result = $('#letter-result');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#letter-name').value.trim();
        const wish = $('#letter-wish').value.trim();
        if (!name || !wish) return;

        result.classList.remove('show');
        result.textContent = '📨 Отправляем письмо...';
        SFX.whoosh();

        setTimeout(() => {
            result.textContent = `🎅 Дорогой(ая) ${name}, твоё письмо получено! Дед Мороз обязательно прочтёт его в ближайшее время и постарается исполнить желание! ✨`;
            result.classList.add('show');
            form.reset();
            SFX.success();
            Fireworks.multiLaunch(4);
        }, 1400);
    });
})();

/* =========================================================
   18. МУЗЫКА (Jingle Bells с басом и барабанами)
   ========================================================= */
(function initMusic() {
    let playing = false;
    let scheduledNodes = [];
    let masterGain = null;

    const N = {
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
    };

    const melody = [
        ['E4', 1], ['E4', 1], ['E4', 2],
        ['E4', 1], ['E4', 1], ['E4', 2],
        ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
        ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
        ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
        ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
        ['E4', 1], ['E4', 1], ['E4', 2],
        ['E4', 1], ['E4', 1], ['E4', 2],
        ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
        ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
        ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
        ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4]
    ];

    const BPM = 140;
    const beat = 60 / BPM;

    function playMelodyNote(freq, t, dur) {
        const ctx = audioCtx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        osc.connect(gain); gain.connect(masterGain);
        const a = 0.01, r = 0.08;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18, t + a);
        gain.gain.setValueAtTime(0.18, t + dur - r);
        gain.gain.linearRampToValueAtTime(0, t + dur);
        osc.start(t); osc.stop(t + dur);
        scheduledNodes.push(osc);

        // Колокольчик
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.value = freq * 2;
        bell.connect(bg); bg.connect(masterGain);
        bg.gain.setValueAtTime(0, t);
        bg.gain.linearRampToValueAtTime(0.05, t + 0.005);
        bg.gain.exponentialRampToValueAtTime(0.001, t + dur);
        bell.start(t); bell.stop(t + dur);
        scheduledNodes.push(bell);
    }

    function playBass(t, dur, freq) {
        const ctx = audioCtx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain); gain.connect(masterGain);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.01, t + dur);
        osc.start(t); osc.stop(t + dur);
        scheduledNodes.push(osc);
    }

    function playDrum(t, type) {
        const ctx = audioCtx;
        const gain = ctx.createGain();
        gain.connect(masterGain);
        if (type === 'kick') {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, t);
            osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
            gain.gain.setValueAtTime(0.3, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
            osc.connect(gain);
            osc.start(t); osc.stop(t + 0.15);
            scheduledNodes.push(osc);
        } else if (type === 'snare') {
            // шум через буфер
            const bufSize = ctx.sampleRate * 0.1;
            const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            gain.gain.setValueAtTime(0.08, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
            src.connect(gain);
            src.start(t); src.stop(t + 0.1);
            scheduledNodes.push(src);
        }
    }

    function scheduleAll() {
        let time = audioCtx.currentTime + 0.1;
        melody.forEach(([note, dur], i) => {
            const durSec = dur * beat;
            playMelodyNote(N[note], time, durSec * 0.9);
            // Бас на первой доле такта
            if (i % 4 === 0) {
                playBass(time, durSec * 2, N[note] / 4);
            }
            // Барабаны
            if (i % 2 === 0) playDrum(time, 'kick');
            if (i % 4 === 2) playDrum(time, 'snare');
            time += durSec;
        });
        return time - audioCtx.currentTime;
    }

    function start() {
        ensureAudio();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.7;
        masterGain.connect(audioCtx.destination);
        scheduleAll();
        playing = true;
    }

    function stop() {
        scheduledNodes.forEach(n => { try { n.stop(); } catch (e) {} });
        scheduledNodes = [];
        if (masterGain) {
            masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
            masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        }
        playing = false;
    }

    const btn = $('#music-toggle');
    btn.addEventListener('click', () => {
        if (playing) {
            stop();
            btn.textContent = '🔇';
            btn.classList.remove('active');
        } else {
            start();
            btn.textContent = '🎵';
            btn.classList.add('active');
        }
    });
})();

/* =========================================================
   19. ТЕМА ДЕНЬ/НОЧЬ
   ========================================================= */
(function initTheme() {
    const btn = $('#theme-toggle');
    const saved = localStorage.getItem('theme');
    if (saved === 'day') {
        document.body.classList.add('day-mode');
        btn.textContent = '☀️';
    }
    btn.addEventListener('click', () => {
        document.body.classList.toggle('day-mode');
        const isDay = document.body.classList.contains('day-mode');
        btn.textContent = isDay ? '☀️' : '🌙';
        localStorage.setItem('theme', isDay ? 'day' : 'night');
        SFX.click();
    });
})();

/* =========================================================
   20. САЛЮТ-КНОПКА
   ========================================================= */
$('#fireworks-toggle').addEventListener('click', () => {
    Fireworks.multiLaunch(6);
    SFX.boom();
});

/* =========================================================
   21. ПРОГРЕСС СКРОЛЛА
   ========================================================= */
window.addEventListener('scroll', () => {
    const max = document.body.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    $('#scroll-progress').style.width = pct + '%';
}, { passive: true });

/* =========================================================
   22. КЛАВИАТУРНЫЕ ШОРТКАТЫ
   ========================================================= */
document.addEventListener('keydown', (e) => {
    // Игнорируем при вводе в поля
    const t = e.target.tagName;
    if (['INPUT', 'TEXTAREA'].includes(t)) return;

    const key = e.key.toLowerCase();
    if (key === 'm') $('#music-toggle').click();
    if (key === 'f') $('#fireworks-toggle').click();
    if (key === 's') $('#snow-toggle').click();
    if (key === 'a') {
        document.getElementById('advent').scrollIntoView({ behavior: 'smooth' });
    }
});

/* =========================================================
   23. ПАСХАЛКИ
   ========================================================= */
// Konami code
(function initKonami() {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
                 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let idx = 0;
    document.addEventListener('keydown', (e) => {
        if (e.key === seq[idx]) {
            idx++;
            if (idx === seq.length) {
                Fireworks.multiLaunch(20);
                SFX.success();
                showToast('🎆 СУПЕР-САЛЮТ! 🎆 Конами-код активирован!', 4000);
                idx = 0;
            }
        } else {
            idx = 0;
        }
    });
})();

// Тип "santa"
(function initSantaEgg() {
    let typed = '';
    document.addEventListener('keydown', (e) => {
        if (e.key.length === 1) {
            typed = (typed + e.key.toLowerCase()).slice(-5);
            if (typed === 'santa') {
                const santa = $('#santa-sleigh');
                santa.style.animation = 'none';
                void santa.offsetWidth;
                santa.style.animation = 'santaFly 6s linear';
                SFX.bell();
                showToast('🎅 Хо-хо-хо! Санта летит!', 3000);
                typed = '';
            }
        }
    });
})();

// Клик по логотипу — 5 салютов
$('.logo').addEventListener('click', () => {
    Fireworks.multiLaunch(5);
    SFX.boom();
});

/* =========================================================
   24. СКРОЛЛ-РЕВИЛ
   ========================================================= */
(function initScrollReveal() {
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    $$('.section').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        io.observe(el);
    });
})();

/* =========================================================
   25. МЕЛОЧИ
   ========================================================= */
$('#year').textContent = new Date().getFullYear();
$('#logo-year').textContent = new Date().getFullYear();

// Приветствие в консоли
console.log('%c🎄 С Новым годом! 🎄', 
    'font-size: 24px; font-weight: bold; color: #ffd700; ' +
    'text-shadow: 0 0 10px #ff5a5a;');
console.log('%cПасхалки: Konami-код, слово "santa", клик по логотипу',
    'color: #7ee8fa; font-style: italic;');