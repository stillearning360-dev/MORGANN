import { UPGRADES, getWallet, getUpgradeLevel, getUpgradeCost, buyUpgrade } from '../game/upgrades.js';

// ============================================
// TOKO UPGRADE — belanja pakai koin yang terkumpul dari permainan.
// Dibuka dari menu utama atau layar akhir level.
// ============================================
const css = `
#fd-shop { position:fixed; inset:0; z-index:1100; display:none; align-items:center; justify-content:center; background:rgba(35,30,25,.62); backdrop-filter:blur(4px); font-family:'Rubik','Segoe UI',system-ui,sans-serif; }
#fd-shop.show { display:flex; }
#fd-shop .sheet { width:min(560px,calc(100vw - 24px)); max-height:calc(100vh - 24px); overflow-y:auto; padding:22px 22px 18px; background:#f6ead2; color:#2b1d14; border:4px solid #2b1d14; border-radius:18px; box-shadow:8px 8px 0 #2b1d14; }
#fd-shop h3 { margin:0; font:400 24px 'Alfa Slab One','Georgia',serif; letter-spacing:1px; }
#fd-shop .sub { font-size:12px; font-weight:600; opacity:.75; margin:2px 0 12px; }
#fd-shop .wallet { display:inline-flex; align-items:center; gap:8px; padding:7px 14px; border:3px solid #2b1d14; border-radius:999px; background:#f2c14e; font-weight:900; font-size:15px; }
#fd-shop .item { display:grid; grid-template-columns:48px 1fr auto; gap:12px; align-items:center; padding:12px 0; border-bottom:1.5px dashed rgba(43,29,20,.35); }
#fd-shop .ic { width:48px; height:48px; display:grid; place-items:center; font-size:26px; border:3px solid #2b1d14; border-radius:12px; background:#fff8e9; }
#fd-shop .nm { font-weight:900; font-size:15px; }
#fd-shop .ds { font-size:12px; opacity:.8; line-height:1.4; }
#fd-shop .ef { font-size:11px; font-weight:800; color:#a8402a; margin-top:2px; }
#fd-shop .pips { display:flex; gap:4px; margin-top:5px; }
#fd-shop .pips i { width:18px; height:8px; border-radius:4px; border:2px solid #2b1d14; background:#fff8e9; }
#fd-shop .pips i.on { background:#6f9a52; }
#fd-shop .buy { min-width:92px; padding:9px 10px; border:3px solid #2b1d14; border-radius:12px; background:#c8402a; color:#fff4de; font:900 13px 'Rubik',system-ui,sans-serif; cursor:pointer; box-shadow:2px 2px 0 #2b1d14; }
#fd-shop .buy:disabled { background:#d9ccb4; color:#7a6a58; cursor:not-allowed; box-shadow:none; }
#fd-shop .buy.max { background:#6f9a52; color:#fff; }
#fd-shop .close { margin-top:14px; width:100%; padding:11px; border:3px solid #2b1d14; border-radius:12px; background:#2b1d14; color:#fff4de; font:900 14px 'Rubik',system-ui,sans-serif; cursor:pointer; }
#fd-shop .msg { min-height:18px; margin-top:8px; font-size:12px; font-weight:800; color:#a8402a; }
`;

export function createShop({ playTone, onClose } = {}) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'fd-shop';
    document.body.appendChild(root);

    let message = '';

    function render() {
        const rows = UPGRADES.map((u) => {
            const lv = getUpgradeLevel(u.id);
            const cost = getUpgradeCost(u.id);
            const pips = Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
            const now = lv > 0 ? u.effect(lv) : 'Belum dibeli';
            const next = lv < u.max ? ` → ${u.effect(lv + 1)}` : ' (maksimal)';
            const canBuy = cost !== null && getWallet() >= cost;
            const btn = cost === null
                ? `<button class="buy max" disabled>MAKS</button>`
                : `<button class="buy" data-buy="${u.id}" ${canBuy ? '' : 'disabled'}>🪙 ${cost}</button>`;
            return `
              <div class="item">
                <div class="ic">${u.icon}</div>
                <div>
                  <div class="nm">${u.name}</div>
                  <div class="ds">${u.desc}</div>
                  <div class="ef">${now}${next}</div>
                  <div class="pips">${pips}</div>
                </div>
                ${btn}
              </div>`;
        }).join('');

        root.innerHTML = `
          <div class="sheet">
            <h3>TOKO UPGRADE</h3>
            <div class="sub">Upgrade bersifat permanen dan berlaku di semua level.</div>
            <div class="wallet">🪙 ${getWallet().toLocaleString('id-ID')} koin</div>
            ${rows}
            <div class="msg">${message}</div>
            <button class="close" data-close>Tutup</button>
          </div>`;
    }

    root.addEventListener('click', (e) => {
        if (e.target === root || e.target.closest('[data-close]')) {
            close();
            return;
        }
        const id = e.target.closest('[data-buy]')?.dataset.buy;
        if (!id) return;
        const result = buyUpgrade(id);
        if (result.ok) {
            message = '✅ Upgrade berhasil dibeli!';
            playTone?.(990, 0.12);
        } else {
            message = result.reason === 'poor' ? 'Koin belum cukup.' : 'Upgrade sudah maksimal.';
            playTone?.(220, 0.1, 'triangle');
        }
        render();
    });

    function open() {
        message = '';
        render();
        root.classList.add('show');
        playTone?.(560, 0.07);
    }

    function close() {
        if (!root.classList.contains('show')) return;
        root.classList.remove('show');
        playTone?.(420, 0.06);
        onClose?.();
    }

    return { open, close, isOpen: () => root.classList.contains('show') };
}
