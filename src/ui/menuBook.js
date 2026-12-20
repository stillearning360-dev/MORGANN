import { DISH_ICONS } from './mainMenu.js';
import { formatRupiah } from './payment.js';

// =====================================================
// BUKU MENU (di dalam game)
// Buka dengan tombol "Buku Menu" atau tekan B.
// Halaman: sampul → satu hidangan per halaman (bahan,
// langkah, harga) → daftar ringkas.
// Navigasi: tombol panah di buku, atau ← → / A D saat buku terbuka.
// Waktu permainan berhenti selama buku terbuka.
// =====================================================

const style = document.createElement('style');
style.textContent = `
#mn-bookbtn { position:fixed; left:190px; bottom:18px; z-index:45; display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px 14px; border:2px solid #2b1d14; border-radius:10px; background:#f3e6c9; color:#2b1d14; font:700 12px 'Rubik','Segoe UI',system-ui,sans-serif; letter-spacing:1px; box-shadow:3px 3px 0 #2b1d14; transition:transform .12s, box-shadow .12s; }
#mn-bookbtn:hover { transform:translate(-1px,-1px); box-shadow:4px 4px 0 #2b1d14; }
#mn-bookbtn:active { transform:translate(2px,2px); box-shadow:1px 1px 0 #2b1d14; }
#mn-bookbtn svg { width:18px; height:18px; }
#mn-bookbtn kbd { padding:1px 5px; border:1.5px solid #2b1d14; border-radius:4px; background:#fff8e4; font:700 10px 'Rubik',system-ui; }
body.fd-in-menu #mn-bookbtn { display:none; }
@media(max-width:650px){ #mn-bookbtn { left:auto; right:10px; bottom:60px; } }

#mn-book { position:fixed; inset:0; z-index:80; display:none; align-items:center; justify-content:center; background:rgba(43,29,20,.68); font-family:'Rubik','Segoe UI',system-ui,sans-serif; color:#2b1d14; perspective:1800px; }
#mn-book.show { display:flex; }
#mn-book.show .spread { animation:bkOpen .55s cubic-bezier(.2,1.2,.4,1) both; }
@keyframes bkOpen { from { transform:translateY(40px) rotateX(24deg) scale(.88); opacity:0 } to { transform:none; opacity:1 } }
.spread { position:relative; display:grid; grid-template-columns:1fr 1fr; width:min(940px, calc(100vw - 28px)); height:min(560px, calc(100vh - 80px)); background:#1f5247; border-radius:10px; padding:14px; box-shadow:0 30px 70px rgba(0,0,0,.55), inset 0 0 0 3px #d4a64f; }
.spread::before { content:''; position:absolute; top:14px; bottom:14px; left:50%; width:30px; margin-left:-15px; z-index:3; pointer-events:none; background:linear-gradient(90deg, rgba(43,29,20,0), rgba(43,29,20,.28) 50%, rgba(43,29,20,0)); }
.pg { position:relative; padding:28px 34px; background:#f5e9cf; overflow:hidden;
  background-image:radial-gradient(rgba(120,80,40,.10) 1px, transparent 1.4px); background-size:7px 7px; }
.pg.l { border-radius:6px 0 0 6px; box-shadow:inset -12px 0 18px -10px rgba(43,29,20,.35); }
.pg.r { border-radius:0 6px 6px 0; box-shadow:inset 12px 0 18px -10px rgba(43,29,20,.35); transform-origin:left center; }
.pg.flip { animation:bkFlip .45s ease both; }
@keyframes bkFlip { from { transform:rotateY(-80deg); opacity:.2 } to { transform:none; opacity:1 } }
.pg.flipback { animation:bkFlipB .45s ease both; transform-origin:right center; }
@keyframes bkFlipB { from { transform:rotateY(80deg); opacity:.2 } to { transform:none; opacity:1 } }
.pg h2 { font-family:'Alfa Slab One','Georgia',serif; font-weight:400; font-size:34px; color:#1f5247; line-height:1.05; }
.pg .rule { margin:10px 0 14px; border-bottom:3px double #2b1d14; }
.pg .small { font-size:11px; letter-spacing:3px; font-weight:700; text-transform:uppercase; color:#c8402a; }
.pg .num { position:absolute; bottom:14px; font-size:12px; font-weight:700; opacity:.55; }
.pg.l .num { left:34px; } .pg.r .num { right:34px; }

.cover { grid-column:1 / 3; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:6px; background:#1f5247; color:#f5e9cf; border:3px solid #d4a64f; border-radius:6px; margin:6px; }
.cover h1 { font-family:'Alfa Slab One','Georgia',serif; font-weight:400; font-size:clamp(42px,7vw,76px); color:#e6a21f; letter-spacing:4px; text-shadow:3px 3px 0 #0f2e27; }
.cover p { letter-spacing:5px; font-size:13px; font-weight:700; }
.cover .orn { width:180px; height:2px; background:#d4a64f; margin:10px 0; position:relative; }
.cover .orn::after { content:''; position:absolute; left:50%; top:-5px; width:10px; height:10px; margin-left:-5px; background:#c8402a; transform:rotate(45deg); }

.dish-ic { width:150px; height:150px; margin:6px auto 12px; border:4px solid #2b1d14; border-radius:50%; background:#fff8e4; display:grid; place-items:center; box-shadow:5px 5px 0 #2b1d14; }
.dish-ic svg { width:100px; height:100px; }
.pg.l .cap { text-align:center; font-weight:700; font-size:13px; letter-spacing:1px; margin-top:8px; }
.pg.l .price { text-align:center; font-family:'Alfa Slab One','Georgia',serif; font-size:30px; color:#c8402a; margin-top:6px; }
.pg ul { list-style:none; margin:6px 0 16px; padding:0; }
.pg li { display:flex; align-items:center; gap:10px; padding:7px 0; border-bottom:1.5px dashed rgba(43,29,20,.35); font-weight:500; font-size:15px; }
.pg li i { font-style:normal; width:26px; height:26px; border:2px solid #2b1d14; border-radius:50%; background:#e6a21f; display:grid; place-items:center; font:400 13px 'Alfa Slab One',Georgia,serif; flex:none; }
.pg .step { font-size:14px; line-height:1.55; margin:4px 0; }
.pg .step b { color:#1f5247; }
.pg .tip { margin-top:14px; padding:10px 12px; border:2px dashed #c8402a; font-size:12.5px; line-height:1.5; color:#8a2c1b; background:rgba(200,64,42,.06); }
.toc { display:grid; gap:2px; }
.toc button { display:flex; align-items:center; gap:10px; width:100%; text-align:left; cursor:pointer; background:none; border:0; border-bottom:1.5px dashed rgba(43,29,20,.35); padding:9px 4px; font:700 15px 'Rubik',system-ui; color:#2b1d14; }
.toc button:hover { background:rgba(230,162,31,.2); }
.toc button span { margin-left:auto; font-family:'Alfa Slab One',Georgia,serif; font-weight:400; color:#c8402a; font-size:14px; }
.bk-nav { position:absolute; top:50%; width:44px; height:44px; margin-top:-22px; z-index:5; cursor:pointer; border:3px solid #2b1d14; border-radius:50%; background:#e6a21f; color:#2b1d14; font:900 18px system-ui; box-shadow:3px 3px 0 #2b1d14; }
.bk-nav:hover { background:#f0b13a; } .bk-nav:active { transform:translate(2px,2px); box-shadow:1px 1px 0 #2b1d14; }
.bk-nav:disabled { opacity:.35; cursor:default; }
.bk-nav.prev { left:-22px; } .bk-nav.next { right:-22px; }
.bk-close { position:absolute; top:-18px; right:-18px; z-index:6; width:42px; height:42px; cursor:pointer; border:3px solid #2b1d14; border-radius:50%; background:#c8402a; color:#fff4de; font:900 18px system-ui; box-shadow:3px 3px 0 #2b1d14; }
.bk-hint { position:absolute; bottom:-34px; left:0; right:0; text-align:center; color:#f5e9cf; font-size:12px; letter-spacing:1px; }
@media(max-width:760px){ .spread { grid-template-columns:1fr; height:calc(100vh - 90px); overflow-y:auto; } .pg.l { display:none; } .pg.r { border-radius:6px; } .bk-nav.prev { left:-10px; } .bk-nav.next { right:-10px; } .cover { grid-column:1; } .spread::before { display:none; } }
`;
document.head.appendChild(style);

const BOOK_ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 4c3-1 6-1 8 1v12c-2-2-5-2-8-1zM18 4c-3-1-6-1-8 1v12c2-2 5-2 8-1z"/></svg>`;

export function createMenuBook({ recipes, drinks = [], ingredients, onToggle, playTone }) {
    const btn = document.createElement('button');
    btn.id = 'mn-bookbtn';
    btn.innerHTML = `${BOOK_ICON}BUKU MENU <kbd>B</kbd>`;
    document.body.appendChild(btn);

    const root = document.createElement('div');
    root.id = 'mn-book';
    document.body.appendChild(root);

    // halaman: 0 = sampul, 1..n = hidangan, n+1..n+m = minuman, terakhir = daftar ringkas
    const total = recipes.length + drinks.length + 2;
    let page = 0;
    let open = false;

    function dishPages(r, i) {
        const list = (ingredients[r.name] || []).map((g, k) => `<li><i>${k + 1}</i>${g.name}</li>`).join('');
        return {
            left: `
              <div class="small">Hidangan ${i + 1} dari ${recipes.length}</div>
              <h2>${r.name}</h2><div class="rule"></div>
              <div class="dish-ic">${DISH_ICONS[r.name] || ''}</div>
              <div class="cap">${r.region || 'Pesanan khas Nusantara'}</div>
              <div class="price">${formatRupiah(r.price).replace('Rp', 'Rp ')}</div>
              <div class="num">${i + 2}</div>`,
            right: `
              <div class="small">Bahan-bahan</div>
              <ul>${list}</ul>
              <div class="small">Cara membuat</div>
              <div class="step"><b>1. Persiapan —</b> ${r.prep}.</div>
              <div class="step"><b>2. Memasak —</b> ${r.cook} di kompor.</div>
              <div class="step"><b>3. Sajikan —</b> angkat dari kompor, chef mengantar ke meja pelanggan.</div>
              <div class="tip">💡 ${r.fact || ''}<br>Hadiah dasar <b>${r.reward}</b>. Selesaikan cepat untuk bintang dan tip lebih besar!</div>
              <div class="num">${i + 3}</div>`
        };
    }

    function drinkPages(d, i) {
        const list = (d.ingredients || []).map((g, k) => `<li><i>${k + 1}</i>${g}</li>`).join('');
        const n = recipes.length;
        return {
            left: `
              <div class="small">Minuman ${i + 1} dari ${drinks.length}</div>
              <h2>${d.name}</h2><div class="rule"></div>
              <div class="dish-ic" style="font-size:80px;line-height:1">${d.icon}</div>
              <div class="cap">${d.region || 'Minuman khas Nusantara'}</div>
              <div class="price">${formatRupiah(d.price).replace('Rp', 'Rp ')}</div>
              <div class="num">${n + i + 2}</div>`,
            right: `
              <div class="small">Bahan-bahan</div>
              <ul>${list}</ul>
              <div class="small">Cara membuat</div>
              <div class="step"><b>1. Persiapan —</b> ${d.prep}.</div>
              <div class="step"><b>2. Tuang —</b> di kompor, setelah memasak hidangan, tahan tombol lalu lepas tepat di garis hijau.</div>
              <div class="step"><b>3. Sajikan —</b> minuman diantar bersama hidangan sebagai <b>paket kombo</b>.</div>
              <div class="tip">💡 ${d.fact || ''}<br>Pesanan kombo menambah <b>${formatRupiah(d.price).replace('Rp', 'Rp ')}</b> ke tagihan dan skor dasar lebih besar. Kombo muncul mulai level 2.</div>
              <div class="num">${n + i + 3}</div>`
        };
    }

    function render(dir = 0) {
        const n = recipes.length;
        let inner = '';
        if (page === 0) {
            inner = `<div class="cover"><p>DAFTAR HIDANGAN</p><div class="orn"></div><h1>MENU</h1><div class="orn"></div><p>DAPUR NUSANTARA</p><p style="margin-top:22px;font-weight:500;letter-spacing:1px;opacity:.8">Hidangan &amp; minuman · balik halaman untuk bahan &amp; cara membuat</p></div>`;
        } else if (page <= n) {
            const d = dishPages(recipes[page - 1], page - 1);
            inner = `<div class="pg l ${dir < 0 ? 'flipback' : ''}">${d.left}</div><div class="pg r ${dir > 0 ? 'flip' : ''}">${d.right}</div>`;
        } else if (page <= n + drinks.length) {
            const d = drinkPages(drinks[page - n - 1], page - n - 1);
            inner = `<div class="pg l ${dir < 0 ? 'flipback' : ''}">${d.left}</div><div class="pg r ${dir > 0 ? 'flip' : ''}">${d.right}</div>`;
        } else {
            const drinkRows = drinks.map((d, i) => `<button data-go="${n + i + 1}">${d.icon} ${d.name}<span>${formatRupiah(d.price).replace('Rp', 'Rp ')}</span></button>`).join('');
            const rows = recipes.map((r, i) => `<button data-go="${i + 1}">${r.name}<span>${formatRupiah(r.price).replace('Rp', 'Rp ')}</span></button>`).join('');
            inner = `
              <div class="pg l"><div class="small">Ringkasan</div><h2>Semua Hidangan</h2><div class="rule"></div><div class="toc">${rows}</div><div class="num">${n + drinks.length + 2}</div></div>
              <div class="pg r ${dir > 0 ? 'flip' : ''}"><div class="small">Paket kombo</div><h2>Minuman</h2><div class="rule"></div>
                <div class="toc">${drinkRows}</div>
                <div class="tip">Ambil bahan, potong, masak, lalu tuang minuman. Tekan <b>B</b> kapan saja untuk membuka buku ini. Waktu berhenti saat buku terbuka.</div></div>`;
        }
        root.innerHTML = `
          <div class="spread">
            <button class="bk-close" data-act="close" aria-label="Tutup">✕</button>
            <button class="bk-nav prev" data-act="prev" ${page === 0 ? 'disabled' : ''}>◀</button>
            <button class="bk-nav next" data-act="next" ${page === total - 1 ? 'disabled' : ''}>▶</button>
            ${inner}
            <div class="bk-hint">← → untuk membalik halaman · B atau ESC untuk menutup</div>
          </div>`;
        // hindari animasi buka diulang saat membalik halaman
        if (dir !== 0) root.querySelector('.spread').style.animation = 'none';
    }

    function go(delta) {
        const next = Math.max(0, Math.min(total - 1, page + delta));
        if (next === page) return;
        page = next;
        playTone?.(delta > 0 ? 700 : 600, 0.06, 'triangle');
        render(delta);
    }

    function openBook() {
        if (open) return;
        open = true;
        page = 0;
        render();
        root.classList.add('show');
        playTone?.(520, 0.08);
        onToggle?.(true);
    }

    function closeBook() {
        if (!open) return;
        open = false;
        root.classList.remove('show');
        playTone?.(420, 0.06);
        onToggle?.(false);
    }

    btn.addEventListener('click', (e) => { e.currentTarget.blur(); open ? closeBook() : openBook(); });
    root.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        const goto = e.target.closest('[data-go]')?.dataset.go;
        if (goto) { page = Number(goto); render(1); return; }
        if (act === 'next') go(1);
        else if (act === 'prev') go(-1);
        else if (act === 'close' || e.target === root) closeBook();
    });

    window.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        if (e.code === 'KeyB') {
            if (document.body.classList.contains('fd-in-menu')) return;
            open ? closeBook() : openBook();
            return;
        }
        if (!open) return;
        if (e.code === 'Escape') { closeBook(); e.stopImmediatePropagation(); }
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') go(1);
        else if (e.code === 'ArrowLeft' || e.code === 'KeyA') go(-1);
    }, true);

    return { open: openBook, close: closeBook, isOpen: () => open };
}
