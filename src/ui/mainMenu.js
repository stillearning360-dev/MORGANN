import {
    GAME_TITLE_LINES,
    GAME_TAGLINE,
    GAME_KICKER
} from '../game/config.js';
import { formatRupiah } from './payment.js';

// =====================================================
// MENU UTAMA — gaya poster warung
// Kertas krem, tinta pekat, huruf slab bercetak, bayangan
// tegas, dan ikon makanan gambar tangan (SVG).
// Tanpa kaca buram, tanpa gradasi teks, tanpa emoji.
// Kamera 3D di belakangnya berkeliling cafe (lihat main.js).
// =====================================================

const INK = '#2b1d14';
const PAPER = '#f3e6c9';
const CHILI = '#c8402a';
const TEAL = '#1f5247';
const TURMERIC = '#e6a21f';

const style = document.createElement('style');
style.textContent = `
:root { --ink:${INK}; --paper:${PAPER}; --chili:${CHILI}; --teal:${TEAL}; --turmeric:${TURMERIC}; --paper-dark:#e8d6b0; }
body.fd-in-menu #fd-topbar, body.fd-in-menu #fd-order, body.fd-in-menu #fd-help,
body.fd-in-menu #fd-hint, body.fd-in-menu #fd-station-label { opacity:0; visibility:hidden; }
#fd-topbar, #fd-order, #fd-help { transition:opacity .5s ease .2s; }

#fd-menu { position:fixed; inset:0; z-index:40; font-family:'Rubik','Segoe UI',system-ui,sans-serif; color:var(--ink); overflow:hidden; }
#fd-menu.hidden { display:none; }
.mn-slab { font-family:'Alfa Slab One','Rockwell','Georgia',serif; font-weight:400; }

/* Bayangan tipis di kanan agar kartu menu terbaca di atas pemandangan 3D */
#fd-menu .shade { position:absolute; inset:0; pointer-events:none; background:
   linear-gradient(270deg, rgba(43,29,20,.45), rgba(43,29,20,0) 55%),
   radial-gradient(ellipse at 50% 120%, rgba(43,29,20,.35), transparent 60%); }

/* ---------- Kertas poster kiri ---------- */
.mn-paper { position:absolute; top:0; bottom:0; left:0; width:min(680px, 56vw); background:var(--paper); box-shadow:10px 0 0 var(--ink), 24px 0 60px rgba(0,0,0,.35); display:flex; flex-direction:column; padding:30px 54px 76px 56px; overflow-y:auto; scrollbar-width:none;
  background-image:
    radial-gradient(rgba(120,80,40,.10) 1px, transparent 1.4px),
    radial-gradient(rgba(255,255,255,.35) 1px, transparent 1.4px);
  background-size:7px 7px, 11px 11px; background-position:0 0, 3px 5px; }
.mn-paper::-webkit-scrollbar { display:none; }
.mn-paper::after { content:''; position:absolute; top:0; bottom:0; right:-24px; width:24px; pointer-events:none;
  background:radial-gradient(circle at 0 50%, var(--paper) 10px, transparent 10.5px) 0 0/24px 30px repeat-y; }
.mn-band { height:22px; margin:-30px -54px 24px -56px; border-bottom:4px solid var(--ink);
  background:
    linear-gradient(45deg, var(--chili) 25%, transparent 25%) 0 0/22px 22px,
    linear-gradient(-45deg, var(--chili) 25%, transparent 25%) 0 0/22px 22px,
    var(--turmeric); }
.mn-top { display:flex; align-items:center; gap:14px; }
.mn-top svg { flex:none; width:58px; height:58px; }
.mn-kicker { font-weight:700; font-size:12px; letter-spacing:3px; text-transform:uppercase; padding-bottom:6px; border-bottom:3px double var(--ink); }
.mn-kicker small { display:block; font-weight:500; letter-spacing:1.5px; font-size:11px; margin-top:4px; opacity:.7; }

.mn-title { margin:22px 0 4px; line-height:.92; }
.mn-title .l1 { display:block; font-size:clamp(34px,4.4vw,58px); color:var(--teal); letter-spacing:6px; text-shadow:3px 3px 0 var(--paper-dark); animation:fdPress .7s .2s cubic-bezier(.2,1.3,.4,1) both; }
.mn-title .l2 { display:block; font-size:clamp(46px,7.2vw,96px); color:var(--chili); letter-spacing:1px; transform:rotate(-2deg); transform-origin:0 100%;
  text-shadow:2px 2px 0 var(--ink), 4px 4px 0 var(--ink), 6px 6px 0 var(--ink), 8px 8px 0 var(--ink), 9px 9px 0 var(--ink);
  -webkit-text-stroke:2px var(--ink); paint-order:stroke fill; animation:fdPress2 .8s .45s cubic-bezier(.2,1.3,.4,1) both; }
@keyframes fdPress { from { transform:scale(1.25); opacity:0 } to { transform:none; opacity:1 } }
@keyframes fdPress2 { from { transform:rotate(-2deg) scale(1.3); opacity:0 } to { transform:rotate(-2deg); opacity:1 } }

.mn-tagline { display:inline-block; margin:22px 0 0; padding:6px 14px 6px; background:var(--ink); color:var(--paper); font-weight:700; font-size:12px; letter-spacing:4px; text-transform:uppercase; transform:rotate(-1deg); animation:fdRise .5s .9s both; }
.mn-desc { margin:18px 0 26px; max-width:470px; font-size:15.5px; line-height:1.7; font-weight:400; animation:fdRise .5s 1s both; }
.mn-desc b { font-weight:700; background:linear-gradient(transparent 62%, rgba(230,162,31,.55) 62%); }
@keyframes fdRise { from { transform:translateY(14px); opacity:0 } to { transform:none; opacity:1 } }

.mn-actions { display:flex; flex-wrap:wrap; gap:16px; animation:fdRise .5s 1.1s both; }
.mn-btn { cursor:pointer; font:700 15px 'Rubik',system-ui,sans-serif; letter-spacing:2px; text-transform:uppercase; padding:15px 26px; border:3px solid var(--ink); border-radius:4px; color:var(--ink); background:var(--paper);
  box-shadow:5px 5px 0 var(--ink); transition:transform .12s, box-shadow .12s, background .12s; display:inline-flex; align-items:center; gap:10px; }
.mn-btn:hover { transform:translate(-2px,-2px); box-shadow:7px 7px 0 var(--ink); background:#fff6dc; }
.mn-btn:active { transform:translate(4px,4px); box-shadow:1px 1px 0 var(--ink); }
.mn-btn.play { background:var(--chili); color:#fff4de; font-size:18px; padding:17px 32px; }
.mn-btn.play:hover { background:#d44a32; }
.mn-btn svg { width:18px; height:18px; }

.mn-stats { display:flex; gap:0; margin-top:30px; border:3px solid var(--ink); width:max-content; max-width:100%; background:rgba(255,248,230,.6); animation:fdRise .5s 1.2s both; }
.mn-stat { padding:9px 20px 8px; border-right:3px solid var(--ink); }
.mn-stat:last-child { border-right:0; }
.mn-stat small { display:block; font-size:10px; letter-spacing:2.4px; font-weight:700; opacity:.7; }
.mn-stat b { font-family:'Alfa Slab One','Georgia',serif; font-weight:400; font-size:24px; line-height:1.15; }

.mn-keys { margin-top:auto; padding-top:26px; display:flex; flex-wrap:wrap; gap:8px 18px; font-size:12px; font-weight:500; animation:fdRise .5s 1.3s both; }
.mn-keys span { display:inline-flex; align-items:center; gap:5px; }
.mn-keys kbd { display:inline-block; min-width:24px; padding:2px 6px; text-align:center; border:2px solid var(--ink); border-radius:4px; background:#fff8e4; font:700 11px 'Rubik',system-ui; box-shadow:0 2px 0 var(--ink); }

/* ---------- Kartu daftar menu kanan ---------- */
.mn-card { position:absolute; top:50%; right:max(32px,5vw); width:min(420px, 34vw); min-width:340px; max-height:calc(100vh - 48px); padding:30px 28px 22px; background:var(--paper); border:4px solid var(--ink); box-shadow:10px 10px 0 var(--ink); transform:translateY(-50%) rotate(1.6deg); animation:fdCard .8s .6s cubic-bezier(.2,1.2,.4,1) both;
  background-image: radial-gradient(rgba(120,80,40,.10) 1px, transparent 1.4px); background-size:7px 7px; }
@keyframes fdCard { from { transform:translateY(-44%) translateX(60px) rotate(7deg); opacity:0 } to { transform:translateY(-50%) rotate(1.6deg); opacity:1 } }
.mn-card .tape { position:absolute; top:-15px; width:90px; height:28px; background:rgba(230,162,31,.78); border:1px solid rgba(43,29,20,.25); }
.mn-card .tape.a { left:26px; transform:rotate(-6deg); } .mn-card .tape.b { right:26px; transform:rotate(5deg); }
.mn-card h3 { text-align:center; font-size:30px; letter-spacing:3px; color:var(--teal); }
.mn-card .sub { text-align:center; margin:2px 0 14px; padding-bottom:10px; border-bottom:3px double var(--ink); font-size:11px; letter-spacing:3.5px; font-weight:700; text-transform:uppercase; }
.mn-dish { display:grid; grid-template-columns:50px 1fr auto; align-items:center; gap:13px; padding:9px 0; border-bottom:1.5px dashed rgba(43,29,20,.35); animation:fdRise .45s both; }
.mn-dish:last-of-type { border-bottom:0; }
.mn-dish .ic { width:50px; height:50px; border:3px solid var(--ink); border-radius:50%; background:#fff8e4; display:grid; place-items:center; transition:transform .2s; }
.mn-dish .ic svg { width:34px; height:34px; }
.mn-dish:hover .ic { transform:rotate(-12deg) scale(1.08); }
.mn-dish .name { font-weight:700; font-size:16.5px; line-height:1.15; }
.mn-dish .desc { font-size:11.5px; font-weight:400; opacity:.72; margin-top:2px; line-height:1.3; }
.mn-dish .price { font-family:'Alfa Slab One','Georgia',serif; font-size:15px; color:var(--chili); white-space:nowrap; }
.mn-card .note { margin-top:10px; text-align:center; font-size:11.5px; font-weight:500; font-style:italic; opacity:.75; }
.mn-stamp { position:absolute; right:-30px; top:-34px; width:86px; height:86px; border:3px dashed var(--chili); border-radius:50%; color:var(--chili); display:grid; place-items:center; text-align:center; font:400 15px/1.05 'Alfa Slab One','Georgia',serif; transform:rotate(14deg); background:rgba(243,230,201,.92); box-shadow:inset 0 0 0 4px rgba(243,230,201,.92), inset 0 0 0 6px var(--chili); }

#fd-menu.leaving .mn-paper { animation:fdPaperOut .55s cubic-bezier(.6,0,.9,.4) forwards; }
#fd-menu.leaving .mn-card { animation:fdCardOut .5s cubic-bezier(.6,0,.9,.4) forwards; }
#fd-menu.leaving .shade { transition:opacity .5s; opacity:0; }
@keyframes fdPaperOut { to { transform:translateX(-110%); } }
@keyframes fdCardOut { to { transform:translateY(-50%) translateX(120%) rotate(8deg); } }

/* ---------- Cara bermain ---------- */
#fd-howto { position:fixed; inset:0; z-index:60; display:none; align-items:center; justify-content:center; background:rgba(43,29,20,.62); font-family:'Rubik','Segoe UI',system-ui,sans-serif; }
#fd-howto.show { display:flex; }
#fd-howto .sheet { width:min(580px, calc(100vw - 28px)); max-height:calc(100vh - 28px); overflow:auto; padding:28px 30px 26px; background:var(--paper); color:var(--ink); border:4px solid var(--ink); box-shadow:10px 10px 0 var(--ink); animation:fdSheet .4s cubic-bezier(.2,1.3,.4,1) both; }
@keyframes fdSheet { from { transform:translateY(30px) rotate(-2deg); opacity:0 } to { transform:none; opacity:1 } }
#fd-howto h3 { font-size:30px; color:var(--teal); letter-spacing:2px; padding-bottom:10px; border-bottom:3px double var(--ink); margin-bottom:6px; }
.mn-step { display:flex; gap:16px; align-items:flex-start; padding:13px 0; border-bottom:1.5px dashed rgba(43,29,20,.35); }
.mn-step .n { flex:none; width:40px; height:40px; border:3px solid var(--ink); border-radius:50%; display:grid; place-items:center; background:var(--turmeric); font:400 19px 'Alfa Slab One','Georgia',serif; }
.mn-step b { display:block; font-size:15px; margin-bottom:2px; }
.mn-step span { font-size:13px; line-height:1.55; opacity:.82; }
#fd-howto .mn-btn { margin-top:20px; width:100%; justify-content:center; background:var(--chili); color:#fff4de; }

@media (max-width: 900px) {
  .mn-paper { position:relative; width:100%; min-height:100%; box-shadow:none; padding:26px 22px 30px; overflow:visible; }
  .mn-paper::after { display:none; }
  .mn-band { margin:-26px -22px 20px; }
  #fd-menu { overflow-y:auto; overflow-x:hidden; background:var(--paper); }
  .mn-paper { box-sizing:border-box; max-width:100vw; }
  .mn-kicker { letter-spacing:1.5px; font-size:11px; min-width:0; }
  .mn-desc { max-width:none; }
  .mn-top > div { min-width:0; }
  #fd-menu .shade { display:none; }
  .mn-card { position:relative; top:auto; right:auto; width:calc(100% - 44px); min-width:0; margin:6px 22px 40px; transform:rotate(1deg); animation:none; max-height:none; }
  .mn-stamp { right:-8px; }
  .mn-keys { margin-top:24px; }
}
`;
document.head.appendChild(style);

// ---------- Ilustrasi SVG gambar tangan ----------
const S = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

const ICONS = {
    'Nasi Goreng': `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="31" rx="19" ry="8" fill="#fff8e4" ${S}/><path d="M9 29c2-12 8-17 15-17s13 5 15 17c-8 5-22 5-30 0z" fill="#e0a24a" ${S}/><circle cx="18" cy="22" r="1.6" fill="#9a4a22"/><circle cx="25" cy="18" r="1.6" fill="#9a4a22"/><circle cx="30" cy="24" r="1.6" fill="#9a4a22"/><circle cx="21" cy="27" r="1.6" fill="#9a4a22"/><path d="M28 12c4-3 9 0 8 4s-6 5-9 3-2-5 1-7z" fill="#fff" ${S}/><circle cx="32" cy="15" r="2.6" fill="${TURMERIC}" ${S}/></svg>`,
    'Mie Goreng': `<svg viewBox="0 0 48 48"><path d="M5 22h38c0 11-7 19-19 19S5 33 5 22z" fill="${TEAL}" ${S}/><path d="M9 22c2-6 6-8 9-6 3-4 8-4 10 0 4-3 9-1 11 6z" fill="#e3b05a" ${S}/><path d="M13 20c3 3 5-1 8 2M24 19c3 3 5-1 8 2" fill="none" stroke="#9a6a2a" stroke-width="1.8" stroke-linecap="round"/><path d="M30 6l-8 14M35 7l-8 13" ${S} fill="none"/><circle cx="17" cy="19" r="2.2" fill="${CHILI}"/></svg>`,
    'Sup Sayur': `<svg viewBox="0 0 48 48"><path d="M4 22h40c0 12-8 19-20 19S4 34 4 22z" fill="#f3e6c9" ${S}/><ellipse cx="24" cy="22" rx="20" ry="4.5" fill="#d98b3a" ${S}/><circle cx="16" cy="22" r="3" fill="#e8742a" ${S}/><circle cx="26" cy="23" r="3" fill="#e8742a" ${S}/><path d="M32 21c2-2 5-1 5 1s-3 3-5 1z" fill="#6f9a52" ${S}/><path d="M15 15c-2-3 2-4 0-7M24 14c-2-3 2-4 0-7M33 15c-2-3 2-4 0-7" fill="none" ${S}/></svg>`,
    'Sate Ayam': `<svg viewBox="0 0 48 48"><path d="M5 38L40 8" ${S} fill="none"/><path d="M5 30L36 5" ${S} fill="none"/><path d="M9 43L44 17" ${S} fill="none"/><g fill="#b8672b" ${S}><rect x="12" y="25" width="7" height="7" rx="2" transform="rotate(-38 15 28)"/><rect x="21" y="17" width="7" height="7" rx="2" transform="rotate(-38 24 20)"/><rect x="29" y="10" width="7" height="7" rx="2" transform="rotate(-38 32 13)"/><rect x="16" y="33" width="7" height="7" rx="2" transform="rotate(-38 19 36)"/><rect x="25" y="26" width="7" height="7" rx="2" transform="rotate(-38 28 29)"/></g><circle cx="38" cy="36" r="5" fill="#8a4a1f" ${S}/></svg>`,
    'Salad Buah': `<svg viewBox="0 0 48 48"><path d="M5 22h38c0 12-7 19-19 19S5 34 5 22z" fill="#cfe3dc" ${S}/><circle cx="14" cy="20" r="6" fill="${CHILI}" ${S}/><circle cx="25" cy="17" r="6.5" fill="${TURMERIC}" ${S}/><circle cx="35" cy="20" r="5.5" fill="#7fae5b" ${S}/><path d="M13 16c1-2 3-2 4-1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M24 12c2-3 5-3 6-1" fill="#6f9a52" ${S}/></svg>`,
    'Soto Ayam': `<svg viewBox="0 0 48 48"><path d="M4 22h40c0 12-8 19-20 19S4 34 4 22z" fill="#f3e6c9" ${S}/><ellipse cx="24" cy="22" rx="20" ry="4.5" fill="#e8bd3f" ${S}/><path d="M12 22c3-2 6-2 8 0M26 23c3-2 6-2 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="33" cy="21" r="3.2" fill="#fff" ${S}/><circle cx="33" cy="21" r="1.4" fill="#f2b52c"/><path d="M15 15c-2-3 2-4 0-7M24 14c-2-3 2-4 0-7M33 15c-2-3 2-4 0-7" fill="none" ${S}/></svg>`,
    'Gado-Gado': `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="32" rx="20" ry="8" fill="#fff8e4" ${S}/><circle cx="14" cy="27" r="5" fill="#7fae5b" ${S}/><circle cx="23" cy="24" r="5" fill="#ecd698" ${S}/><circle cx="33" cy="27" r="5" fill="${CHILI}" ${S}/><path d="M10 28c6-9 22-9 28 0-7 4-21 4-28 0z" fill="#9a6532" ${S}/><circle cx="19" cy="26" r="1.3" fill="#d9b073"/><circle cx="27" cy="25" r="1.3" fill="#d9b073"/></svg>`,
    'Pisang Epe': `<svg viewBox="0 0 48 48"><path d="M5 30c4-10 30-16 38-6-3 12-30 16-38 6z" fill="#f0cf63" ${S}/><path d="M12 28l4-7M20 27l4-8M28 25l4-8M35 23l3-6" stroke="#7a4a24" stroke-width="2.4" stroke-linecap="round"/><path d="M9 31c10 4 24 1 30-6" fill="none" stroke="#7b4318" stroke-width="4" stroke-linecap="round"/></svg>`,
    'Coto Makassar': `<svg viewBox="0 0 48 48"><path d="M4 22h40c0 12-8 19-20 19S4 34 4 22z" fill="#f2e6d0" ${S}/><ellipse cx="24" cy="22" rx="20" ry="4.5" fill="#8a5a33" ${S}/><rect x="12" y="19" width="6" height="5" rx="1.5" fill="#5e3520"/><rect x="21" y="20" width="6" height="5" rx="1.5" fill="#5e3520"/><circle cx="31" cy="21" r="1.4" fill="#6fae55"/><circle cx="16" cy="25" r="1.2" fill="#e3b05a"/><rect x="34" y="11" width="9" height="9" rx="2" fill="#e5efc8" transform="rotate(20 38 15)" ${S}/><path d="M15 15c-2-3 2-4 0-7M24 14c-2-3 2-4 0-7" fill="none" ${S}/></svg>`,
    'Rendang': `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="33" rx="20" ry="8" fill="#fff8e4" ${S}/><ellipse cx="14" cy="27" rx="8" ry="6" fill="#f6f0de" ${S}/><g fill="#5a2f1c" ${S}><rect x="22" y="19" width="9" height="8" rx="2.5" transform="rotate(-12 26 23)"/><rect x="31" y="23" width="8" height="7" rx="2.5" transform="rotate(10 35 26)"/><rect x="25" y="27" width="8" height="6" rx="2.5"/></g><path d="M8 38c8 3 24 3 32 0" fill="none" stroke="#6f9a52" stroke-width="3" stroke-linecap="round"/></svg>`
};
const FALLBACK_ICON = ICONS['Nasi Goreng'];
export const DISH_ICONS = ICONS;

const TUMPENG = `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="56" rx="26" ry="6" fill="#6f9a52" ${S}/><path d="M32 6L12 52c6 5 34 5 40 0z" fill="#f2d779" ${S}/><path d="M32 6L22 29l10-5 10 5z" fill="${CHILI}" ${S}/><path d="M20 38c8 4 16 4 24 0" fill="none" ${S}/><path d="M32 6l-1-4M32 6l5-3M32 6l-5-3" ${S} fill="none"/><circle cx="24" cy="46" r="2.2" fill="${CHILI}"/><circle cx="40" cy="46" r="2.2" fill="${TEAL}"/></svg>`;

const PLAY_ICON = `<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const BOOK_ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 4c3-1 6-1 8 1v12c-2-2-5-2-8-1zM18 4c-3-1-6-1-8 1v12c2-2 5-2 8-1z"/></svg>`;

const levelStyle = document.createElement('style');
levelStyle.textContent = `
.mn-levels-title { margin:16px 0 8px; font:400 13px 'Alfa Slab One','Georgia',serif; letter-spacing:2px; color:var(--chili); }
.mn-levels { display:flex; gap:10px; flex-wrap:wrap; }
.mn-lv { flex:1 1 140px; min-width:130px; text-align:left; cursor:pointer; padding:10px 12px; border:3px solid var(--ink); border-radius:12px; background:var(--paper); color:var(--ink); font-family:'Rubik','Segoe UI',system-ui,sans-serif; box-shadow:3px 3px 0 var(--ink); transition:transform .12s, box-shadow .12s, background .12s; }
.mn-lv small { display:block; font-size:10px; font-weight:700; letter-spacing:2px; opacity:.7; }
.mn-lv b { display:block; font-size:15px; margin:2px 0; }
.mn-lv span { font-size:11px; opacity:.8; }
.mn-lv:hover:not(.locked) { transform:translate(-1px,-1px); box-shadow:4px 4px 0 var(--ink); }
.mn-lv.sel { background:var(--turmeric); transform:translate(2px,2px); box-shadow:1px 1px 0 var(--ink); }
.mn-lv.locked { opacity:.5; cursor:not-allowed; background:var(--paper-dark); }
`;
levelStyle.textContent += `.mn-sec { margin:14px 0 2px; padding-top:10px; border-top:3px double var(--ink); text-align:center; font-size:11px; letter-spacing:3.5px; font-weight:700; color:var(--chili); } .mn-dish .ic.em { font-size:26px; line-height:1; } .mn-card { overflow-y:auto; } .mn-btn small { font-weight:700; opacity:.8; }`;
document.head.appendChild(levelStyle);

const fmtTime = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export function createMainMenu({ recipes, levels = [], getUnlocked = () => levels.length, getStars = () => 0, getWallet = () => 0, isEndlessUnlocked = () => false, getHighScore, onStart, onShop, playTone, drinks = [] }) {
    const root = document.createElement('div');
    root.id = 'fd-menu';

    const dishes = recipes.map((r, i) => `
      <div class="mn-dish" style="animation-delay:${0.95 + i * 0.1}s">
        <div class="ic">${ICONS[r.name] || FALLBACK_ICON}</div>
        <div><div class="name">${r.name}</div><div class="desc">${r.prep}</div></div>
        <div class="price">${formatRupiah(r.price).replace('Rp', 'Rp ')}</div>
      </div>`).join('');

    const drinkRows = drinks.length ? `
      <div class="mn-sec">MINUMAN · PAKET KOMBO</div>` + drinks.map((d, i) => `
      <div class="mn-dish" style="animation-delay:${0.95 + (recipes.length + i) * 0.1}s">
        <div class="ic em">${d.icon}</div>
        <div><div class="name">${d.name}</div><div class="desc">${d.region}</div></div>
        <div class="price">${formatRupiah(d.price).replace('Rp', 'Rp ')}</div>
      </div>`).join('') : '';

    const [line1, line2] = GAME_TITLE_LINES;

    root.innerHTML = `
      <div class="shade"></div>
      <section class="mn-paper">
        <div class="mn-band"></div>
        <div class="mn-top">
          ${TUMPENG}
          <div class="mn-kicker">${GAME_KICKER}<small>Dari dapur kami untuk Anda</small></div>
        </div>
        <h1 class="mn-title mn-slab">
          <span class="l1">${line1}</span>
          <span class="l2">${line2}</span>
        </h1>
        <div class="mn-tagline">${GAME_TAGLINE}</div>
        <p class="mn-desc">Ambil bahan dari kulkas, <b>potong dengan tepat</b>, <b>jawab kuis dapur</b>, masak hidangan khas Nusantara di kompor, lalu antar pesanan dan <b>terima pembayaran</b> sebelum waktu habis.</p>
        <div class="mn-levels-title">PILIH LEVEL</div>
        <div class="mn-levels">
          ${levels.map((lv, i) => `<button class="mn-lv" data-lv="${i + 1}"><small>LEVEL ${i + 1}</small><b>${lv.name}</b><span>${lv.orders} pesanan · ${fmtTime(lv.time)}</span></button>`).join('')}
        </div>
        <div class="mn-actions">
          <button class="mn-btn play" data-act="start">${PLAY_ICON}Mulai Memasak</button>
          <button class="mn-btn" data-act="howto">${BOOK_ICON}Cara Bermain</button>
          <button class="mn-btn" data-act="shop">🪙 Toko Upgrade <small data-wallet></small></button>
          <button class="mn-btn" data-act="endless">♾️ Tanpa Batas</button>
        </div>
        <div class="mn-stats">
          <div class="mn-stat"><small>REKOR</small><b data-high>0</b></div>
          <div class="mn-stat"><small>HIDANGAN</small><b>${recipes.length}</b></div>
          <div class="mn-stat"><small>WAKTU</small><b data-leveltime>02:30</b></div>
        </div>
        <div class="mn-keys">
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Bergerak</span>
          <span><kbd>E</kbd> Interaksi</span>
          <span><kbd>V</kbd> Ganti POV</span>
          <span><kbd>ESC</kbd> Jeda</span>
        </div>
      </section>
      <aside class="mn-card">
        <div class="tape a"></div><div class="tape b"></div>
        <h3 class="mn-slab">DAFTAR MENU</h3>
        <div class="sub">Masakan Nusantara</div>
        ${dishes}${drinkRows}
        <div class="note">Pesanan masuk acak — dua pesanan bisa berjalan bersamaan! Mulai level 2, ada paket kombo dengan minuman.</div>
        <div class="mn-stamp">PANAS<br>TIAP<br>HARI</div>
      </aside>`;
    document.body.appendChild(root);

    const howto = document.createElement('div');
    howto.id = 'fd-howto';
    howto.innerHTML = `
      <div class="sheet">
        <h3 class="mn-slab">CARA BERMAIN</h3>
        <div class="mn-step"><div class="n">1</div><div><b>Ambil bahan dari kulkas</b><span>Ikuti penunjuk ke kulkas, lalu tekan E untuk membuka pintu dan mengambil bahan sesuai resep.</span></div></div>
        <div class="mn-step"><div class="n">2</div><div><b>Potong di meja persiapan</b><span>Tekan E (atau ketuk tombol) tepat saat penanda berada di zona hijau. Potongan sempurna memberi bonus skor, lalu jawab kuis dapur. Waktu berhenti selama kuis.</span></div></div>
        <div class="mn-step"><div class="n">3</div><div><b>Masak di kompor, lalu jalan terus</b><span>Tiap hidangan punya mini-game masak: 🥄 aduk (ketuk berulang), 🥣 ulek (tahan lalu lepas), atau 🍢 bolak-balik sate (ketuk sesuai ritme). Setelah itu masakan matang sendiri. Sambil menunggu, ambil bahan pesanan berikutnya. Angkat masakan yang sudah matang sebelum gosong!</span></div></div>
        <div class="mn-step"><div class="n">4</div><div><b>Antar dan terima pembayaran</b><span>Chef mengantar otomatis. Pelanggan membayar lewat QRIS, kartu, atau tunai. Makin cepat pesanan jadi, makin besar tip dan bintangnya.</span></div></div>
        <div class="mn-step"><div class="n">5</div><div><b>Belanja upgrade</b><span>Koin dari tiap permainan bisa dipakai di Toko Upgrade: pisau tajam, kompor turbo, pelanggan lebih sabar, dan tambahan waktu.</span></div></div>
        <div class="mn-step"><div class="n">6</div><div><b>Pesanan spesial &amp; kejadian acak</b><span>Mulai level 2, ada pesanan 🧋 kombo (hidangan + minuman, bayaran lebih besar) dan permintaan khusus seperti ✨ potongan rapi atau ⚡ buru-buru — terpenuhi = bonus skor. Waspadai juga kejadian acak: 🎉 jam bahagia, 🚌 rombongan tur, 🥵 kompor ngadat, atau 🧑‍🍳 bantuan dadakan.</span></div></div>
        <button class="mn-btn" data-act="close">Siap, Chef!</button>
      </div>`;
    document.body.appendChild(howto);

    let selectedLevel = 1;
    function renderLevels() {
        const unlocked = getUnlocked();
        if (selectedLevel > unlocked) selectedLevel = unlocked;
        root.querySelectorAll('.mn-lv').forEach((btn) => {
            const n = Number(btn.dataset.lv);
            btn.classList.toggle('sel', n === selectedLevel);
            const locked = n > unlocked;
            btn.classList.toggle('locked', locked);
            const info = btn.querySelector('span');
            const lv = levels[n - 1];
            const st = getStars(n);
            info.textContent = locked
                ? '🔒 Selesaikan level sebelumnya'
                : `${lv.orders} pesanan · ${fmtTime(lv.time)} · ${'★'.repeat(st)}${'☆'.repeat(3 - st)}`;
        });
        const wallet = root.querySelector('[data-wallet]');
        if (wallet) wallet.textContent = `(${getWallet().toLocaleString('id-ID')})`;
        const endlessBtn = root.querySelector('[data-act="endless"]');
        if (endlessBtn) {
            const ok = isEndlessUnlocked();
            endlessBtn.style.opacity = ok ? '' : '.5';
            endlessBtn.title = ok ? 'Level terus bertambah sampai waktu habis' : `Buka dengan menamatkan Level ${levels.length - 1}`;
        }
        const lv = levels[selectedLevel - 1];
        const t = root.querySelector('[data-leveltime]');
        if (lv && t) t.textContent = fmtTime(lv.time);
    }
    renderLevels();

    root.addEventListener('click', (e) => {
        const lvBtn = e.target.closest('[data-lv]');
        if (lvBtn) {
            const n = Number(lvBtn.dataset.lv);
            if (n > getUnlocked()) { playTone?.(220, 0.08, 'triangle'); return; }
            selectedLevel = n;
            playTone?.(760, 0.06);
            renderLevels();
            return;
        }
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'start') start();
        if (act === 'shop') {
            playTone?.(560, 0.07);
            onShop?.();
        }
        if (act === 'endless') {
            if (!isEndlessUnlocked()) { playTone?.(220, 0.08, 'triangle'); return; }
            start({ endless: true });
        }
        if (act === 'howto') {
            playTone?.(560, 0.07);
            howto.classList.add('show');
        }
    });
    root.addEventListener('mouseover', (e) => {
        const el = e.target.closest('.mn-dish, .mn-btn');
        if (el && !el.contains(e.relatedTarget)) playTone?.(1200, 0.025, 'triangle');
    });
    howto.addEventListener('click', (e) => {
        if (e.target === howto || e.target.closest('[data-act="close"]')) {
            playTone?.(700, 0.07);
            howto.classList.remove('show');
        }
    });

    let leaving = false;
    function start(opts = {}) {
        if (leaving) return;
        const endless = opts.endless === true;
        leaving = true;
        playTone?.(660, 0.08);
        setTimeout(() => playTone?.(990, 0.12), 90);
        root.classList.add('leaving');
        setTimeout(() => {
            hide();
            onStart?.(endless ? 1 : selectedLevel, { endless });
        }, 550);
    }

    function show() {
        leaving = false;
        renderLevels();
        root.querySelector('[data-high]').textContent = getHighScore().toLocaleString('id-ID');
        root.classList.remove('hidden', 'leaving');
        document.body.classList.add('fd-in-menu');
    }

    function hide() {
        root.classList.add('hidden');
        howto.classList.remove('show');
        document.body.classList.remove('fd-in-menu');
    }

    function isVisible() {
        return !root.classList.contains('hidden');
    }

    return { show, hide, isVisible, refresh: renderLevels };
}
