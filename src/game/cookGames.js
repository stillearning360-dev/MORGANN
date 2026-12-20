// ============================================
// MINI-GAME MEMASAK (di kompor), satu jenis per hidangan
//   stir  : 🥄 Aduk    — ketuk berulang agar sendok tetap di zona hijau yang bergeser
//   grind : 🥣 Ulek    — TAHAN tombol sampai penuh, lepas di zona hijau
//   flip  : 🍢 Bolak-balik — ketuk tepat saat sate melewati garis pembalik
//   pour  : 🧋 Tuang minuman (pesanan kombo) — sama seperti ulek, tapi untuk gelas
// Tiap mini-game 3 ronde (pour: 2) dan menghasilkan { perfect, good, miss }.
// Seperti mini-game potong, tidak ada kondisi gagal: meleset hanya tanpa bonus.
// Kontrol: E / Spasi (tekan & tahan untuk ulek/tuang) atau tombol di layar.
// ============================================

export const COOK_GAME_INFO = {
    stir: { icon: '🥄', verb: 'Aduk', title: 'ADUK ADONAN', sub: 'Ketuk berulang (E / Spasi / tombol) agar sendok tetap di zona hijau' },
    grind: { icon: '🥣', verb: 'Ulek', title: 'ULEK BUMBU', sub: 'TAHAN tombol (E / Spasi) lalu LEPAS saat isi tepat di zona hijau' },
    flip: { icon: '🍢', verb: 'Bolak-balik', title: 'BOLAK-BALIK SATE', sub: 'Ketuk saat sate melewati garis pembalik' },
    pour: { icon: '🧋', verb: 'Tuang', title: 'TUANG MINUMAN', sub: 'TAHAN tombol lalu LEPAS saat gelas terisi sampai garis hijau' }
};

const BUTTON_TEXT = { stir: 'ADUK!', grind: 'TAHAN…', flip: 'BALIK!', pour: 'TAHAN…' };

const css = `
#fd-cook { position:absolute; left:50%; top:60%; transform:translate(-50%,-50%); width:min(380px,90vw); padding:14px 16px 12px; display:none; border-radius:16px; background:#fff8e9f2; color:#554332; box-shadow:0 10px 30px #24190f55; border:2px solid #e3d3b8; text-align:center; pointer-events:auto; user-select:none; }
#fd-cook-title { font-size:13px; font-weight:950; letter-spacing:1.5px; }
#fd-cook-sub { font-size:11px; font-weight:700; color:#8c7660; margin:2px 0 10px; min-height:26px; }
#fd-cook-track { position:relative; height:30px; border-radius:15px; background:#e6d9c6; overflow:hidden; box-shadow:inset 0 2px 4px #0002; }
#fd-cook-zone { position:absolute; top:0; bottom:0; background:#9bbd84; border-left:2px solid #6f9459; border-right:2px solid #6f9459; }
#fd-cook-fill { position:absolute; left:0; top:0; bottom:0; width:0; background:linear-gradient(90deg,#e9c27a,#d7a65e); display:none; }
#fd-cook-line { position:absolute; top:0; bottom:0; width:4px; margin-left:-2px; background:#6f9459; display:none; }
#fd-cook-marker { position:absolute; top:-1px; bottom:-1px; width:8px; margin-left:-4px; border-radius:4px; background:#4b3829; }
#fd-cook-token { position:absolute; top:50%; font-size:22px; line-height:1; transform:translate(-50%,-50%); display:none; }
#fd-cook-dots { display:flex; justify-content:center; gap:8px; margin:10px 0 4px; }
#fd-cook-dots i { width:14px; height:14px; border-radius:50%; background:#e6d9c6; border:2px solid #cdb994; }
#fd-cook-dots i.perfect { background:#f2c14e; border-color:#c9972a; }
#fd-cook-dots i.good { background:#9bbd84; border-color:#6f9459; }
#fd-cook-dots i.miss { background:#d98b7a; border-color:#b45e4c; }
#fd-cook-result { min-height:18px; font-size:12px; font-weight:900; }
#fd-cook-btn { margin-top:6px; width:100%; padding:12px 0; border:0; border-radius:12px; background:#b77b5b; color:#fffaf0; font-weight:900; font-size:14px; letter-spacing:1px; cursor:pointer; box-shadow:0 4px 0 #87553e; touch-action:none; }
#fd-cook-btn.down { transform:translateY(2px); box-shadow:0 2px 0 #87553e; }
@keyframes fd-cook-shake { 0%,100% { transform:translate(-50%,-50%); } 25% { transform:translate(calc(-50% - 6px),-50%); } 75% { transform:translate(calc(-50% + 6px),-50%); } }
#fd-cook.shake { animation:fd-cook-shake .22s; }
`;

export function createCookMinigame({ playTone, playChop } = {}) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'fd-cook';
    root.innerHTML = `
        <div id="fd-cook-title"></div>
        <div id="fd-cook-sub"></div>
        <div id="fd-cook-track">
          <div id="fd-cook-fill"></div>
          <div id="fd-cook-zone"></div>
          <div id="fd-cook-line"></div>
          <div id="fd-cook-marker"></div>
          <div id="fd-cook-token">🍢</div>
        </div>
        <div id="fd-cook-dots"></div>
        <div id="fd-cook-result"></div>
        <button id="fd-cook-btn" type="button"></button>`;
    (document.getElementById('fd-hud') || document.body).appendChild(root);

    const $ = (id) => root.querySelector(`#${id}`);
    const titleEl = $('fd-cook-title');
    const subEl = $('fd-cook-sub');
    const zoneEl = $('fd-cook-zone');
    const fillEl = $('fd-cook-fill');
    const lineEl = $('fd-cook-line');
    const markerEl = $('fd-cook-marker');
    const tokenEl = $('fd-cook-token');
    const dotsEl = $('fd-cook-dots');
    const resultEl = $('fd-cook-result');
    const btn = $('fd-cook-btn');

    let active = false;
    let kind = 'stir';
    let rounds = 3;
    let idx = 0;
    let results = [];
    let speed = 1;
    let finishing = 0;
    let onDone = null;

    // --- keadaan per jenis ---
    // stir
    let stirPos = 0.5, stirVel = 0, stirT = 0, stirPhase = 0, stirIn = 0, stirTime = 0;
    const STIR_ROUND = 2.3;
    const STIR_W = 0.32;
    // grind / pour
    let holdState = 'idle'; // idle | holding | pause
    let fill = 0, target = 0.7, holdW = 0.2, pauseT = 0;
    // flip
    let flipT = 0, flipTravel = 1, flipWait = 0, flipState = 'wait', flipPassed = 0;
    const FLIP_LINE = 0.78;

    const isHold = () => kind === 'grind' || kind === 'pour';

    function drawDots() {
        dotsEl.innerHTML = Array.from({ length: rounds }, (_, i) => `<i class="${results[i] || ''}"></i>`).join('');
    }

    function say(text, color) {
        resultEl.textContent = text;
        resultEl.style.color = color;
    }

    function record(grade) {
        results.push(grade);
        idx++;
        drawDots();
        if (grade === 'perfect') {
            say('✨ SEMPURNA! +15', '#b9851a');
            playTone?.(880, 0.08);
        } else if (grade === 'good') {
            say('👍 Bagus +8', '#58734f');
            playTone?.(660, 0.07);
        } else {
            say('✖ Meleset', '#b45e4c');
            playTone?.(210, 0.12, 'triangle');
            root.classList.remove('shake');
            void root.offsetWidth;
            root.classList.add('shake');
        }
        if (kind !== 'stir') playChop?.();
        if (idx >= rounds) finishing = 0.6;
    }

    // ---------- ronde baru ----------
    function newRound() {
        if (kind === 'stir') {
            stirPos = 0.5; stirVel = 0; stirT = 0; stirIn = 0; stirTime = 0;
            stirPhase = Math.random() * Math.PI * 2;
            zoneEl.style.width = `${STIR_W * 100}%`;
            return;
        }
        if (isHold()) {
            holdState = 'idle';
            fill = 0;
            holdW = Math.max(0.14, 0.22 - (speed - 1) * 0.05);
            target = 0.5 + holdW / 2 + Math.random() * (0.97 - 0.5 - holdW);
            zoneEl.style.left = `${(target - holdW / 2) * 100}%`;
            zoneEl.style.width = `${holdW * 100}%`;
            fillEl.style.width = '0%';
            return;
        }
        // flip
        flipState = 'wait';
        flipWait = 0.5 + Math.random() * 0.5;
        flipT = 0;
        flipPassed = 0;
        flipTravel = 1.15 / speed;
        tokenEl.style.display = 'none';
    }

    function start(k, { speed: s = 1, rounds: r, onFinish } = {}) {
        kind = COOK_GAME_INFO[k] ? k : 'stir';
        speed = s;
        rounds = r || (kind === 'pour' ? 2 : 3);
        idx = 0;
        results = [];
        finishing = 0;
        onDone = onFinish;
        active = true;

        const info = COOK_GAME_INFO[kind];
        titleEl.textContent = `${info.icon} ${info.title}`;
        subEl.textContent = info.sub;
        btn.textContent = BUTTON_TEXT[kind];
        btn.classList.remove('down');
        say('', '#554332');

        // Tampilkan hanya elemen yang dipakai jenis ini.
        zoneEl.style.display = kind === 'flip' ? 'none' : 'block';
        fillEl.style.display = isHold() ? 'block' : 'none';
        lineEl.style.display = kind === 'flip' ? 'block' : 'none';
        markerEl.style.display = kind === 'stir' ? 'block' : 'none';
        if (kind === 'stir') zoneEl.style.left = '34%';
        if (kind === 'flip') lineEl.style.left = `${FLIP_LINE * 100}%`;
        tokenEl.style.display = 'none';
        tokenEl.textContent = '🍢';
        fillEl.style.width = '0%';

        newRound();
        drawDots();
        root.style.display = 'block';
    }

    function finish() {
        active = false;
        root.style.display = 'none';
        const summary = {
            kind,
            perfect: results.filter(x => x === 'perfect').length,
            good: results.filter(x => x === 'good').length,
            miss: results.filter(x => x === 'miss').length
        };
        onDone?.(summary);
    }

    // ---------- input ----------
    function press() {
        if (!active || finishing > 0) return false;
        btn.classList.add('down');
        if (kind === 'stir') {
            stirVel = Math.min(0.9, stirVel + 0.6);
            playTone?.(420 + Math.random() * 80, 0.04, 'triangle');
        } else if (isHold()) {
            if (holdState === 'idle') {
                holdState = 'holding';
                fill = 0;
            }
        } else if (kind === 'flip') {
            if (flipState === 'fly') {
                const err = Math.abs(flipT - flipTravel);
                const grade = err <= 0.08 ? 'perfect' : err <= 0.2 ? 'good' : 'miss';
                flipState = 'pause';
                flipWait = 0.5;
                tokenEl.textContent = '🍢';
                record(grade);
            } else if (flipState === 'wait') {
                // Terlalu cepat sebelum sate muncul: tidak dihitung.
            }
        }
        return true;
    }

    function release() {
        btn.classList.remove('down');
        if (!active || finishing > 0) return false;
        if (isHold() && holdState === 'holding') {
            const dist = Math.abs(fill - target);
            const grade = dist <= holdW * 0.2 ? 'perfect' : dist <= holdW / 2 ? 'good' : 'miss';
            holdState = 'pause';
            pauseT = 0.55;
            record(grade);
            return true;
        }
        return false;
    }

    // ---------- pembaruan per frame ----------
    function update(delta) {
        if (!active) return;
        if (finishing > 0) {
            finishing -= delta;
            if (finishing <= 0) finish();
            return;
        }

        if (kind === 'stir') {
            stirT += delta;
            stirTime += delta;
            // Gravitasi menarik sendok ke kiri; ketukan mendorongnya ke kanan.
            stirVel = Math.max(-0.8, stirVel - 1.6 * delta);
            stirPos += stirVel * delta;
            if (stirPos <= 0) { stirPos = 0; stirVel = Math.max(0, stirVel); }
            if (stirPos >= 1) { stirPos = 1; stirVel = Math.min(0, stirVel); }
            const center = 0.5 + 0.26 * Math.sin(stirPhase + stirT * (1.5 + (speed - 1) * 0.9));
            zoneEl.style.left = `${(center - STIR_W / 2) * 100}%`;
            markerEl.style.left = `${stirPos * 100}%`;
            if (Math.abs(stirPos - center) <= STIR_W / 2) stirIn += delta;
            if (stirTime >= STIR_ROUND) {
                const ratio = stirIn / STIR_ROUND;
                record(ratio >= 0.7 ? 'perfect' : ratio >= 0.4 ? 'good' : 'miss');
                if (idx < rounds) newRound();
            }
        } else if (isHold()) {
            if (holdState === 'holding') {
                fill = Math.min(1, fill + delta * 0.85 * speed);
                fillEl.style.width = `${fill * 100}%`;
                if (fill >= 1) release(); // meluap: dilepas otomatis
            } else if (holdState === 'pause') {
                pauseT -= delta;
                if (pauseT <= 0 && idx < rounds) newRound();
            }
        } else if (kind === 'flip') {
            if (flipState === 'wait') {
                flipWait -= delta;
                if (flipWait <= 0) {
                    flipState = 'fly';
                    flipT = 0;
                    flipPassed = 0;
                    tokenEl.style.left = '0%'; // mulai dari kiri (hindari kedipan di posisi ronde lalu)
                    tokenEl.style.display = 'block';
                }
            } else if (flipState === 'fly') {
                flipT += delta;
                const p = (flipT / flipTravel) * FLIP_LINE;
                tokenEl.style.left = `${Math.min(1, p) * 100}%`;
                if (flipT > flipTravel + 0.22) {
                    // Terlewat: sate gosong di satu sisi.
                    flipState = 'pause';
                    flipWait = 0.5;
                    tokenEl.textContent = '💨';
                    record('miss');
                }
            } else if (flipState === 'pause') {
                flipWait -= delta;
                if (flipWait <= 0 && idx < rounds) {
                    newRound();
                }
            }
        }
    }

    function cancel() {
        active = false;
        finishing = 0;
        holdState = 'idle';
        btn.classList.remove('down');
        root.style.display = 'none';
    }

    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture?.(e.pointerId); press(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        btn.addEventListener(ev, (e) => { e.preventDefault(); release(); });
    }

    return { start, press, release, update, cancel, isActive: () => active, get kind() { return kind; } };
}
