import * as THREE from 'three';
import { GAME_TITLE } from '../game/config.js';

// =====================================================
// PINTU CAFE BERANIMASI
// 1. Pintu utama pelanggan (dinding belakang cafe):
//    pintu kaca ganda, kanopi bergaris, lampu dinding,
//    lonceng yang berayun, papan BUKA, keset, pot tanaman.
// 2. Pintu ayun dapur (penghubung dapur ↔ cafe):
//    dua daun pintu dengan jendela bulat yang berayun
//    menjauhi chef, dari arah mana pun chef datang.
// Semua pintu terbuka otomatis saat karakter mendekat
// dan bergerak dengan pegas (sedikit memantul) agar hidup.
// =====================================================

function makeCanvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

// Pegas sederhana: membuat gerakan pintu sedikit memantul saat berhenti.
function springStep(state, target, delta, stiffness = 38, damping = 8.5) {
    const steps = Math.max(1, Math.ceil(delta / 0.008));
    const dt = delta / steps;
    for (let i = 0; i < steps; i++) {
        const acc = stiffness * (target - state.value) - damping * state.velocity;
        state.velocity += acc * dt;
        state.value += state.velocity * dt;
    }
}

export function createCafeDoors(scene, options = {}) {
    const { onEntranceOpen, onSwingOpen } = options;

    const mat = {
        darkWood: new THREE.MeshStandardMaterial({ color: '#5a3d29', roughness: 0.7 }),
        wood: new THREE.MeshStandardMaterial({ color: '#8d6143', roughness: 0.72 }),
        brass: new THREE.MeshStandardMaterial({ color: '#d4a64f', metalness: 0.75, roughness: 0.28 }),
        glass: new THREE.MeshStandardMaterial({
            color: '#cdeef2', transparent: true, opacity: 0.38,
            roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide
        }),
        cream: new THREE.MeshStandardMaterial({ color: '#f4e7d1', roughness: 0.8 }),
        sage: new THREE.MeshStandardMaterial({ color: '#7f9a74', roughness: 0.75 }),
        sageDark: new THREE.MeshStandardMaterial({ color: '#5f7a56', roughness: 0.8 }),
        terracotta: new THREE.MeshStandardMaterial({ color: '#b86a4b', roughness: 0.85 }),
        stone: new THREE.MeshStandardMaterial({ color: '#d9ccb6', roughness: 0.95 }),
        grass: new THREE.MeshStandardMaterial({ color: '#9cb88a', roughness: 1 }),
        lanternGlow: new THREE.MeshStandardMaterial({
            color: '#fff1c4', emissive: '#ffc36b', emissiveIntensity: 1.6, roughness: 0.4
        }),
        black: new THREE.MeshStandardMaterial({ color: '#2f2a25', roughness: 0.6 })
    };

    function mesh(parent, geometry, material, x, y, z, name = '') {
        const m = new THREE.Mesh(geometry, material);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        if (name) m.name = name;
        parent.add(m);
        return m;
    }

    const box = (parent, x, y, z, w, h, d, material, name) =>
        mesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, name);

    // =================================================
    // 1. PINTU UTAMA CAFE (PINTU PELANGGAN)
    // =================================================
    const ENTRANCE = { x: -16.5, z: -5.32 };
    const LEAF_W = 1.24;
    const LEAF_H = 3.24;
    const entrance = new THREE.Group();
    entrance.name = 'Cafe Entrance';
    scene.add(entrance);

    function createGlassLeaf(side) {
        // side = 1 untuk daun kiri (memanjang ke +x), -1 untuk daun kanan.
        const pivot = new THREE.Group();
        pivot.position.set(ENTRANCE.x - side * (LEAF_W + 0.03), 0.03, ENTRANCE.z);
        entrance.add(pivot);

        const leaf = new THREE.Group();
        pivot.add(leaf);
        const cx = side * LEAF_W / 2;

        // Rangka kayu
        box(leaf, side * 0.065, LEAF_H / 2, 0, 0.13, LEAF_H, 0.09, mat.darkWood);
        box(leaf, side * (LEAF_W - 0.065), LEAF_H / 2, 0, 0.13, LEAF_H, 0.09, mat.darkWood);
        box(leaf, cx, LEAF_H - 0.08, 0, LEAF_W, 0.16, 0.09, mat.darkWood);
        box(leaf, cx, 0.27, 0, LEAF_W, 0.54, 0.09, mat.darkWood);
        box(leaf, cx, 1.12, 0, LEAF_W, 0.09, 0.09, mat.darkWood);

        // Panel kayu bawah dengan aksen sage
        box(leaf, cx, 0.27, 0.05, LEAF_W - 0.36, 0.3, 0.015, mat.sage);
        box(leaf, cx, 0.27, -0.05, LEAF_W - 0.36, 0.3, 0.015, mat.sage);

        // Kaca
        const glassH = LEAF_H - 0.16 - 0.54;
        box(leaf, cx, 0.54 + glassH / 2, 0, LEAF_W - 0.26, glassH, 0.02, mat.glass);

        // Kisi-kisi kaca (motif jendela klasik)
        box(leaf, cx, 2.25, 0, LEAF_W - 0.26, 0.045, 0.05, mat.darkWood);
        box(leaf, cx, 0.54 + glassH * 0.75, 0, 0.045, glassH * 0.5, 0.05, mat.darkWood);

        // Ornamen belah ketupat emas di tengah kaca bawah
        const diamond = mesh(leaf, new THREE.TorusGeometry(0.16, 0.018, 6, 4), mat.brass, cx, 1.68, 0);
        diamond.rotation.z = Math.PI / 4;

        // Gagang tarik kuningan (kedua sisi)
        const handleX = side * (LEAF_W - 0.2);
        for (const face of [-1, 1]) {
            const bar = mesh(leaf, new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12), mat.brass, handleX, 1.65, face * 0.13);
            bar.name = 'Entrance Handle';
            box(leaf, handleX, 1.3, face * 0.085, 0.04, 0.04, 0.09, mat.brass);
            box(leaf, handleX, 2.0, face * 0.085, 0.04, 0.04, 0.09, mat.brass);
            // Pelat tendang
            box(leaf, cx, 0.1, face * 0.05, LEAF_W - 0.04, 0.14, 0.012, mat.brass);
        }

        return { pivot, side };
    }

    const leftLeaf = createGlassLeaf(1);
    const rightLeaf = createGlassLeaf(-1);

    // Papan "BUKA" yang tergantung di kaca daun kiri dan ikut bergoyang.
    const openSignTexture = makeCanvasTexture(256, 128, (ctx, w, h) => {
        roundRect(ctx, 6, 6, w - 12, h - 12, 22);
        ctx.fillStyle = '#fff6e4';
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#b86a4b';
        ctx.stroke();
        ctx.fillStyle = '#b86a4b';
        ctx.font = '900 54px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BUKA', w / 2, h / 2 - 8);
        ctx.font = '700 20px Arial';
        ctx.fillStyle = '#6f865e';
        ctx.fillText('• SELAMAT DATANG •', w / 2, h / 2 + 32);
    });
    const openSignPivot = new THREE.Group();
    openSignPivot.position.set(LEAF_W / 2, 2.12, 0);
    leftLeaf.pivot.children[0].add(openSignPivot);
    for (const face of [-1, 1]) {
        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(0.58, 0.29),
            new THREE.MeshStandardMaterial({ map: openSignTexture, roughness: 0.7 })
        );
        sign.position.set(0, -0.36, face * 0.04);
        if (face < 0) sign.rotation.y = Math.PI;
        openSignPivot.add(sign);
    }
    // Tali papan
    for (const sx of [-0.18, 0.18]) {
        const string = mesh(openSignPivot, new THREE.CylinderGeometry(0.006, 0.006, 0.26, 6), mat.black, sx / 2, -0.1, 0);
        string.rotation.z = sx > 0 ? -0.6 : 0.6;
    }

    // Lonceng di atas pintu (di dalam cafe)
    const bellBracket = box(entrance, ENTRANCE.x, 3.78, -5.22, 0.06, 0.06, 0.3, mat.brass);
    bellBracket.name = 'Door Bell Bracket';
    const bellPivot = new THREE.Group();
    bellPivot.position.set(ENTRANCE.x, 3.76, -5.08);
    entrance.add(bellPivot);
    const bellBody = mesh(bellPivot, new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), mat.brass, 0, -0.2, 0);
    bellBody.material = mat.brass.clone();
    bellBody.material.side = THREE.DoubleSide;
    mesh(bellPivot, new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), mat.black, 0, -0.06, 0);
    mesh(bellPivot, new THREE.SphereGeometry(0.035, 10, 8), mat.darkWood, 0, -0.3, 0);

    // Plakat "SELAMAT DATANG" di atas pintu (sisi dalam)
    const welcomeTexture = makeCanvasTexture(512, 128, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#5a3d29');
        g.addColorStop(0.5, '#73503a');
        g.addColorStop(1, '#5a3d29');
        roundRect(ctx, 4, 4, w - 8, h - 8, 26);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#d4a64f';
        ctx.stroke();
        ctx.fillStyle = '#ffe9b8';
        ctx.font = '900 44px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SELAMAT DATANG', w / 2, h / 2 - 6);
        ctx.font = '700 18px Arial';
        ctx.fillStyle = '#d4a64f';
        ctx.fillText('✦ TERIMA KASIH TELAH BERKUNJUNG ✦', w / 2, h / 2 + 34);
    });
    const welcomePlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 0.575),
        new THREE.MeshStandardMaterial({ map: welcomeTexture, roughness: 0.6 })
    );
    welcomePlaque.position.set(ENTRANCE.x, 4.3, -5.33);
    entrance.add(welcomePlaque);

    // Keset di dalam
    const matTexture = makeCanvasTexture(256, 128, (ctx, w, h) => {
        ctx.fillStyle = '#8c5a3c';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c98f5f';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#f3d9a6';
        ctx.font = '900 38px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HALO!', w / 2, h / 2);
    });
    const insideMat = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.03, 1.0),
        new THREE.MeshStandardMaterial({ map: matTexture, roughness: 1 })
    );
    insideMat.position.set(ENTRANCE.x, 0.02, -4.45);
    insideMat.receiveShadow = true;
    entrance.add(insideMat);

    // ---------- Area luar cafe ----------
    box(entrance, -16.5, -0.2, -9.2, 16, 0.4, 7.1, mat.grass, 'Outdoor Floor Grass');

    // Jalan setapak batu menuju pintu
    for (let i = 0; i < 6; i++) {
        const z = -6.1 - i * 0.9;
        const offset = (i % 2 ? 0.18 : -0.18);
        const slab = mesh(entrance, new THREE.CylinderGeometry(0.62, 0.66, 0.08, 8), mat.stone, ENTRANCE.x + offset, 0.02, z, 'Outdoor Floor Stone');
        slab.scale.set(1.45, 1, 0.62);
        slab.rotation.y = i * 0.3;
    }

    // Keset luar
    const outsideMat = insideMat.clone();
    outsideMat.position.set(ENTRANCE.x, 0.03, -6.0);
    outsideMat.rotation.y = Math.PI;
    entrance.add(outsideMat);

    // Kanopi bergaris di atas pintu (sisi luar)
    const awningTexture = makeCanvasTexture(512, 64, (ctx, w, h) => {
        const stripes = 10;
        for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = i % 2 ? '#fff4df' : '#c4694a';
            ctx.fillRect((w / stripes) * i, 0, w / stripes, h);
        }
    });
    const awningMaterial = new THREE.MeshStandardMaterial({ map: awningTexture, roughness: 0.85, side: THREE.DoubleSide });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 1.45), awningMaterial);
    awning.position.set(ENTRANCE.x, 3.82, -6.25);
    awning.rotation.x = -0.36;
    awning.castShadow = true;
    entrance.add(awning);

    // Rumbai bergelombang di tepi kanopi
    const scallopCream = mat.cream.clone();
    scallopCream.side = THREE.DoubleSide;
    const scallopRed = mat.terracotta.clone();
    scallopRed.side = THREE.DoubleSide;
    const scallopGeometry = new THREE.CircleGeometry(0.175, 16, Math.PI, Math.PI);
    for (let i = 0; i < 12; i++) {
        mesh(
            entrance,
            scallopGeometry,
            i % 2 ? scallopCream : scallopRed,
            ENTRANCE.x - 1.925 + i * 0.35, 3.585, -6.93
        );
    }
    // Penyangga kanopi
    for (const sx of [-1.95, 1.95]) {
        const arm = box(entrance, ENTRANCE.x + sx, 3.72, -6.2, 0.05, 0.05, 1.4, mat.black);
        arm.rotation.x = -0.36;
    }

    // Papan nama cafe di atas kanopi (sisi luar)
    const shopSignTexture = makeCanvasTexture(1024, 192, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#6a4630');
        g.addColorStop(1, '#4b3122');
        roundRect(ctx, 6, 6, w - 12, h - 12, 40);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#d4a64f';
        ctx.stroke();
        ctx.fillStyle = '#ffe3a3';
        ctx.font = '900 84px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255,190,90,.8)';
        ctx.shadowBlur = 18;
        ctx.fillText(`☕ ${GAME_TITLE.toUpperCase()} ☕`, w / 2, h / 2 - 10);
        ctx.shadowBlur = 0;
        ctx.font = '700 30px Arial';
        ctx.fillStyle = '#d4a64f';
        ctx.fillText('CAFÉ  ·  DAPUR  ·  KOPI', w / 2, h / 2 + 56);
    });
    const shopSign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 0.7125),
        new THREE.MeshStandardMaterial({
            map: shopSignTexture, roughness: 0.5,
            emissive: '#ffffff', emissiveMap: shopSignTexture, emissiveIntensity: 0.35
        })
    );
    shopSign.position.set(ENTRANCE.x, 4.75, -5.68);
    shopSign.rotation.y = Math.PI;
    entrance.add(shopSign);

    // Lampu dinding luar di kiri-kanan pintu (berkedip hangat)
    const lanterns = [];
    for (const sx of [-2.3, 2.3]) {
        const lx = ENTRANCE.x + sx;
        box(entrance, lx, 2.85, -5.72, 0.12, 0.3, 0.14, mat.black);
        box(entrance, lx, 2.85, -5.87, 0.05, 0.05, 0.25, mat.black);
        const cage = mesh(entrance, new THREE.CylinderGeometry(0.13, 0.1, 0.32, 6), mat.black, lx, 2.7, -6.0);
        cage.scale.set(1, 1, 1);
        const glow = mesh(entrance, new THREE.SphereGeometry(0.1, 14, 10), mat.lanternGlow.clone(), lx, 2.7, -6.0);
        glow.castShadow = false;
        mesh(entrance, new THREE.ConeGeometry(0.17, 0.14, 6), mat.black, lx, 2.93, -6.0);
        const light = new THREE.PointLight('#ffc77a', 1.4, 4.5);
        light.position.set(lx, 2.6, -6.15);
        entrance.add(light);
        lanterns.push({ glow, light, phase: Math.random() * 10 });
    }

    // Pot tanaman topiari di kiri-kanan pintu luar
    for (const sx of [-2.35, 2.35]) {
        const px = ENTRANCE.x + sx;
        const pot = mesh(entrance, new THREE.CylinderGeometry(0.36, 0.27, 0.62, 18), mat.terracotta, px, 0.31, -6.35);
        pot.name = 'Entrance Pot';
        mesh(entrance, new THREE.TorusGeometry(0.36, 0.035, 8, 24), mat.cream, px, 0.62, -6.35).rotation.x = Math.PI / 2;
        mesh(entrance, new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), mat.darkWood, px, 0.85, -6.35);
        mesh(entrance, new THREE.SphereGeometry(0.42, 18, 14), mat.sage, px, 1.35, -6.35);
        mesh(entrance, new THREE.SphereGeometry(0.28, 16, 12), mat.sageDark, px, 1.75, -6.35);
        for (let k = 0; k < 5; k++) {
            const flower = mesh(entrance, new THREE.SphereGeometry(0.05, 8, 6),
                k % 2 ? mat.cream : mat.terracotta,
                px + Math.cos(k * 1.3) * 0.36, 1.3 + Math.sin(k * 2.1) * 0.25, -6.35 + Math.sin(k * 1.3) * 0.36);
            flower.castShadow = false;
        }
    }

    // =================================================
    // 2. PINTU AYUN DAPUR (PENGHUBUNG DAPUR ↔ CAFE)
    // =================================================
    const SWING = { x: -9.15, zA: 4.5, zB: 6.7, centerZ: 5.6 };
    const swingLeaves = [];

    function createSwingLeaf(hingeZ, closedDir) {
        const pivot = new THREE.Group();
        pivot.position.set(SWING.x, 0, hingeZ);
        scene.add(pivot);
        const len = 1.08;
        const cx = -len / 2;

        box(pivot, cx, 1.68, 0, len, 3.3, 0.1, mat.cream, 'Kitchen Swing Door');
        // Bingkai panel sage
        box(pivot, cx, 0.65, 0.055, len - 0.22, 0.9, 0.015, mat.sage);
        box(pivot, cx, 0.65, -0.055, len - 0.22, 0.9, 0.015, mat.sage);
        box(pivot, cx, 3.22, 0, len, 0.12, 0.12, mat.wood);
        box(pivot, cx, 0.12, 0, len, 0.2, 0.12, mat.brass);

        // Jendela bulat (porthole) berbingkai kuningan
        for (const face of [-1, 1]) {
            const glass = mesh(pivot, new THREE.CircleGeometry(0.25, 28), mat.glass, cx, 2.25, face * 0.056);
            if (face < 0) glass.rotation.y = Math.PI;
            mesh(pivot, new THREE.TorusGeometry(0.27, 0.035, 10, 32), mat.brass, cx, 2.25, face * 0.06);
            // Pelat dorong
            box(pivot, -len + 0.2, 1.55, face * 0.058, 0.12, 0.42, 0.012, mat.brass);
        }

        const state = { value: 0, velocity: 0 };
        swingLeaves.push({ pivot, closedDir, state });
        pivot.rotation.y = closedDir * Math.PI / 2;
    }

    createSwingLeaf(SWING.zA, 1);
    createSwingLeaf(SWING.zB, -1);

    // =================================================
    // UPDATE ANIMASI
    // =================================================
    const entranceState = { value: 0, velocity: 0, target: 0 };
    let bellTime = 10;
    let swingSide = 1;
    let swingWasOpen = false;
    const OPEN_ANGLE = 1.38;

    function nearest(actors, x, z) {
        let best = Infinity;
        let bestActor = null;
        for (const actor of actors) {
            if (!actor || !actor.visible) continue;
            const d = Math.hypot(actor.position.x - x, actor.position.z - z);
            if (d < best) {
                best = d;
                bestActor = actor;
            }
        }
        return { distance: best, actor: bestActor };
    }

    function update(delta, actors, elapsed) {
        // ---- Pintu utama ----
        const entranceNear = nearest(actors, ENTRANCE.x, ENTRANCE.z);
        const shouldOpen = entranceNear.distance < 2.7 ? 1 : 0;
        if (shouldOpen && !entranceState.target) {
            bellTime = 0;
            onEntranceOpen?.();
        }
        entranceState.target = shouldOpen;
        springStep(entranceState, entranceState.target, delta, 30, 7.5);
        const angle = entranceState.value * OPEN_ANGLE;
        leftLeaf.pivot.rotation.y = -angle;
        rightLeaf.pivot.rotation.y = angle;

        // Lonceng berayun dan meredam
        bellTime += delta;
        const bellSwing = Math.sin(bellTime * 14) * Math.exp(-bellTime * 2.2) * 0.55;
        bellPivot.rotation.z = bellSwing;
        bellPivot.rotation.x = bellSwing * 0.4;

        // Papan BUKA bergoyang mengikuti gerakan pintu
        openSignPivot.rotation.z = THREE.MathUtils.clamp(-entranceState.velocity * 0.12, -0.5, 0.5)
            + Math.sin(elapsed * 1.6) * 0.03;

        // Lampu dinding berkedip lembut
        for (const lantern of lanterns) {
            const flicker = 0.85 + Math.sin(elapsed * 7 + lantern.phase) * 0.06
                + Math.sin(elapsed * 13.3 + lantern.phase * 2) * 0.04;
            lantern.light.intensity = 1.4 * flicker;
            lantern.glow.material.emissiveIntensity = 1.6 * flicker;
        }

        // ---- Pintu ayun dapur ----
        const swingNear = nearest(actors, SWING.x, SWING.centerZ);
        const swingOpen = swingNear.distance < 2.3;
        if (swingOpen && !swingWasOpen && swingNear.actor) {
            // Pintu selalu berayun menjauhi karakter yang datang.
            swingSide = swingNear.actor.position.x > SWING.x ? 1 : -1;
            onSwingOpen?.();
        }
        swingWasOpen = swingOpen;
        for (const leaf of swingLeaves) {
            springStep(leaf.state, swingOpen ? 1 : 0, delta, 26, 4.2);
            // closedDir * PI/2 = tertutup; 0 = terbuka ke arah cafe; ±PI = terbuka ke arah dapur.
            leaf.pivot.rotation.y = leaf.closedDir * (Math.PI / 2) * (1 - swingSide * leaf.state.value);
        }
    }

    return { update };
}
