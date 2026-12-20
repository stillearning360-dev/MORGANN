// ============================================
// MINI-GAME MEMOTONG BAHAN (timing)
// Penanda bergerak bolak-balik; tekan E / Spasi / ketuk tombol saat penanda
// berada di zona hijau. 3 potongan per pesanan. Tidak ada kondisi gagal:
// potongan meleset hanya tidak memberi bonus (waktu level tetap berjalan).
// ============================================
const css = `
#fd-prep { position:absolute; left:50%; top:60%; transform:translate(-50%,-50%); width:min(360px,88vw); padding:14px 16px 12px; display:none; border-radius:16px; background:#fff8e9f2; color:#554332; box-shadow:0 10px 30px #24190f55; border:2px solid #e3d3b8; text-align:center; pointer-events:auto; }
#fd-prep-title { font-size:13px; font-weight:950; letter-spacing:1.5px; }
#fd-prep-sub { font-size:11px; font-weight:700; color:#8c7660; margin:2px 0 10px; }
#fd-prep-track { position:relative; height:26px; border-radius:13px; background:#e6d9c6; overflow:hidden; box-shadow:inset 0 2px 4px #0002; }
#fd-prep-zone { position:absolute; top:0; bottom:0; background:#9bbd84; border-left:2px solid #6f9459; border-right:2px solid #6f9459; }
#fd-prep-perfect { position:absolute; top:0; bottom:0; left:32%; right:32%; background:#f2c14e; opacity:.85; }
#fd-prep-marker { position:absolute; top:-2px; bottom:-2px; width:6px; margin-left:-3px; border-radius:3px; background:#4b3829; }
#fd-prep-dots { display:flex; justify-content:center; gap:8px; margin:10px 0 4px; }
#fd-prep-dots i { width:14px; height:14px; border-radius:50%; background:#e6d9c6; border:2px solid #cdb994; }
#fd-prep-dots i.perfect { background:#f2c14e; border-color:#c9972a; }
#fd-prep-dots i.good { background:#9bbd84; border-color:#6f9459; }
#fd-prep-dots i.miss { background:#d98b7a; border-color:#b45e4c; }
#fd-prep-result { min-height:18px; font-size:12px; font-weight:900; }
#fd-prep-btn { margin-top:6px; width:100%; padding:11px 0; border:0; border-radius:12px; background:#6f865e; color:#fffaf0; font-weight:900; font-size:14px; letter-spacing:1px; cursor:pointer; box-shadow:0 4px 0 #4e6442; touch-action:manipulation; }
#fd-prep-btn:active { transform:translateY(2px); box-shadow:0 2px 0 #4e6442; }
@keyframes fd-prep-shake { 0%,100% { transform:translate(-50%,-50%); } 25% { transform:translate(calc(-50% - 6px),-50%); } 75% { transform:translate(calc(-50% + 6px),-50%); } }
#fd-prep.shake { animation:fd-prep-shake .22s; }
`;

export function createPrepMinigame({ playTone, playChop, getZoneScale = () => 1 }) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'fd-prep';
    root.innerHTML = `
        <div id="fd-prep-title">🔪 POTONG BAHAN</div>
        <div id="fd-prep-sub">Tekan E / Spasi / ketuk saat penanda di zona hijau</div>
        <div id="fd-prep-track"><div id="fd-prep-zone"><div id="fd-prep-perfect"></div></div><div id="fd-prep-marker"></div></div>
        <div id="fd-prep-dots"></div>
        <div id="fd-prep-result"></div>
        <button id="fd-prep-btn" type="button">POTONG!</button>`;
    // Ditempel ke HUD (jika sudah ada) agar ikut tersembunyi bersama HUD.
    (document.getElementById('fd-hud') || document.body).appendChild(root);

    const $ = (id) => root.querySelector(`#${id}`);
    const zoneEl = $('fd-prep-zone');
    const markerEl = $('fd-prep-marker');
    const dotsEl = $('fd-prep-dots');
    const resultEl = $('fd-prep-result');

    let active = false;
    let finishing = 0;
    let cuts = 3;
    let idx = 0;
    let pos = 0;
    let dir = 1;
    let speed = 1;
    let zoneW = 0.26;
    let center = 0.5;
    let results = [];
    let onDone = null;

    function placeZone() {
        const half = zoneW / 2;
        center = half + 0.06 + Math.random() * (1 - zoneW - 0.12);
        zoneEl.style.left = `${(center - half) * 100}%`;
        zoneEl.style.width = `${zoneW * 100}%`;
    }

    function drawDots() {
        dotsEl.innerHTML = Array.from({ length: cuts }, (_, i) => `<i class="${results[i] || ''}"></i>`).join('');
    }

    function start({ cuts: n = 3, speed: s = 1, onFinish } = {}) {
        cuts = n;
        speed = s;
        zoneW = Math.min(0.5, 0.26 * getZoneScale());
        idx = 0;
        pos = 0;
        dir = 1;
        results = [];
        finishing = 0;
        onDone = onFinish;
        active = true;
        resultEl.textContent = '';
        resultEl.style.color = '#554332';
        placeZone();
        drawDots();
        root.style.display = 'block';
    }

    function finish() {
        active = false;
        root.style.display = 'none';
        const summary = {
            perfect: results.filter(r => r === 'perfect').length,
            good: results.filter(r => r === 'good').length,
            miss: results.filter(r => r === 'miss').length
        };
        onDone?.(summary);
    }

    function hit() {
        if (!active || finishing > 0) return false;
        const dist = Math.abs(pos - center);
        const grade = dist <= zoneW * 0.18 ? 'perfect' : dist <= zoneW / 2 ? 'good' : 'miss';
        results.push(grade);
        idx++;
        drawDots();
        playChop?.();
        if (grade === 'perfect') {
            resultEl.textContent = '✨ SEMPURNA! +15';
            resultEl.style.color = '#b9851a';
            playTone?.(880, 0.08);
        } else if (grade === 'good') {
            resultEl.textContent = '👍 Bagus +8';
            resultEl.style.color = '#58734f';
            playTone?.(660, 0.07);
        } else {
            resultEl.textContent = '✖ Meleset';
            resultEl.style.color = '#b45e4c';
            playTone?.(210, 0.12, 'triangle');
            root.classList.remove('shake');
            void root.offsetWidth;
            root.classList.add('shake');
        }
        if (idx >= cuts) finishing = 0.6;
        else placeZone();
        return true;
    }

    function update(delta) {
        if (!active) return;
        if (finishing > 0) {
            finishing -= delta;
            if (finishing <= 0) finish();
            return;
        }
        pos += dir * speed * delta;
        if (pos >= 1) { pos = 1; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        markerEl.style.left = `${pos * 100}%`;
    }

    function cancel() {
        active = false;
        finishing = 0;
        root.style.display = 'none';
    }

    $('fd-prep-btn').addEventListener('pointerdown', (e) => {
        e.preventDefault();
        hit();
    });

    return { start, hit, update, cancel, isActive: () => active };
}
