// ============================================
// KEJADIAN ACAK DI KAFE
// Muncul sesekali selama level berjalan (mulai level 2), satu per satu.
//   happy : 🎉 Jam Bahagia   — pendapatan pesanan ×1.5
//   tour  : 🚌 Rombongan Tur — pelanggan kehilangan kesabaran lebih cepat
//   hot   : 🥵 Kompor Ngadat — memasak di kompor lebih lama
//   help  : 🧑‍🍳 Bantuan Dadakan — kesabaran semua pelanggan pulih 40% (diatur oleh onStart)
// Efek dibaca lewat getter (patienceRate, cookScale, rewardScale).
// ============================================
const css = `
#fd-event { position:absolute; top:74px; left:50%; transform:translate(-50%,-8px); min-width:210px; max-width:min(340px,92vw); padding:8px 14px 9px; border-radius:14px; display:none; opacity:0; text-align:center; color:#fffaf0; font-weight:900; box-shadow:0 8px 22px #0003; transition:opacity .25s, transform .25s; z-index:2; }
#fd-event.show { opacity:1; transform:translate(-50%,0); }
#fd-event.good { background:#58734f; }
#fd-event.bad { background:#a85f4d; }
#fd-event b { display:block; font-size:13px; letter-spacing:.5px; }
#fd-event span { display:block; font-size:11px; font-weight:750; opacity:.92; margin-top:1px; }
#fd-event i { display:block; height:4px; margin-top:6px; border-radius:3px; background:#fff4; overflow:hidden; }
#fd-event i em { display:block; height:100%; width:100%; background:#fff; }
@media(max-width:650px){ #fd-event { top:62px; } }
`;

export const EVENT_DEFS = [
    { id: 'happy', icon: '🎉', name: 'Jam Bahagia!', text: 'Pendapatan pesanan ×1.5', good: true, duration: 25, weight: 3 },
    { id: 'help', icon: '🧑‍🍳', name: 'Bantuan Dadakan!', text: 'Pelanggan dihibur: kesabaran pulih', good: true, duration: 0, weight: 2 },
    { id: 'tour', icon: '🚌', name: 'Rombongan Tur!', text: 'Pelanggan lebih tidak sabar', good: false, duration: 20, weight: 3 },
    { id: 'hot', icon: '🥵', name: 'Kompor Ngadat!', text: 'Memasak lebih lama', good: false, duration: 25, weight: 3 }
];

// Jadwal: level 1 tanpa kejadian; makin tinggi level makin sering.
function schedule(level) {
    if (level < 2) return null;
    const gap = Math.max(30, 60 - level * 3);
    return { first: 28 + Math.random() * 14, gapMin: gap, gapMax: gap + 20 };
}

export function createEvents({ onStart, onEnd } = {}) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const el = document.createElement('div');
    el.id = 'fd-event';
    el.innerHTML = '<b></b><span></span><i><em></em></i>';
    (document.getElementById('fd-hud') || document.body).appendChild(el);
    const titleEl = el.querySelector('b');
    const textEl = el.querySelector('span');
    const barEl = el.querySelector('em');

    let sched = null;
    let nextIn = 0;
    let current = null;     // { def, left }
    let lastId = null;
    let hideTimer = 0;

    function chooseDef() {
        const pool = EVENT_DEFS.filter(d => d.id !== lastId);
        const total = pool.reduce((s, d) => s + d.weight, 0);
        let r = Math.random() * total;
        for (const d of pool) {
            r -= d.weight;
            if (r <= 0) return d;
        }
        return pool[0];
    }

    function showBanner(def) {
        el.className = `${def.good ? 'good' : 'bad'} show`;
        el.style.display = 'block';
        titleEl.textContent = `${def.icon} ${def.name}`;
        textEl.textContent = def.text;
        barEl.style.width = '100%';
        barEl.parentElement.style.display = def.duration ? 'block' : 'none';
    }

    function hideBanner() {
        el.classList.remove('show');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { if (!current) el.style.display = 'none'; }, 300);
    }

    function trigger(def) {
        lastId = def.id;
        showBanner(def);
        onStart?.(def);
        if (def.duration > 0) {
            current = { def, left: def.duration };
        } else {
            // Kejadian sesaat: banner tampil sebentar saja.
            current = { def, left: 3.5, instant: true };
        }
    }

    // Dipanggil tiap frame; `running` = false saat jeda / kuis / pembayaran / level selesai.
    function update(delta, running) {
        if (!running) return;
        if (current) {
            current.left -= delta;
            if (!current.instant) barEl.style.width = `${Math.max(0, current.left / current.def.duration) * 100}%`;
            if (current.left <= 0) {
                const ended = current.def;
                current = null;
                hideBanner();
                onEnd?.(ended);
                if (sched) nextIn = sched.gapMin + Math.random() * (sched.gapMax - sched.gapMin);
            }
            return;
        }
        if (!sched) return;
        nextIn -= delta;
        if (nextIn <= 0) trigger(chooseDef());
    }

    function reset(level) {
        current = null;
        lastId = null;
        sched = schedule(level);
        nextIn = sched ? sched.first : 0;
        el.style.display = 'none';
        el.classList.remove('show');
    }

    const is = (id) => current?.def.id === id && !current.instant;

    return {
        update, reset,
        clear: () => reset(1),
        // Pengali laju kesabaran pelanggan (1 = normal).
        patienceRate: () => (is('tour') ? 1.4 : 1),
        // Pengali lama memasak di kompor.
        cookScale: () => (is('hot') ? 1.35 : 1),
        // Pengali pendapatan pesanan.
        rewardScale: () => (is('happy') ? 1.5 : 1),
        get active() { return current?.def || null; }
    };
}
