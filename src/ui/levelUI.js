// ============================================
// UI LEVEL: stat level, bar kesabaran, tantangan,
// animasi tiket pesanan & banner level.
// ============================================
const css = `
#fd-patience-wrap { margin-top:10px; }
#fd-patience-label { display:flex; justify-content:space-between; font-size:10px; letter-spacing:1.2px; font-weight:900; color:#94785d; }
#fd-patience { height:9px; margin-top:5px; border-radius:10px; background:#e6d9c6; overflow:hidden; }
#fd-patience-fill { height:100%; width:100%; border-radius:10px; background:#8ea47c; transition:width .2s linear, background .3s; }
#fd-patience-fill.warn { background:#e6a21f; }
#fd-patience-fill.bad { background:#c8402a; animation:fd-pulse .6s infinite alternate; }
@keyframes fd-pulse { to { opacity:.55; } }
#fd-challenge { margin-top:10px; padding:8px 10px; border-radius:10px; background:#f3e6c9; font-size:11px; font-weight:800; color:#6a523d; line-height:1.45; }
.fd-ticket-in { animation:fd-ticket .75s cubic-bezier(.2,1.3,.4,1); }
@keyframes fd-ticket { 0% { transform:translateX(-115%) rotate(-5deg); opacity:0; } 60% { transform:translateX(6px) rotate(1deg); opacity:1; } 100% { transform:none; } }
#fd-newbadge { position:absolute; top:-12px; right:-8px; padding:5px 10px; border-radius:999px; background:#c8402a; color:#fff4de; border:2px solid #2b1d14; font-size:10px; font-weight:900; letter-spacing:1px; box-shadow:2px 2px 0 #2b1d14; animation:fd-badge 2.4s ease forwards; pointer-events:none; }
@keyframes fd-badge { 0% { transform:scale(0) rotate(-12deg); } 15% { transform:scale(1.2) rotate(6deg); } 25% { transform:scale(1) rotate(-3deg); } 80% { opacity:1; } 100% { transform:scale(1); opacity:0; } }
#fd-levelbanner { position:fixed; inset:0; z-index:70; display:flex; align-items:center; justify-content:center; pointer-events:none; }
#fd-levelbanner > div { padding:20px 34px; text-align:center; border:4px solid #2b1d14; border-radius:20px; background:#f3e6c9; color:#2b1d14; box-shadow:6px 6px 0 #2b1d14; animation:fd-lvl 3s ease forwards; font-family:'Rubik','Segoe UI',system-ui,sans-serif; }
#fd-levelbanner small { display:block; font-size:12px; font-weight:900; letter-spacing:3px; color:#c8402a; }
#fd-levelbanner b { display:block; font-size:clamp(26px,5vw,42px); font-weight:900; margin:4px 0; }
#fd-levelbanner span { font-size:13px; font-weight:700; }
@keyframes fd-lvl { 0% { transform:scale(.4) translateY(30px); opacity:0; } 14% { transform:scale(1.08); opacity:1; } 22% { transform:scale(1); } 82% { opacity:1; transform:translateY(0); } 100% { transform:translateY(-40px); opacity:0; } }
`;

let cache = {};

export function initLevelHUD() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    document.getElementById('fd-topbar')?.insertAdjacentHTML(
        'afterbegin',
        '<div class="fd-stat"><small>LEVEL</small><strong id="fd-level">1</strong></div><div class="fd-sep"></div>'
    );
    document.getElementById('fd-progress')?.insertAdjacentHTML(
        'afterend',
        `<div id="fd-patience-wrap">
           <div id="fd-patience-label"><span>Kesabaran</span><span id="fd-patience-time"></span></div>
           <div id="fd-patience"><div id="fd-patience-fill"></div></div>
         </div>
         <div id="fd-challenge"></div>`
    );
}

function setText(id, html, asHtml = false) {
    if (cache[id] === html) return;
    cache[id] = html;
    const el = document.getElementById(id);
    if (!el) return;
    if (asHtml) el.innerHTML = html;
    else el.textContent = html;
}

export function updateLevelHUD(gameState, lv) {
    setText('fd-level', String(gameState.level));
    setText('fd-orders', `${gameState.levelOrders}/${lv.orders}`);

    const max = gameState.patienceMax || 1;
    const ratio = Math.max(0, Math.min(1, gameState.patienceLeft / max));
    const fill = document.getElementById('fd-patience-fill');
    if (fill) {
        fill.style.width = `${(ratio * 100).toFixed(1)}%`;
        const cls = ratio > 0.5 ? '' : ratio > 0.2 ? 'warn' : 'bad';
        if (fill.className !== cls) fill.className = cls;
    }
    setText(
        'fd-patience-time',
        gameState.orderAngry ? 'Marah' : `${Math.ceil(gameState.patienceLeft)} dtk`
    );
    setText(
        'fd-challenge',
        `<b>Tantangan +${lv.challenge.reward}</b><br>${lv.challenge.text} · ${lv.challenge.progress(gameState.levelStats)}`,
        true
    );
}

// Tiket pesanan meluncur masuk di kartu pesanan + lencana "PESANAN BARU".
export function playTicketAnimation() {
    const card = document.getElementById('fd-order');
    if (!card) return;
    card.classList.remove('fd-ticket-in');
    void card.offsetWidth;
    card.classList.add('fd-ticket-in');
    card.querySelector('#fd-newbadge')?.remove();
    const badge = document.createElement('div');
    badge.id = 'fd-newbadge';
    badge.textContent = 'Pesanan baru';
    card.appendChild(badge);
}

export function showLevelBanner(level, lv, total) {
    document.getElementById('fd-levelbanner')?.remove();
    const el = document.createElement('div');
    el.id = 'fd-levelbanner';
    el.innerHTML = `<div><small>LEVEL ${level} / ${total}</small><b>${lv.name}</b><span>Target: ${lv.orders} pesanan · 🎯 ${lv.challenge.text}</span></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3100);
}
