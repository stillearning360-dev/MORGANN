import * as THREE from 'three';
import { requestInfo } from './orderMods.js';

// =====================================================
// ANIMASI PEMESANAN 3D
// Gelembung pesanan muncul (membal) di atas pelanggan yang memesan,
// berisi ikon + nama + harga hidangan dan bar kesabaran.
// =====================================================
const W = 512;
// Tinggi kanvas = gelembung asli (300) + baris label di atasnya (TAG_H) untuk
// label kombo / permintaan khusus. Isi gelembung digeser ke bawah sebesar TAG_H.
const TAG_H = 50;
const H = 300 + TAG_H;

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

export function createOrderBubble(scene) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        depthWrite: false
    });
    const sprite = new THREE.Sprite(material);
    sprite.name = 'Order Bubble';
    sprite.renderOrder = 999;
    // Jangan ikut raycast: raycaster kamera di main.js tidak punya kamera untuk sprite
    // (akan melempar error dan menghentikan render), dan gelembung tak boleh menghalangi kamera.
    sprite.raycast = () => {};
    sprite.center.set(0.5, 0); // titik tumpu di ujung ekor gelembung
    sprite.visible = false;
    // Sprite tidak boleh ikut raycast kamera (Raycaster.camera tidak diset -> error tiap frame).
    sprite.raycast = () => {};
    scene.add(sprite);

    const BASE_W = 2.5;
    const BASE_H = (BASE_W * H) / W;
    const tmp = new THREE.Vector3();

    let target = null;
    let recipe = null;
    let state = 'hidden'; // hidden | in | idle | out
    let t = 0;
    let lastKey = '';

    // Label kecil (pil) di atas gelembung: kombo & permintaan khusus.
    function drawTags(angry) {
        const tags = [];
        if (recipe?.drink) tags.push({ text: `${recipe.drink.icon} KOMBO ${recipe.drink.name.toUpperCase()}`, color: '#3f7f9a' });
        const req = requestInfo(recipe);
        if (req) tags.push({ text: `${req.icon} ${req.short}`, color: req.color });
        if (angry || !tags.length) return;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        // Perkecil huruf bila dua label tidak muat selebar gelembung.
        let size = 20;
        const widthOf = () => tags.reduce((sum, t) => sum + ctx.measureText(t.text).width + 28 + 8, -8);
        const setFont = () => { ctx.font = `800 ${size}px Rubik, "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji", Arial, sans-serif`; };
        setFont();
        while (size > 13 && widthOf() > W - 24) { size--; setFont(); }
        let x = 12;
        for (const tag of tags) {
            const w = ctx.measureText(tag.text).width + 28;
            ctx.fillStyle = tag.color;
            ctx.strokeStyle = '#2b1d14';
            ctx.lineWidth = 4;
            roundRect(ctx, x, 6, w, 34, 17);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff8e9';
            ctx.fillText(tag.text, x + 14, 24);
            x += w + 8;
        }
    }

    function draw(ratio, angry) {
        ctx.clearRect(0, 0, W, H);
        drawTags(angry);
        ctx.save();
        ctx.translate(0, TAG_H);

        // badan gelembung + ekor
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#2b1d14';
        ctx.fillStyle = angry ? '#fde4dd' : '#fffaf0';
        roundRect(ctx, 12, 12, W - 24, 232, 34);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(226, 240);
        ctx.lineTo(256, 292);
        ctx.lineTo(288, 240);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // tutup garis di pangkal ekor
        ctx.fillRect(232, 238, 50, 10);

        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.fillStyle = angry ? '#b3261e' : '#c8402a';
        ctx.font = '800 26px Rubik, Arial, sans-serif';
        ctx.fillText(angry ? 'PELANGGAN MARAH!' : 'PESANAN BARU!', 44, 62);

        ctx.font = '88px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText(angry ? '😡' : (recipe?.icon || '🍽️'), 40, 168);

        ctx.fillStyle = '#2b1d14';
        ctx.font = '800 44px Rubik, Arial, sans-serif';
        ctx.fillText(recipe?.name || '', 160, 126);
        ctx.fillStyle = '#6b8f5e';
        ctx.font = '700 30px Rubik, Arial, sans-serif';
        const price = recipe?.price ? `Rp ${recipe.price.toLocaleString('id-ID')}` : '';
        ctx.fillText(price, 160, 166);

        // bar kesabaran
        const bx = 44;
        const by = 190;
        const bw = W - 88;
        ctx.fillStyle = '#e6d9c6';
        roundRect(ctx, bx, by, bw, 22, 11);
        ctx.fill();
        const r = Math.max(0, Math.min(1, ratio));
        if (r > 0) {
            ctx.fillStyle = r > 0.5 ? '#7fa06a' : r > 0.2 ? '#e6a21f' : '#c8402a';
            roundRect(ctx, bx, by, Math.max(22, bw * r), 22, 11);
            ctx.fill();
        }
        ctx.restore();
        texture.needsUpdate = true;
    }

    function show(object, rec, ratio = 1) {
        target = object;
        recipe = rec;
        state = 'in';
        t = 0;
        lastKey = '';
        draw(ratio, false);
        sprite.scale.set(0.001, 0.001, 1);
        sprite.visible = true;
    }

    function hide() {
        if (state === 'hidden' || state === 'out') return;
        state = 'out';
        t = 0;
    }

    function clear() {
        state = 'hidden';
        sprite.visible = false;
        target = null;
    }

    function update(delta, ratio = 1, angry = false) {
        if (state === 'hidden') return;
        t += delta;

        if (target) {
            target.getWorldPosition(tmp);
            sprite.position.set(
                tmp.x,
                tmp.y + 2.12 + Math.sin(performance.now() / 450) * 0.05,
                tmp.z
            );
        }

        let s = 1;
        if (state === 'in') {
            const p = Math.min(1, t / 0.55);
            const c1 = 1.70158;
            const c3 = c1 + 1;
            s = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); // easeOutBack
            if (p >= 1) state = 'idle';
        } else if (state === 'out') {
            const p = Math.min(1, t / 0.3);
            s = 1 - p * p;
            if (p >= 1) {
                clear();
                return;
            }
        }
        sprite.scale.set(BASE_W * Math.max(0.001, s), BASE_H * Math.max(0.001, s), 1);

        if (state !== 'out') {
            const key = `${Math.round(ratio * 50)}${angry ? 'a' : ''}`;
            if (key !== lastKey) {
                lastKey = key;
                draw(ratio, angry);
            }
        }
    }

    return { show, hide, clear, update };
}
