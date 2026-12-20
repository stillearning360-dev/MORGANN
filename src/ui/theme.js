// =====================================================
// TEMA "SEDERHANA & MEWAH"
// Espresso gelap, gading, garis emas tipis. Dipasang paling akhir
// sehingga menimpa gaya lama tanpa mengubah logika permainan.
// =====================================================
const css = `
:root {
  --lx-bg:#1b1613; --lx-glass:rgba(27,22,19,.88); --lx-ivory:#f4eee2; --lx-muted:#ab9f8e;
  --lx-gold:#c2a267; --lx-line:rgba(194,162,103,.32);
  --lx-serif:'Cormorant Garamond',Georgia,serif; --lx-sans:'Jost','Segoe UI',system-ui,sans-serif;
  --ink:#1b1613; --paper:#f4eee2; --chili:#9d4634; --teal:#2f4a40; --turmeric:#c2a267;
}

/* ---------- HUD dalam permainan ---------- */
#fd-hud { font-family:var(--lx-sans); color:var(--lx-ivory); }
#fd-topbar, #fd-order, #fd-help, #fd-stove, #fd-action, #fd-station-label, #fd-hint, #fd-sound, #mn-bookbtn, #fd-help-btn {
  background:var(--lx-glass); color:var(--lx-ivory); border:1px solid var(--lx-line); border-radius:4px; box-shadow:0 10px 30px #0003; font-family:var(--lx-sans); }

#fd-topbar { padding:8px 14px; gap:8px; top:14px; }
#fd-hud .fd-stat { min-width:66px; }
#fd-hud .fd-stat small { font-weight:400; font-size:9px; letter-spacing:2.5px; color:var(--lx-gold); }
#fd-hud .fd-stat strong { font-family:var(--lx-serif); font-weight:600; font-size:22px; }
#fd-hud .fd-sep { background:var(--lx-line); height:26px; }

#fd-order { display:flex; flex-direction:column; width:min(244px,calc(100vw - 36px)); padding:14px 16px; top:84px; }
#fd-challenge { order:2; }
#fd-order .eyebrow, #fd-order #fd-progress, #fd-ingredients { display:none; }
#fd-order-title { font-family:var(--lx-serif); font-weight:600; font-size:25px; line-height:1.1; margin:0; }
#fd-stage { margin-top:3px; font-size:11.5px; font-weight:400; color:var(--lx-gold); }
#fd-order-desc { min-height:0; margin-top:4px; font-size:11px; color:var(--lx-muted); }
#fd-order-desc:empty { display:none; }
#fd-patience-wrap { margin-top:12px; }
#fd-patience-label { font-weight:400; font-size:10px; letter-spacing:1px; color:var(--lx-muted); }
#fd-patience { height:2px; border-radius:0; background:rgba(244,238,226,.16); }
#fd-patience-fill { border-radius:0; background:var(--lx-gold); }
#fd-patience-fill.warn { background:#d99b45; }
#fd-patience-fill.bad { background:#c9604a; }
#fd-fridge-ingredients { gap:3px 12px; margin-top:12px; order:1; }
.fd-fridge-item { padding:0; background:none; border-radius:0; font-size:12px; font-weight:400; color:var(--lx-ivory); }
.fd-fridge-item.collected { background:none; color:var(--lx-muted); }
#fd-challenge { margin-top:12px; padding:9px 0 0; background:none; border-radius:0; border-top:1px solid var(--lx-line); font-weight:400; font-size:10.5px; color:var(--lx-muted); }
#fd-challenge b { font-weight:500; color:var(--lx-gold); }
#fd-newbadge { background:var(--lx-gold); color:var(--lx-bg); border:0; border-radius:2px; box-shadow:none; font-weight:600; }

#fd-hint { font-weight:400; font-size:13px; padding:10px 20px; }
#fd-station-label { font-weight:500; letter-spacing:2px; }
#fd-toast { border-radius:4px; font-weight:500; }
#fd-action-fill, #fd-stove-fill { background:var(--lx-gold); }
#fd-action-track, #fd-stove-track { background:rgba(244,238,226,.16); }
#fd-stove-title { color:var(--lx-ivory); font-weight:500; }
#fd-stove-note { color:var(--lx-muted); font-weight:400; }

#fd-help { right:18px; bottom:68px; padding:12px 16px; font-size:12px; line-height:1.8; }
#fd-help[hidden] { display:none; }
#fd-help-btn { position:absolute; right:18px; bottom:20px; display:flex; align-items:center; gap:8px; padding:8px 14px; font-size:15px; cursor:pointer; pointer-events:auto; }
#fd-help-btn small { font-size:10px; color:var(--lx-gold); }
body.fd-in-menu #fd-help, body.fd-in-menu #fd-help-btn { display:none; }

#fd-sound { position:fixed; left:18px; bottom:20px; z-index:1000; height:38px; padding:0 14px; font-size:12px; cursor:pointer; }
#mn-bookbtn { left:166px; bottom:20px; height:38px; font-weight:400; font-family:var(--lx-sans); }
#mn-bookbtn kbd { background:none; color:var(--lx-gold); border-color:var(--lx-line); box-shadow:none; }

/* ---------- Kartu jeda, hasil, kuis, level ---------- */
#fd-screen-card, #fd-quiz-card, #fd-levelbanner > div { background:var(--lx-bg); color:var(--lx-ivory); border:1px solid var(--lx-gold); border-radius:6px; box-shadow:0 30px 80px #0007; font-family:var(--lx-sans); }
#fd-screen-title, #fd-quiz-question, #fd-levelbanner b { font-family:var(--lx-serif); font-weight:600; color:var(--lx-ivory); }
#fd-screen-kicker, #fd-quiz-kicker, #fd-levelbanner small { color:var(--lx-gold); font-weight:500; }
#fd-screen-copy, #fd-quiz-feedback { color:var(--lx-muted); }
#fd-hud .fd-btn { background:var(--lx-gold); color:var(--lx-bg); border-radius:3px; box-shadow:none; font-family:var(--lx-sans); font-weight:600; }
#fd-hud .fd-btn.secondary, #fd-hud .fd-btn.ghost { background:transparent; color:var(--lx-ivory); border:1px solid var(--lx-line); }
.fd-quiz-option { background:transparent; color:var(--lx-ivory); border-color:var(--lx-line); border-radius:3px; font-weight:400; font-family:var(--lx-sans); }
.fd-quiz-option:hover { background:rgba(194,162,103,.18); border-color:var(--lx-gold); }

/* ---------- Pembayaran (kiri) ---------- */
#fd-pay-layer { justify-content:flex-start; padding:0 0 0 18px; font-family:var(--lx-sans); }
#fd-pay-layer::before { background:linear-gradient(270deg,rgba(20,16,13,0) 55%,rgba(20,16,13,.35)); }
body:has(#fd-pay-layer:not(.out)) #fd-order { opacity:0; visibility:hidden; transition:opacity .2s; }
#fd-pay-layer .fd-pay-card { width:min(300px,calc(100vw - 36px)); background:var(--lx-bg); color:var(--lx-ivory); border:1px solid var(--lx-gold); border-radius:6px; box-shadow:0 30px 80px #0006; font-family:var(--lx-sans); }
#fd-pay-layer .fd-pay-avatar { background:transparent; border:1px solid var(--lx-line); box-shadow:none; }
#fd-pay-layer .fd-pay-head small { color:var(--lx-gold); font-weight:500; }
#fd-pay-layer .fd-pay-head b { font-family:var(--lx-serif); font-size:19px; font-weight:600; }
#fd-pay-layer .fd-pay-method { background:transparent; color:var(--lx-gold); border:1px solid var(--lx-line); border-radius:2px; font-weight:500; }
#fd-pay-layer .fd-receipt::after { background:linear-gradient(-45deg,var(--lx-bg) 4px,transparent 0) 0 0/10px 8px, linear-gradient(45deg,var(--lx-bg) 4px,transparent 0) 0 0/10px 8px; }
#fd-pay-layer .fd-pay-status { color:var(--lx-muted); font-weight:400; }
#fd-pay-layer .fd-pay-status.ok { color:var(--lx-gold); }
#fd-pay-layer .fd-stamp { border-width:2px; border-radius:2px; font-size:16px; top:auto; bottom:62px; right:14px; }
#fd-pay-layer .fd-pay-head b { font-size:17px; line-height:1.1; }
@media (max-height:620px) { #fd-pay-layer .fd-pay-card { zoom:.82; } }

/* ---------- Menu utama ---------- */
#fd-menu { font-family:var(--lx-sans); color:var(--lx-ivory); }
#fd-menu .mn-slab { font-family:var(--lx-serif); font-weight:600; }
#fd-menu .shade { background:linear-gradient(270deg,rgba(20,16,13,.45),rgba(20,16,13,0) 50%); }
#fd-menu .mn-paper { width:min(520px,48vw); background:var(--lx-bg); background-image:none; box-shadow:1px 0 0 var(--lx-gold),20px 0 60px #0005; padding:28px 48px; justify-content:safe center; }
#fd-menu .mn-paper::after, #fd-menu .mn-band, #fd-menu .mn-top svg, #fd-menu .mn-desc, #fd-menu .mn-keys, #fd-menu .mn-kicker small { display:none; }
#fd-menu .mn-paper > * { flex-shrink:0; }
#fd-menu .mn-kicker { border:0; padding:0; font-weight:400; font-size:10px; letter-spacing:4px; color:var(--lx-gold); }
#fd-menu .mn-title { margin:10px 0 0; line-height:1; }
#fd-menu .mn-title .l1, #fd-menu .mn-title .l2 { color:var(--lx-ivory); transform:none; text-shadow:none; -webkit-text-stroke:0; letter-spacing:1px; font-size:clamp(34px,5.4vw,70px); animation:fdRise .5s both; }
#fd-menu .mn-title .l1 { color:var(--lx-gold); }
#fd-menu .mn-tagline { align-self:flex-start; background:none; color:var(--lx-muted); transform:none; padding:12px 0 0; margin:10px 0 0; border-top:1px solid var(--lx-line); font-weight:300; font-size:11px; }
#fd-menu .mn-levels-title { margin:22px 0 8px; font:400 10px var(--lx-sans); letter-spacing:4px; color:var(--lx-gold); }
#fd-menu .mn-levels { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
#fd-menu .mn-lv { min-width:0; padding:9px 11px; background:transparent; color:var(--lx-ivory); border:1px solid var(--lx-line); border-radius:3px; box-shadow:none; transform:none; font-family:var(--lx-sans); }
#fd-menu .mn-lv small { font-weight:400; font-size:9px; color:var(--lx-gold); }
#fd-menu .mn-lv b { font-family:var(--lx-serif); font-size:16px; font-weight:600; line-height:1.15; }
#fd-menu .mn-lv span { font-size:10px; font-weight:300; }
#fd-menu .mn-lv.sel { background:rgba(194,162,103,.18); border-color:var(--lx-gold); }
#fd-menu .mn-lv.locked { opacity:.38; }
#fd-menu .mn-lv.locked span { font-size:0; }
#fd-menu .mn-lv.locked span::after { content:'Terkunci'; font-size:10px; }
#fd-menu .mn-actions { gap:8px; margin-top:20px; }
.mn-btn, #fd-menu .mn-btn { font:500 11px var(--lx-sans); letter-spacing:2.5px; padding:11px 16px; border:1px solid var(--lx-line); border-radius:3px; background:transparent; color:var(--lx-ivory); box-shadow:none; }
.mn-btn:hover, #fd-menu .mn-btn:hover { transform:none; box-shadow:none; background:rgba(194,162,103,.18); }
#fd-menu .mn-btn.play { flex-basis:100%; justify-content:center; background:var(--lx-gold); color:var(--lx-bg); font-size:13px; font-weight:600; padding:14px; }
#fd-menu .mn-btn.play:hover { background:#d3b679; }
#fd-menu .mn-stats { margin-top:18px; border:0; background:none; }
#fd-menu .mn-stat { padding:0 22px 0 0; margin-right:22px; border-right:1px solid var(--lx-line); }
#fd-menu .mn-stat:last-child { border:0; }
#fd-menu .mn-stat small { font-weight:400; font-size:9px; color:var(--lx-gold); }
#fd-menu .mn-stat b { font-family:var(--lx-serif); font-size:22px; font-weight:600; }

#fd-menu .mn-card { width:min(320px,32vw); min-width:250px; right:max(24px,4vw); max-height:calc(100vh - 130px); overflow:hidden auto; scrollbar-width:none; padding:22px 26px; background:var(--lx-glass); background-image:none; border:1px solid var(--lx-line); border-radius:4px; box-shadow:0 30px 70px #0005; transform:translateY(-50%); animation:fdRise .5s .3s backwards; }
#fd-menu .mn-card::-webkit-scrollbar { display:none; }
#fd-menu .mn-card .tape, #fd-menu .mn-stamp, #fd-menu .mn-card .note, #fd-menu .mn-dish .ic, #fd-menu .mn-dish .desc { display:none; }
#fd-menu .mn-card h3 { font-size:26px; letter-spacing:5px; color:var(--lx-ivory); font-weight:500; }
#fd-menu .mn-card .sub { border-bottom:1px solid var(--lx-gold); font-weight:300; font-size:9px; color:var(--lx-gold); }
#fd-menu .mn-dish { grid-template-columns:none; display:flex; justify-content:space-between; align-items:baseline; padding:7px 0; border-bottom:1px solid rgba(194,162,103,.16); }
#fd-menu .mn-dish .name { font-family:var(--lx-serif); font-weight:500; font-size:18px; }
#fd-menu .mn-dish .price { font-family:var(--lx-sans); font-weight:300; font-size:12px; color:var(--lx-gold); }
#fd-menu .mn-sec { border-top:0; font-weight:400; font-size:9px; color:var(--lx-gold); }
body.fd-in-menu #fd-sound { left:auto; right:18px; bottom:16px; height:32px; }

#fd-howto { font-family:var(--lx-sans); }
#fd-howto .sheet { background:var(--lx-bg); color:var(--lx-ivory); border:1px solid var(--lx-gold); border-radius:6px; box-shadow:0 30px 80px #0007; }
#fd-howto h3 { font-family:var(--lx-serif); color:var(--lx-ivory); border-bottom:1px solid var(--lx-gold); }
#fd-howto .mn-step { border-bottom:1px solid var(--lx-line); }
#fd-howto .mn-step .n { background:transparent; border:1px solid var(--lx-gold); color:var(--lx-gold); font-family:var(--lx-serif); }
#fd-howto .mn-btn { background:var(--lx-gold); color:var(--lx-bg); }

@media (max-height:640px) {
  #fd-menu .mn-paper { padding-top:14px; padding-bottom:14px; }
  #fd-menu .mn-title { display:flex; gap:12px; }
  #fd-menu .mn-title .l1, #fd-menu .mn-title .l2 { font-size:clamp(28px,3.6vw,44px); }
  #fd-menu .mn-tagline, #fd-menu .mn-stats { display:none; }
  #fd-menu .mn-levels-title { margin-top:12px; }
  #fd-menu .mn-actions { margin-top:10px; gap:6px; flex-wrap:wrap; }
  #fd-menu .mn-lv { padding:6px 10px; }
  #fd-menu .mn-btn:not(.play) { flex:1 1 0; justify-content:center; padding:9px 4px; font-size:9.5px; letter-spacing:1px; gap:5px; white-space:nowrap; }
  #fd-menu .mn-btn.play { padding:11px; }
  #fd-menu .mn-card { padding:14px 22px; }
  #fd-menu .mn-card h3 { font-size:21px; }
  #fd-menu .mn-card .sub { margin-bottom:6px; padding-bottom:6px; }
  #fd-menu .mn-dish { padding:3px 0; }
  #fd-menu .mn-dish .name { font-size:16px; }
}
@media (max-width:900px) {
  #fd-menu { overflow-y:auto; background:var(--lx-bg); }
  #fd-menu .mn-paper { width:100%; padding:28px 22px; }
  #fd-menu .mn-card { width:auto; min-width:0; transform:none; max-height:none; margin:0 22px 70px; }
}
@media (max-width:650px) { #fd-order { width:200px; top:75px; left:8px; } #fd-hud .fd-stat { min-width:46px; } }
`;

export function applyTheme() {
    const style = document.createElement('style');
    style.id = 'fd-theme';
    style.textContent = css;
    document.head.appendChild(style);
}
