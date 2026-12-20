import * as THREE from 'three';

// =====================================================
// BARANG DI MEJA ISLAND: talenan, tomat, cabai, bawang,
// pisau, mangkuk buah, dan piring keramik.
// COUNTER_Y = permukaan atas meja island.
// =====================================================

const COUNTER_Y = 1.15;

let seed = 17;
const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
};

// Tekstur kulit/serat: warna dasar, bercak halus, dan bintik pori.
function makeTexture(base, blotches, speckle, count = 900, stripes = false) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 45; i++) {
        const x = rnd() * 256;
        const y = rnd() * 256;
        const r = 12 + rnd() * 42;
        const color = blotches[i % blotches.length];
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color + '99');
        g.addColorStop(1, color + '00');
        ctx.fillStyle = g;
        if (stripes) ctx.fillRect(x - r / 5, 0, r / 2.5, 256);
        else ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    ctx.fillStyle = speckle;
    for (let i = 0; i < count; i++) {
        ctx.fillRect(rnd() * 256, rnd() * 256, 1 + rnd(), 1 + rnd());
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

function makeWoodTexture(base, grain) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = grain;
    for (let i = 0; i < 130; i++) {
        const y = rnd() * 512;
        ctx.globalAlpha = 0.12 + rnd() * 0.35;
        ctx.lineWidth = 0.6 + rnd() * 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(150, y - 14 + rnd() * 28, 340, y - 14 + rnd() * 28, 512, y - 6 + rnd() * 12);
        ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

const skin = (map, roughness = 0.35, extra = {}) =>
    new THREE.MeshPhysicalMaterial({
        map, roughness, clearcoat: 0.5, clearcoatRoughness: 0.3, ...extra
    });

// Bentuk putar dengan lekukan: dipakai untuk tomat, apel, jeruk, bawang.
function roundProduce(radius, { height = 1, dimple = 0.2, ribs = 0, ribDepth = 0, taper = 0 } = {}) {
    const geometry = new THREE.SphereGeometry(radius, 56, 40);
    const p = geometry.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const ny = v.y / radius;
        const around = Math.atan2(v.z, v.x);
        const rib = 1 + (ribs ? Math.pow(Math.abs(Math.sin(around * ribs / 2)), 0.35) * ribDepth - ribDepth : 0);
        const narrow = 1 + taper * ny;
        v.x *= rib * narrow;
        v.z *= rib * narrow;
        v.y *= height;
        // Cekungan di pangkal tangkai dan sedikit di bagian bawah.
        v.y -= Math.sign(ny) * radius * dimple * Math.pow(Math.abs(ny), 10);
        p.setXYZ(i, v.x, v.y, v.z);
    }
    geometry.computeVertexNormals();
    return geometry;
}

// Tabung melengkung dengan jari-jari berubah (cabai, pisang, tangkai).
function taperedTube(points, radiusAt, segments = 40, sides = 14) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const geometry = new THREE.TubeGeometry(curve, segments, 1, sides, false);
    const p = geometry.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const c = curve.getPointAt(t);
        for (let j = 0; j <= sides; j++) {
            const k = i * (sides + 1) + j;
            v.fromBufferAttribute(p, k).sub(c).multiplyScalar(radiusAt(t)).add(c);
            p.setXYZ(k, v.x, v.y, v.z);
        }
    }
    geometry.computeVertexNormals();
    return geometry;
}

export function createCounterProps(scene) {
    function add(parent, geometry, material, x = 0, y = 0, z = 0) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    const stemMat = new THREE.MeshStandardMaterial({ color: '#4c6b2f', roughness: 0.8 });
    const twigMat = new THREE.MeshStandardMaterial({ color: '#5d4024', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#4f7c35', roughness: 0.65 });

    // ---------- TALENAN KAYU ----------
    const boardMat = new THREE.MeshStandardMaterial({
        map: makeWoodTexture('#c08e5c', '#6e4524'), roughness: 0.62
    });
    boardMat.map.repeat.set(0.9, 1.5);
    const shape = new THREE.Shape();
    const w = 0.52, d = 0.33, r = 0.07;
    shape.moveTo(-w + r, -d);
    shape.lineTo(w - r, -d);
    shape.quadraticCurveTo(w, -d, w, -d + r);
    shape.lineTo(w, -0.09);
    shape.lineTo(w + 0.2, -0.07);
    shape.quadraticCurveTo(w + 0.27, 0, w + 0.2, 0.07);
    shape.lineTo(w, 0.09);
    shape.lineTo(w, d - r);
    shape.quadraticCurveTo(w, d, w - r, d);
    shape.lineTo(-w + r, d);
    shape.quadraticCurveTo(-w, d, -w, d - r);
    shape.lineTo(-w, -d + r);
    shape.quadraticCurveTo(-w, -d, -w + r, -d);
    const hole = new THREE.Path();
    hole.absarc(w + 0.16, 0, 0.032, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const boardGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.045, curveSegments: 24,
        bevelEnabled: true, bevelSegments: 3, bevelSize: 0.012, bevelThickness: 0.012
    });
    const board = add(scene, boardGeo, boardMat, -1.3, COUNTER_Y + 0.012, 0.32);
    board.rotation.x = -Math.PI / 2;
    const top = COUNTER_Y + 0.069;

    // ---------- TOMAT ----------
    const tomatoMat = skin(makeTexture('#cf2f1c', ['#e8571f', '#a81c12', '#ee7a2a'], 'rgba(255,200,120,0.35)'), 0.28);
    function addTomato(x, z, radius, turn) {
        const g = new THREE.Group();
        add(g, roundProduce(radius, { height: 0.82, dimple: 0.17, ribs: 7, ribDepth: 0.045 }), tomatoMat);
        const crown = radius * 0.69;
        for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2 + rnd() * 0.4;
            const len = radius * (0.55 + rnd() * 0.2);
            const sepal = add(g, taperedTube(
                [[0, crown, 0], [Math.cos(a) * len * 0.55, crown + 0.012, Math.sin(a) * len * 0.55],
                 [Math.cos(a) * len, crown + 0.002 + rnd() * 0.02, Math.sin(a) * len]],
                t => 0.013 * (1 - t) + 0.001, 12, 8), stemMat);
            sepal.name = 'Tomato Sepal';
        }
        add(g, taperedTube([[0, crown, 0], [0.004, crown + 0.035, 0], [0.022, crown + 0.058, 0.004]],
            () => 0.009, 10, 8), stemMat);
        g.position.set(x, top + radius * 0.69, z);
        g.rotation.y = turn;
        scene.add(g);
    }
    addTomato(-1.62, 0.18, 0.125, 0.3);
    addTomato(-1.40, 0.42, 0.105, 2.1);

    // Irisan tomat dengan daging dan biji.
    function slice(x, z, turn) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const c = canvas.getContext('2d');
        const disc = (cx, cy, rr, color) => {
            c.fillStyle = color; c.beginPath(); c.arc(cx, cy, rr, 0, Math.PI * 2); c.fill();
        };
        disc(64, 64, 64, '#b9261a');
        disc(64, 64, 55, '#e4573a');
        for (let k = 0; k < 4; k++) {
            const a = k * Math.PI / 2 + 0.5;
            const cx = 64 + Math.cos(a) * 28, cy = 64 + Math.sin(a) * 28;
            disc(cx, cy, 18, '#b92f1d');
            for (let s = 0; s < 7; s++) disc(cx - 11 + rnd() * 22, cy - 11 + rnd() * 22, 3, '#f1d58a');
        }
        disc(64, 64, 10, '#f09a7a');
        const face = new THREE.CanvasTexture(canvas);
        face.colorSpace = THREE.SRGBColorSpace;
        const faceMat = new THREE.MeshStandardMaterial({ map: face, roughness: 0.3 });
        const m = add(scene, new THREE.CylinderGeometry(0.082, 0.082, 0.022, 36),
            [tomatoMat, faceMat, faceMat], x, top + 0.012, z);
        m.rotation.y = turn;
    }
    slice(-1.17, 0.49, 0.2);
    slice(-1.07, 0.45, 1.4);
    scene.children[scene.children.length - 1].position.y += 0.014;

    // ---------- CABAI MERAH ----------
    const chiliMat = skin(makeTexture('#b8160f', ['#e0341a', '#8e0d0b'], 'rgba(255,150,110,0.25)', 300, true), 0.22);
    function addChili(x, z, turn, length) {
        const g = new THREE.Group();
        const h = length / 2;
        const profile = t => 0.034 * Math.min(1, 0.55 + t * 5) * Math.pow(Math.max(0, 1 - t), 0.55) + 0.002;
        add(g, taperedTube([[-h, 0, 0], [-h * 0.3, 0.002, 0.03], [h * 0.4, 0, 0.022], [h, 0.004, -0.04]], profile), chiliMat);
        add(g, new THREE.SphereGeometry(0.022, 16, 12), stemMat, -h, 0, 0).scale.set(0.8, 1, 1);
        add(g, taperedTube([[-h, 0, 0], [-h - 0.045, 0.012, -0.008], [-h - 0.07, 0.034, -0.026]],
            t => 0.009 - t * 0.003, 12, 8), stemMat);
        g.position.set(x, top + 0.033, z);
        g.rotation.y = turn;
        scene.add(g);
    }
    addChili(-1.17, 0.16, 0.35, 0.3);
    addChili(-1.12, 0.26, 0.12, 0.27);
    addChili(-1.2, 0.34, 0.5, 0.24);

    // ---------- BAWANG MERAH ----------
    const shallotMat = skin(makeTexture('#9a4663', ['#c9798a', '#6e2c4c', '#b9735c'], 'rgba(255,225,215,0.3)', 200, true), 0.4);
    const strawMat = new THREE.MeshStandardMaterial({ color: '#b99a68', roughness: 0.95 });
    for (const [x, z, s, tilt] of [[-0.9, 0.15, 1, 0.25], [-0.84, 0.27, 0.85, -1.1], [-0.93, 0.36, 0.75, 1.35]]) {
        const g = new THREE.Group();
        add(g, roundProduce(0.058 * s, { height: 1.15, dimple: -0.35, taper: -0.22 }), shallotMat);
        add(g, new THREE.ConeGeometry(0.01 * s, 0.045 * s, 8), strawMat, 0, 0.085 * s, 0);
        g.position.set(x, top + 0.052 * s, z);
        g.rotation.z = tilt;
        scene.add(g);
    }

    // ---------- PISAU ----------
    const steel = new THREE.MeshStandardMaterial({ color: '#dde2e4', metalness: 0.75, roughness: 0.24 });
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.036);
    bladeShape.lineTo(0.25, -0.036);
    bladeShape.quadraticCurveTo(0.36, -0.03, 0.41, 0.026);
    bladeShape.lineTo(0, 0.026);
    const knife = new THREE.Group();
    const blade = add(knife, new THREE.ExtrudeGeometry(bladeShape, { depth: 0.006, bevelEnabled: false }), steel);
    blade.rotation.x = -Math.PI / 2;
    const grip = add(knife, new THREE.CapsuleGeometry(0.024, 0.17, 6, 14),
        new THREE.MeshStandardMaterial({ color: '#38251a', roughness: 0.5 }), -0.11, 0.012, 0.004);
    grip.rotation.z = Math.PI / 2;
    grip.scale.set(0.75, 1, 1.1);
    for (const x of [-0.07, -0.15]) add(knife, new THREE.CylinderGeometry(0.007, 0.007, 0.004, 12), steel, x, 0.031, 0.004);
    knife.position.set(-1.55, top + 0.003, 0.598);
    knife.rotation.y = 0.07;
    scene.add(knife);

    // ---------- MANGKUK BUAH ----------
    const bowlMat = new THREE.MeshStandardMaterial({
        map: makeWoodTexture('#8d5a36', '#432410'), roughness: 0.48, side: THREE.DoubleSide
    });
    const bowlProfile = [
        [0.001, 0], [0.2, 0], [0.22, 0.018], [0.34, 0.065], [0.43, 0.14], [0.465, 0.205],
        [0.45, 0.218], [0.43, 0.205], [0.39, 0.14], [0.3, 0.075], [0.18, 0.044], [0.001, 0.038]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const bowl = add(scene, new THREE.LatheGeometry(bowlProfile, 64), bowlMat, 1.25, COUNTER_Y, 0.45);
    bowl.scale.z = 0.85;

    const apple = skin(makeTexture('#b51f26', ['#e0662c', '#8f1020', '#d9a23a'], 'rgba(255,230,160,0.5)', 600, true), 0.28);
    const green = skin(makeTexture('#8fae3a', ['#bcc85a', '#6d9130'], 'rgba(255,250,200,0.5)'), 0.35);
    const orange = skin(makeTexture('#ee8a14', ['#f7a522', '#dc6e0c'], 'rgba(150,70,0,0.4)', 2600), 0.5, { clearcoat: 0.2 });
    orange.bumpMap = makeTexture('#808080', ['#909090'], '#303030', 2600);
    orange.bumpScale = 0.6;
    const mango = skin(makeTexture('#e8b324', ['#d9541f', '#8ea32e', '#f3cd3f'], 'rgba(110,70,20,0.35)', 400), 0.38);

    function fruit(geometry, material, x, y, z, tiltX, tiltZ, stemTop, leaf = false) {
        const g = new THREE.Group();
        add(g, geometry, material);
        if (stemTop) {
            add(g, taperedTube([[0, stemTop - 0.015, 0], [0.003, stemTop + 0.025, 0], [0.018, stemTop + 0.048, 0]],
                () => 0.007, 10, 8), twigMat);
        }
        if (leaf) {
            const l = add(g, new THREE.SphereGeometry(0.05, 18, 10), leafMat, 0.052, stemTop + 0.028, 0);
            l.scale.set(1.15, 0.12, 0.55);
            l.rotation.z = 0.2;
        }
        g.position.set(1.25 + x, COUNTER_Y + y, 0.45 + z);
        g.rotation.set(tiltX, rnd() * 6, tiltZ);
        scene.add(g);
        return g;
    }
    const appleGeo = () => roundProduce(0.12, { height: 0.94, dimple: 0.22, ribs: 5, ribDepth: 0.025, taper: 0.09 });
    const orangeGeo = () => roundProduce(0.115, { height: 0.96, dimple: 0.05 });
    fruit(appleGeo(), apple, -0.2, 0.16, 0.08, 0.15, 0.2, 0.088, true);
    fruit(orangeGeo(), orange, 0.04, 0.155, 0.17, 0.1, -0.1, 0);
    fruit(orangeGeo(), orange, 0.23, 0.165, 0.02, -0.2, 0.2, 0);
    fruit(appleGeo(), green, 0.02, 0.16, -0.14, -0.2, -0.15, 0.088);
    const m = fruit(roundProduce(0.105, { height: 1.35, dimple: 0.04, taper: -0.08 }), mango, -0.18, 0.16, -0.11, 0, 1.35, 0);
    m.rotation.y = 0.5;
    fruit(appleGeo(), apple, 0.02, 0.29, 0.02, 0.25, -0.3, 0.088);

    // Pisang melengkung bersandar di sisi depan buah.
    const bananaMat = skin(makeTexture('#f1cb35', ['#f8dc5c', '#d8a71f', '#b9b53a'], 'rgba(90,55,10,0.55)', 160, true), 0.5, { clearcoat: 0.15 });
    for (const [lift, back] of [[0, 0], [0.035, -0.07]]) {
        const pts = [[-0.25, 0.09, 0], [-0.13, 0.015, 0.025], [0.04, 0, 0.035], [0.2, 0.06, 0.01]];
        const banana = new THREE.Group();
        add(banana, taperedTube(pts, t => 0.016 + 0.034 * Math.pow(Math.sin(Math.PI * (0.04 + t * 0.9)), 0.6), 40, 7), bananaMat);
        add(banana, new THREE.SphereGeometry(0.019, 12, 8), twigMat, ...pts[0]);
        add(banana, new THREE.SphereGeometry(0.028, 12, 8), twigMat, ...pts[3]);
        banana.position.set(1.22, COUNTER_Y + 0.23 + lift, 0.69 + back);
        banana.rotation.x = -0.15;
        scene.add(banana);
    }

    // ---------- PIRING KERAMIK ----------
    const ceramic = new THREE.MeshPhysicalMaterial({
        color: '#f7f2e8', roughness: 0.18, clearcoat: 0.8, side: THREE.DoubleSide
    });
    const glaze = new THREE.MeshStandardMaterial({ color: '#3f6672', roughness: 0.3 });
    function plate(x, y, z, radius) {
        const profile = [
            [0.001, 0], [0.62, 0], [0.66, 0.012], [0.7, 0.008], [0.98, 0.15], [1, 0.172],
            [0.975, 0.18], [0.72, 0.062], [0.62, 0.045], [0.001, 0.045]
        ].map(([px, py]) => new THREE.Vector2(px * radius, py * radius));
        add(scene, new THREE.LatheGeometry(profile, 64), ceramic, x, y, z);
        const ring = add(scene, new THREE.TorusGeometry(radius * 0.985, radius * 0.012, 8, 64), glaze, x, y + radius * 0.178, z);
        ring.rotation.x = Math.PI / 2;
    }
    // Tumpukan dua piring besar dan satu piring kecil.
    plate(-0.15, COUNTER_Y, -0.34, 0.25);
    plate(-0.15, COUNTER_Y + 0.025, -0.34, 0.25);
    plate(0.37, COUNTER_Y, -0.38, 0.18);
}
