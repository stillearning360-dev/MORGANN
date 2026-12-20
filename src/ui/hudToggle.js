// ============================================
// TOMBOL LIPAT HUD
// "^" / "v" : sembunyikan / tampilkan bar skor di atas (waktu tetap terlihat)
// "‹" / "›" : sembunyikan / tampilkan kartu pesanan di kiri
// ============================================
const css = `
.fd-toggle { pointer-events:auto; cursor:pointer; width:26px; height:26px; padding:0; border-radius:4px; border:1px solid var(--lx-line,#ffffff30); background:transparent; color:var(--lx-gold,#d9b979); font:600 15px/1 var(--lx-sans,system-ui); display:grid; place-items:center; transition:background .15s, color .15s; }
.fd-toggle:hover, .fd-toggle:focus-visible { background:var(--lx-gold,#d9b979); color:var(--lx-bg,#1b1613); outline:none; }
#fd-top-toggle { margin-left:6px; }
#fd-topbar.fd-collapsed .fd-stat:not(:has(#fd-time)), #fd-topbar.fd-collapsed .fd-sep { display:none; }
#fd-order { transition:transform .28s cubic-bezier(.3,.9,.3,1); }
#fd-order-toggle { position:absolute; top:12px; left:calc(100% + 8px); background:var(--lx-glass,#1b1613cc); }
#fd-order.fd-collapsed { transform:translateX(calc(-100% - 18px)); }
@media (prefers-reduced-motion:reduce) { #fd-order { transition:none; } }
`;

export function initHudToggle() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const bind = (panelId, btnId, openLabel, closedLabel, openTip, closedTip) => {
        const panel = document.getElementById(panelId);
        const btn = document.getElementById(btnId);
        if (!panel || !btn) return;
        const sync = () => {
            const closed = panel.classList.contains('fd-collapsed');
            btn.textContent = closed ? closedLabel : openLabel;
            btn.title = closed ? closedTip : openTip;
            btn.setAttribute('aria-expanded', String(!closed));
        };
        btn.addEventListener('click', (e) => {
            e.currentTarget.blur();
            panel.classList.toggle('fd-collapsed');
            sync();
        });
        sync();
    };
    bind('fd-topbar', 'fd-top-toggle', '^', 'v', 'Sembunyikan skor', 'Tampilkan skor');
    bind('fd-order', 'fd-order-toggle', '‹', '›', 'Sembunyikan pesanan', 'Tampilkan pesanan');
}
