import * as THREE from 'three';

// =====================================================
// TEKSTUR PROSEDURAL BERKUALITAS TINGGI
// Semua digambar lewat canvas (tanpa file gambar), lengkap
// dengan bump map supaya permukaan terasa punya tekstur:
//   - tegel semen bermotif (gaya tegel rumah lama Indonesia)
//   - plester dinding bernoda halus
//   - papan kayu berserat dengan mata kayu
// =====================================================

let seed = 20240611;
function rand() {
    // mulberry32 — hasil tekstur selalu sama setiap kali game dibuka
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const range = (a, b) => a + rand() * (b - a);

function canvas(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
}

function toTexture(c, { srgb = true, repeat = [1, 1], renderer } = {}) {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
}

// Bintik halus bertonase acak
function speckle(ctx, size, count, alphaMax, light = '255,255,255', dark = '60,40,25') {
    for (let i = 0; i < count; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = rand() * 1.4 + 0.3;
        ctx.fillStyle = rand() < 0.5
            ? `rgba(${light},${rand() * alphaMax})`
            : `rgba(${dark},${rand() * alphaMax})`;
        ctx.fillRect(x, y, r, r);
    }
}

// Awan bercak lembut agar warna tidak rata
function blotches(ctx, size, count, rgb, alphaMax, rMin, rMax) {
    for (let i = 0; i < count; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = range(rMin, rMax);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const a = rand() * alphaMax;
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        // gambar juga di sisi seberang agar menyambung saat diulang
        for (const ox of [-size, 0, size]) {
            for (const oy of [-size, 0, size]) {
                ctx.save();
                ctx.translate(ox, oy);
                ctx.fillRect(x - r, y - r, r * 2, r * 2);
                ctx.restore();
            }
        }
    }
}

// ---------------------------------------------------
// LANTAI: tegel semen bermotif, bergantian dengan tegel polos
// ---------------------------------------------------
const cache = {};
const once = (key, fn) => (renderer) => (cache[key] ||= fn(renderer));

export const createFloorTextures = once('floor', function build(renderer) {
    const size = 1024;
    const cells = 4;
    const cell = size / cells;
    const color = canvas(size);
    const bump = canvas(size);
    const c = color.getContext('2d');
    const b = bump.getContext('2d');

    c.fillStyle = '#d9cbb0';
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#b0b0b0';
    b.fillRect(0, 0, size, size);

    const plain = ['#e4d6bb', '#dfd0b4', '#e8dbc2', '#dccdb0'];

    for (let gy = 0; gy < cells; gy++) {
        for (let gx = 0; gx < cells; gx++) {
            const x = gx * cell;
            const y = gy * cell;
            const patterned = gx % 2 === 0 && gy % 2 === 0;

            // Dasar tegel dengan variasi warna per tegel
            c.fillStyle = patterned ? '#ead9b8' : plain[Math.floor(rand() * plain.length)];
            c.fillRect(x + 4, y + 4, cell - 8, cell - 8);

            if (patterned) {
                const cx = x + cell / 2;
                const cy = y + cell / 2;
                // Bingkai garis ganda
                c.strokeStyle = '#d3a592';
                c.lineWidth = 4;
                c.strokeRect(x + 22, y + 22, cell - 44, cell - 44);
                c.strokeStyle = '#9db3aa';
                c.lineWidth = 2;
                c.strokeRect(x + 32, y + 32, cell - 64, cell - 64);

                // Kembang empat kelopak di tengah
                for (let k = 0; k < 4; k++) {
                    const a = (k * Math.PI) / 2 + Math.PI / 4;
                    c.save();
                    c.translate(cx, cy);
                    c.rotate(a);
                    c.fillStyle = k % 2 ? '#d4a591' : '#9cb2a9';
                    c.beginPath();
                    c.moveTo(0, 0);
                    c.bezierCurveTo(18, -8, 30, -26, 0, -46);
                    c.bezierCurveTo(-30, -26, -18, -8, 0, 0);
                    c.fill();
                    c.restore();
                }
                c.fillStyle = '#e2c98d';
                c.beginPath();
                c.arc(cx, cy, 7, 0, Math.PI * 2);
                c.fill();
                // Sudut-sudut
                for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
                    c.fillStyle = '#d3a592';
                    c.beginPath();
                    c.arc(x + 22 + sx * (cell - 44), y + 22 + sy * (cell - 44), 5, 0, Math.PI * 2);
                    c.fill();
                }
            }

            // Bump: tegel sedikit menonjol, nat cekung
            b.fillStyle = '#d0d0d0';
            b.fillRect(x + 4, y + 4, cell - 8, cell - 8);
            if (patterned) {
                b.strokeStyle = '#e2e2e2';
                b.lineWidth = 5;
                b.strokeRect(x + 22, y + 22, cell - 44, cell - 44);
            }
        }
    }

    // Nat tegel (gelap, tidak rata)
    c.strokeStyle = 'rgba(96,80,60,0.75)';
    c.lineWidth = 6;
    b.strokeStyle = '#303030';
    b.lineWidth = 8;
    for (let i = 0; i <= cells; i++) {
        const p = i * cell;
        for (const g of [c, b]) {
            g.beginPath(); g.moveTo(p, 0); g.lineTo(p, size); g.stroke();
            g.beginPath(); g.moveTo(0, p); g.lineTo(size, p); g.stroke();
        }
    }

    // Kotoran, goresan, noda pemakaian
    blotches(c, size, 40, '120,95,65', 0.07, 60, 180);
    blotches(c, size, 22, '255,248,230', 0.08, 60, 160);
    speckle(c, size, 9000, 0.22);
    // Goresan halus
    for (let i = 0; i < 50; i++) {
        c.strokeStyle = `rgba(90,70,50,${range(0.04, 0.12)})`;
        c.lineWidth = 1;
        const x = rand() * size;
        const y = rand() * size;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + range(-60, 60), y + range(-60, 60));
        c.stroke();
    }
    speckle(b, size, 14000, 0.35, '255,255,255', '0,0,0');

    return {
        map: toTexture(color, { renderer }),
        bumpMap: toTexture(bump, { srgb: false, renderer })
    };
});

// ---------------------------------------------------
// DINDING: plester kapur dengan noda dan retak rambut
// ---------------------------------------------------
export const createWallTextures = once('wall', function build(renderer) {
    const size = 1024;
    const color = canvas(size);
    const bump = canvas(size);
    const c = color.getContext('2d');
    const b = bump.getContext('2d');

    c.fillStyle = '#f1e2c8';
    c.fillRect(0, 0, size, size);
    b.fillStyle = '#909090';
    b.fillRect(0, 0, size, size);

    blotches(c, size, 70, '200,165,120', 0.09, 80, 260);
    blotches(c, size, 50, '255,250,238', 0.12, 80, 240);
    blotches(c, size, 22, '150,120,85', 0.045, 120, 300);
    blotches(b, size, 90, '255,255,255', 0.35, 20, 120);
    blotches(b, size, 90, '0,0,0', 0.35, 20, 120);
    speckle(c, size, 16000, 0.18);
    speckle(b, size, 30000, 0.5, '255,255,255', '0,0,0');

    // Bekas sapuan kuas/roller vertikal yang sangat halus
    for (let i = 0; i < 160; i++) {
        const x = rand() * size;
        c.strokeStyle = `rgba(${rand() < 0.5 ? '255,250,238' : '160,130,95'},${range(0.015, 0.045)})`;
        c.lineWidth = range(4, 18);
        c.beginPath();
        c.moveTo(x, rand() * size);
        c.lineTo(x + range(-6, 6), rand() * size);
        c.stroke();
    }

    return {
        map: toTexture(color, { renderer }),
        bumpMap: toTexture(bump, { srgb: false, renderer })
    };
});

// ---------------------------------------------------
// KAYU: papan memanjang dengan serat, retak, dan mata kayu
// Dibuat netral-terang agar warna material menentukan jenis kayu.
// ---------------------------------------------------
export const createWoodTextures = once('wood', function build(renderer) {
    const size = 1024;
    const planks = 6;
    const ph = size / planks;
    const color = canvas(size);
    const bump = canvas(size);
    const c = color.getContext('2d');
    const b = bump.getContext('2d');

    b.fillStyle = '#a0a0a0';
    b.fillRect(0, 0, size, size);

    for (let p = 0; p < planks; p++) {
        const y = p * ph;
        const tone = range(0.9, 1.0);
        c.fillStyle = `rgb(${Math.round(236 * tone)},${Math.round(218 * tone)},${Math.round(196 * tone)})`;
        c.fillRect(0, y, size, ph);

        // Serat: ratusan garis bergelombang searah panjang papan
        const phase = rand() * 10;
        for (let i = 0; i < 90; i++) {
            const yy = y + rand() * ph;
            const amp = range(1, 6);
            const wave = range(0.004, 0.012);
            const dark = rand() < 0.65;
            c.strokeStyle = dark
                ? `rgba(110,74,46,${range(0.05, 0.22)})`
                : `rgba(255,244,225,${range(0.06, 0.22)})`;
            c.lineWidth = range(0.6, 2.2);
            c.beginPath();
            for (let x = 0; x <= size; x += 16) {
                const wy = yy + Math.sin(x * wave + phase + i) * amp;
                if (x === 0) c.moveTo(x, wy); else c.lineTo(x, wy);
            }
            c.stroke();
            if (dark && i % 3 === 0) {
                b.strokeStyle = `rgba(0,0,0,${range(0.12, 0.3)})`;
                b.lineWidth = range(0.6, 1.6);
                b.beginPath();
                for (let x = 0; x <= size; x += 16) {
                    const wy = yy + Math.sin(x * wave + phase + i) * amp;
                    if (x === 0) b.moveTo(x, wy); else b.lineTo(x, wy);
                }
                b.stroke();
            }
        }

        // Mata kayu (ellips berlapis)
        if (rand() < 0.7) {
            const kx = rand() * size;
            const ky = y + ph * range(0.3, 0.7);
            for (let r = 18; r > 2; r -= 4) {
                c.strokeStyle = `rgba(95,60,35,${0.1 + (18 - r) * 0.012})`;
                c.lineWidth = 1.6;
                c.beginPath();
                c.ellipse(kx, ky, r * 2.4, r * 0.8, 0, 0, Math.PI * 2);
                c.stroke();
            }
            c.fillStyle = 'rgba(70,42,24,0.35)';
            c.beginPath();
            c.ellipse(kx, ky, 6, 2.4, 0, 0, Math.PI * 2);
            c.fill();
            b.fillStyle = 'rgba(0,0,0,0.35)';
            b.beginPath();
            b.ellipse(kx, ky, 8, 3, 0, 0, Math.PI * 2);
            b.fill();
        }

        // Sambungan antar papan
        c.fillStyle = 'rgba(55,34,20,0.55)';
        c.fillRect(0, y, size, 2.5);
        b.fillStyle = '#202020';
        b.fillRect(0, y, size, 4);
        // Retak ujung papan
        const cut = rand() * size;
        c.fillStyle = 'rgba(55,34,20,0.4)';
        c.fillRect(cut, y, 2, ph);
        b.fillStyle = '#303030';
        b.fillRect(cut, y, 3, ph);
    }

    blotches(c, size, 30, '120,80,50', 0.06, 40, 140);
    speckle(c, size, 6000, 0.14, '255,240,220', '70,45,28');

    return {
        map: toTexture(color, { renderer }),
        bumpMap: toTexture(bump, { srgb: false, renderer })
    };
});

// Pasang tekstur beserta bump ke sebuah material.
export function applyTextures(material, textures, { bumpScale = 1, roughness } = {}) {
    material.map = textures.map;
    material.bumpMap = textures.bumpMap;
    material.bumpScale = bumpScale;
    if (roughness !== undefined) material.roughness = roughness;
    material.needsUpdate = true;
}
