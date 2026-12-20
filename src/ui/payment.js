import { GAME_TITLE } from '../game/config.js';

// =====================================================
// ANIMASI PEMBAYARAN
// Struk tercetak → metode bayar (QRIS / Kartu / Tunai)
// beranimasi → stempel LUNAS → koin terbang ke HUD.
// =====================================================

const style = document.createElement('style');
style.textContent = `
#fd-pay-layer { position:fixed; inset:0; z-index:900; display:flex; align-items:center; justify-content:flex-end; padding-right:max(24px, 5vw); pointer-events:none; }
@media (max-width:760px) { #fd-pay-layer { justify-content:center; padding-right:0; } }
#fd-pay-layer::before { content:''; position:absolute; inset:0; background:linear-gradient(90deg, rgba(40,30,20,0) 35%, rgba(40,30,20,.45)); animation:fdPayFade .35s ease both; }
#fd-pay-layer.out::before { animation:fdPayFade .35s ease reverse both; }
@keyframes fdPayFade { from{opacity:0} to{opacity:1} }
.fd-pay-card { position:relative; width:min(340px, calc(100vw - 30px)); padding:16px 16px 18px; border-radius:24px; background:linear-gradient(160deg,#fffaf0,#f3e5cf); box-shadow:0 30px 80px #24190f66, inset 0 0 0 1px #fff; color:#4b3829; font-family:Inter,system-ui,sans-serif; animation:fdPayIn .5s cubic-bezier(.2,1.4,.4,1) both; }
#fd-pay-layer.out .fd-pay-card { animation:fdPayOut .4s cubic-bezier(.5,0,.8,.3) both; }
@keyframes fdPayIn { from{ transform:translateY(60px) scale(.8) rotate(-3deg); opacity:0 } to{ transform:none; opacity:1 } }
@keyframes fdPayOut { to{ transform:translateY(-40px) scale(.85); opacity:0 } }
.fd-pay-head { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
.fd-pay-avatar { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; font-size:22px; background:#f4dfc0; box-shadow:inset 0 -3px 0 #e2c49b; animation:fdPayWave 1s ease-in-out infinite; }
@keyframes fdPayWave { 50%{ transform:rotate(-10deg) scale(1.05) } }
.fd-pay-head small { display:block; font-size:9px; letter-spacing:2px; font-weight:900; color:#9c7651; }
.fd-pay-head b { font-size:15px; }
.fd-pay-method { margin-left:auto; padding:6px 10px; border-radius:999px; background:#4b3829; color:#ffe3a3; font-size:10px; font-weight:900; letter-spacing:1.2px; }
.fd-receipt-wrap { position:relative; display:flex; justify-content:center; }
.fd-receipt-slot { position:absolute; top:-5px; left:8%; right:8%; height:10px; border-radius:6px; background:#3d3530; box-shadow:inset 0 3px 4px #0008; z-index:2; }
.fd-receipt { position:relative; width:84%; overflow:hidden; max-height:0; background:#fffdf8; padding:0 14px; font-family:'Courier New',monospace; font-size:12px; color:#3e342b; box-shadow:0 6px 14px #0001; animation:fdPrint 1.05s steps(14) .25s forwards; }
@keyframes fdPrint { to { max-height:260px; padding:14px 14px 18px; } }
.fd-receipt::after { content:''; position:absolute; left:0; right:0; bottom:0; height:8px; background:linear-gradient(-45deg,#f3e5cf 4px,transparent 0) 0 0/10px 8px, linear-gradient(45deg,#f3e5cf 4px,transparent 0) 0 0/10px 8px; }
.r-title { text-align:center; font-weight:900; letter-spacing:1px; font-size:13px; }
.r-sub { text-align:center; font-size:10px; color:#8b7a69; margin-bottom:6px; }
.r-dash { border-top:2px dashed #d8c8b1; margin:7px 0; }
.r-row { display:flex; justify-content:space-between; gap:10px; margin:4px 0; }
.r-row.total { font-weight:900; font-size:14px; }
.fd-pay-stage { position:relative; height:92px; margin-top:14px; display:flex; align-items:center; justify-content:center; }
.fd-pay-status { text-align:center; font-weight:900; font-size:13px; color:#806d59; min-height:18px; transition:color .2s; }
.fd-pay-status.ok { color:#4f7a45; }
/* QRIS */
.fd-qr { position:relative; width:78px; height:78px; padding:6px; border-radius:12px; background:#fff; box-shadow:0 4px 14px #0002; opacity:0; animation:fdPop .35s 1.1s cubic-bezier(.2,1.5,.5,1) forwards; }
.fd-qr i { display:grid; grid-template-columns:repeat(11,1fr); width:100%; height:100%; }
.fd-qr i b { background:#3e342b; } .fd-qr i b.w { background:transparent; }
.fd-qr::before,.fd-qr::after { content:''; position:absolute; width:20px; height:20px; border:4px solid #3e342b; border-radius:4px; background:#fff; }
.fd-qr::before { top:8px; left:8px; } .fd-qr::after { bottom:8px; right:8px; }
.fd-qr .scan { position:absolute; left:4px; right:4px; height:3px; top:6px; background:#e5563f; box-shadow:0 0 10px #e5563f; border-radius:2px; animation:fdScan .5s 1.35s ease-in-out 2 alternate both; }
@keyframes fdScan { from{ top:6px } to{ top:calc(100% - 9px) } }
.fd-phone { position:absolute; right:calc(50% - 100px); width:40px; height:70px; border-radius:9px; background:#2e2a27; border:3px solid #4a433e; transform:translateX(60px) rotate(12deg); opacity:0; animation:fdPhone .6s 1.2s ease forwards; }
.fd-phone::after { content:''; position:absolute; inset:5px 4px 9px; border-radius:4px; background:linear-gradient(#a9dce5,#7fc0b0); }
@keyframes fdPhone { to { transform:translateX(0) rotate(-8deg); opacity:1 } }
/* KARTU */
.fd-edc { position:relative; width:70px; height:86px; border-radius:12px; background:#2e2a27; box-shadow:0 6px 14px #0003; opacity:0; animation:fdPop .35s 1.1s cubic-bezier(.2,1.5,.5,1) forwards; }
.fd-edc::before { content:''; position:absolute; inset:8px 8px 40px; border-radius:5px; background:#9fc5b6; }
.fd-edc::after { content:''; position:absolute; left:12px; right:12px; bottom:10px; height:22px; background:radial-gradient(circle,#e9e5dc 3px,transparent 4px) 0 0/15px 11px; }
.fd-card { position:absolute; width:74px; height:46px; border-radius:7px; background:linear-gradient(135deg,#d4a64f,#b86a4b); box-shadow:0 4px 10px #0003; top:-6px; left:calc(50% - 37px); transform:translateY(-70px) rotate(-8deg); opacity:0; animation:fdCardTap .8s 1.25s cubic-bezier(.3,1.3,.5,1) forwards; }
.fd-card::before { content:''; position:absolute; left:9px; top:13px; width:14px; height:11px; border-radius:2px; background:#f3d9a6; }
@keyframes fdCardTap { 60%{ transform:translateY(8px) rotate(0); opacity:1 } 100%{ transform:translateY(-4px) rotate(0); opacity:1 } }
/* TUNAI */
.fd-bill { position:absolute; width:86px; height:40px; border-radius:6px; background:linear-gradient(135deg,#9cc58a,#6f9a5c); border:2px solid #e6f1dc; box-shadow:0 3px 8px #0002; opacity:0; display:grid; place-items:center; color:#f5ffe9; font-weight:900; font-size:12px; }
.fd-bill:nth-child(1){ animation:fdBill .5s 1.15s ease-out forwards; --r:-10deg; --x:-12px; }
.fd-bill:nth-child(2){ animation:fdBill .5s 1.35s ease-out forwards; --r:6deg; --x:8px; }
.fd-bill:nth-child(3){ animation:fdBill .5s 1.55s ease-out forwards; --r:-2deg; --x:0px; }
@keyframes fdBill { from{ transform:translateY(-60px) rotate(30deg); opacity:0 } to{ transform:translate(var(--x),0) rotate(var(--r)); opacity:1 } }
@keyframes fdPop { from{ transform:scale(.4); opacity:0 } to{ transform:scale(1); opacity:1 } }
/* LUNAS */
.fd-stamp { position:absolute; right:10px; top:66px; padding:6px 12px; border:4px solid #4f7a45; border-radius:10px; color:#4f7a45; font-weight:1000; font-size:22px; letter-spacing:3px; transform:rotate(-14deg) scale(2.6); opacity:0; background:#fffdf8cc; }
.fd-stamp.show { animation:fdStamp .4s cubic-bezier(.3,1.6,.5,1) forwards; }
@keyframes fdStamp { to { transform:rotate(-14deg) scale(1); opacity:.92 } }
.fd-check { position:absolute; inset:0; margin:auto; width:72px; height:72px; border-radius:50%; background:#5e8a52; color:#fff; font-size:40px; font-weight:900; display:grid; place-items:center; transform:scale(0); box-shadow:0 0 0 0 #5e8a5277; }
.fd-check.show { animation:fdCheck .5s cubic-bezier(.2,1.6,.4,1) forwards, fdRing 1s .2s ease-out; }
@keyframes fdCheck { to { transform:scale(1) } }
@keyframes fdRing { to { box-shadow:0 0 0 26px #5e8a5200 } }
.fd-fly-coin { position:fixed; z-index:950; width:26px; height:26px; margin:-13px 0 0 -13px; border-radius:50%; background:radial-gradient(circle at 35% 30%,#fff3c2,#f2c14e 45%,#c8922e); box-shadow:inset 0 -2px 0 #a8741f, 0 3px 8px #0003; display:grid; place-items:center; font:900 12px Arial; color:#8a5a12; pointer-events:none; }
.fd-stat.bump strong { display:inline-block; animation:fdBump .3s ease; color:#c8922e; }
@keyframes fdBump { 50% { transform:scale(1.45) } }
.fd-sparkle { position:fixed; z-index:951; width:8px; height:8px; margin:-4px; border-radius:50%; background:#ffe9a6; pointer-events:none; }
`;
document.head.appendChild(style);

export const formatRupiah = (value) => `Rp${Math.round(value).toLocaleString('id-ID')}`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const METHODS = {
    QRIS: {
        label: 'QRIS',
        stage: '<div class="fd-phone"></div><div class="fd-qr"><i></i><div class="scan"></div></div>',
        status: '📱 Memindai kode QRIS…'
    },
    KARTU: {
        label: 'KARTU DEBIT',
        stage: '<div class="fd-edc"></div><div class="fd-card"></div>',
        status: '💳 Menempelkan kartu ke mesin EDC…'
    },
    TUNAI: {
        label: 'TUNAI',
        stage: '<div class="fd-bill">Rp</div><div class="fd-bill">Rp</div><div class="fd-bill">Rp</div>',
        status: '💵 Menghitung uang tunai…'
    }
};

function flyCoins(fromRect, targetEl, count, playTone, onEach) {
    const target = targetEl?.getBoundingClientRect();
    if (!target) return Promise.resolve();
    const tx = target.left + target.width / 2;
    const ty = target.top + target.height / 2;
    const jobs = [];

    for (let i = 0; i < count; i++) {
        const coin = document.createElement('div');
        coin.className = 'fd-fly-coin';
        coin.textContent = '¢';
        document.body.appendChild(coin);
        const sx = fromRect.left + fromRect.width / 2 + (Math.random() - 0.5) * 120;
        const sy = fromRect.top + fromRect.height * 0.55 + (Math.random() - 0.5) * 60;
        const midX = (sx + tx) / 2 + (Math.random() - 0.5) * 220;
        const midY = Math.min(sy, ty) - 80 - Math.random() * 80;
        const anim = coin.animate([
            { transform: `translate(${sx}px, ${sy}px) scale(.2) rotateY(0deg)`, opacity: 0 },
            { transform: `translate(${sx}px, ${sy - 30}px) scale(1.15) rotateY(180deg)`, opacity: 1, offset: 0.18 },
            { transform: `translate(${midX}px, ${midY}px) scale(1) rotateY(540deg)`, opacity: 1, offset: 0.6 },
            { transform: `translate(${tx}px, ${ty}px) scale(.55) rotateY(900deg)`, opacity: 0.9 }
        ], { duration: 820 + Math.random() * 240, delay: i * 70, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
        coin.style.left = '0px';
        coin.style.top = '0px';
        jobs.push(anim.finished.then(() => {
            coin.remove();
            onEach?.(i);
            playTone?.(900 + i * 40, 0.05, 'triangle');
            // Percikan kecil di HUD
            for (let k = 0; k < 3; k++) {
                const spark = document.createElement('div');
                spark.className = 'fd-sparkle';
                document.body.appendChild(spark);
                const a = Math.random() * Math.PI * 2;
                spark.animate([
                    { transform: `translate(${tx}px, ${ty}px) scale(1)`, opacity: 1 },
                    { transform: `translate(${tx + Math.cos(a) * 30}px, ${ty + Math.sin(a) * 30}px) scale(0)`, opacity: 0 }
                ], { duration: 420, easing: 'ease-out' }).finished.then(() => spark.remove());
            }
        }).catch(() => coin.remove()));
    }
    return Promise.all(jobs);
}

/**
 * Menampilkan animasi pembayaran.
 * @returns {Promise<void>} selesai ketika animasi berakhir.
 */
export async function playPaymentAnimation({
    order,
    price,
    tip,
    coinsEarned,
    orderNumber,
    customerLabel,
    customerEmoji = '🙂',
    playTone,
    onSuccess,
    onCoinArrive
}) {
    document.getElementById('fd-pay-layer')?.remove();

    const methodKey = ['QRIS', 'KARTU', 'TUNAI'][Math.floor(Math.random() * 3)];
    const method = METHODS[methodKey];
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    // Pesanan kombo: minuman ikut masuk struk (price = harga hidangan saja).
    const drinkPrice = order.drink?.price || 0;
    const total = price + drinkPrice + tip;

    const layer = document.createElement('div');
    layer.id = 'fd-pay-layer';
    layer.innerHTML = `
      <div class="fd-pay-card">
        <div class="fd-pay-head">
          <div class="fd-pay-avatar">${customerEmoji}</div>
          <div><small>PEMBAYARAN</small><b>${customerLabel}</b></div>
          <div class="fd-pay-method">${method.label}</div>
        </div>
        <div class="fd-receipt-wrap">
          <div class="fd-receipt-slot"></div>
          <div class="fd-receipt">
            <div class="r-title">${GAME_TITLE.toUpperCase()}</div>
            <div class="r-sub">Struk #${String(orderNumber).padStart(4, '0')} · ${time}</div>
            <div class="r-dash"></div>
            <div class="r-row"><span>${order.icon} ${order.name} x1</span><span>${formatRupiah(price)}</span></div>
            ${order.drink ? `<div class="r-row"><span>${order.drink.icon} ${order.drink.name} x1</span><span>${formatRupiah(drinkPrice)}</span></div>` : ''}
            ${tip > 0 ? `<div class="r-row"><span>⭐ Tip combo</span><span>+${formatRupiah(tip)}</span></div>` : ''}
            <div class="r-dash"></div>
            <div class="r-row total"><span>TOTAL</span><span>${formatRupiah(total)}</span></div>
            <div class="r-sub" style="margin:6px 0 0">Bayar via ${method.label} · +${coinsEarned} koin</div>
          </div>
        </div>
        <div class="fd-pay-stage">${method.stage}<div class="fd-check">✓</div></div>
        <div class="fd-pay-status">🧾 Mencetak struk…</div>
        <div class="fd-stamp">LUNAS</div>
      </div>`;
    document.body.appendChild(layer);

    const qr = layer.querySelector('.fd-qr i');
    if (qr) {
        qr.innerHTML = Array.from({ length: 121 }, () => `<b class="${Math.random() < 0.5 ? 'w' : ''}"></b>`).join('');
    }

    const status = layer.querySelector('.fd-pay-status');
    const card = layer.querySelector('.fd-pay-card');

    // Suara printer struk
    for (let i = 0; i < 6; i++) setTimeout(() => playTone?.(180 + (i % 2) * 40, 0.035, 'square'), 300 + i * 150);

    await wait(1150);
    status.textContent = method.status;
    playTone?.(640, 0.08);

    await wait(1100);
    // Sembunyikan alat bayar, tampilkan centang & stempel
    layer.querySelectorAll('.fd-pay-stage > :not(.fd-check)').forEach((el) => {
        el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 200, fill: 'forwards' });
    });
    layer.querySelector('.fd-check').classList.add('show');
    layer.querySelector('.fd-stamp').classList.add('show');
    status.textContent = `Pembayaran berhasil! ${formatRupiah(total)}`;
    status.classList.add('ok');
    playTone?.(880, 0.1);
    setTimeout(() => playTone?.(1175, 0.16), 110);
    onSuccess?.(total, method.label);

    await wait(450);
    const coinsEl = document.getElementById('fd-coins');
    const statEl = coinsEl?.closest('.fd-stat');
    const flyCount = Math.min(10, Math.max(4, coinsEarned));
    await flyCoins(card.getBoundingClientRect(), coinsEl, flyCount, playTone, (i) => {
        onCoinArrive?.(i, flyCount);
        if (statEl) {
            statEl.classList.remove('bump');
            void statEl.offsetWidth;
            statEl.classList.add('bump');
        }
    });

    await wait(250);
    layer.classList.add('out');
    await wait(400);
    layer.remove();
    statEl?.classList.remove('bump');
}
