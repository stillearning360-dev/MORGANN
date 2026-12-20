import * as THREE from 'three';

// =====================================================
// ANIMASI MEMOTONG & MEMASAK (chef) DAN MAKAN (pelanggan)
// =====================================================

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const UP = new THREE.Vector3(0, 1, 0);

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.raycast = () => {};
    parent.add(mesh);
    return mesh;
}

// Lengan + tangan yang bisa diarahkan ke satu titik, lalu dikembalikan.
function makeLimb(root, side) {
    const arm = root.getObjectByName(`${side} Arm`);
    const hand = root.getObjectByName(`${side} Hand`);
    const rest = [arm, hand].map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
    const shoulder = rest[0].p.clone().add(new THREE.Vector3(0, 0.16, 0.04));
    return {
        arm, hand,
        handRest: rest[1].p,
        reach(target) {
            const v = target.clone().sub(shoulder);
            const length = v.length();
            arm.position.copy(shoulder).addScaledVector(v, 0.5);
            arm.scale.set(rest[0].s.x * 0.9, length * 0.58, rest[0].s.z * 0.9);
            arm.quaternion.setFromUnitVectors(UP, v.normalize());
            hand.position.copy(target);
        },
        reset() {
            rest.forEach(({ o, p, q, s }) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); });
        }
    };
}

export function createCookingFx(scene, chef, { onChop }) {
    const limbs = { left: makeLimb(chef, 'Left'), right: makeLimb(chef, 'Right') };
    const steel = std('#d8dde0', { metalness: 0.75, roughness: 0.25 });
    const wood = std('#8a5a36');
    const dark = std('#2d2f30', { metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide });

    // ---------- POTONG: talenan kerja, wortel, dan pisau di tangan ----------
    const prepSet = new THREE.Group();
    add(prepSet, new THREE.BoxGeometry(0.85, 0.045, 0.42), std('#b98756'), -1.25, 1.173, 1.36);
    const carrot = add(prepSet, new THREE.CylinderGeometry(0.035, 0.065, 0.34, 18), std('#e8791f'), -1.08, 1.255, 1.33);
    carrot.rotation.z = Math.PI / 2;
    const slices = Array.from({ length: 7 }, (_, i) => {
        const s = add(prepSet, new THREE.CylinderGeometry(0.055, 0.055, 0.022, 18), std('#f08a2a'),
            -1.35 - (i % 4) * 0.075, 1.21 + Math.floor(i / 4) * 0.015, 1.28 + (i % 2) * 0.12);
        s.rotation.y = i;
        return s;
    });
    scene.add(prepSet);

    const knife = new THREE.Group();
    add(knife, new THREE.BoxGeometry(0.075, 0.065, 0.2), wood, 0, 0, 0.05);
    add(knife, new THREE.BoxGeometry(0.014, 0.13, 0.4), steel, 0, -0.035, 0.34);
    chef.add(knife);

    // ---------- MASAK: wajan, spatula, api, asap, dan isi masakan ----------
    const cookSet = new THREE.Group();
    scene.add(cookSet);
    const pan = new THREE.Group();
    pan.position.set(0.5, 1.37, -4.05);
    cookSet.add(pan);
    const profile = [[0.001, 0], [0.14, 0.005], [0.23, 0.05], [0.29, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    add(pan, new THREE.LatheGeometry(profile, 40), dark);
    const handle = add(pan, new THREE.CylinderGeometry(0.03, 0.035, 0.34, 12), wood, 0, 0.13, 0.44);
    handle.rotation.x = Math.PI / 2;

    const colors = ['#e2a23c', '#6fa044', '#d9472f', '#f0d27a'];
    const bits = Array.from({ length: 22 }, (_, i) => {
        const bit = add(pan, new THREE.BoxGeometry(0.045, 0.035, 0.045), std(colors[i % 4]));
        bit.userData = { a: i * 2.4, r: 0.03 + (i % 6) * 0.024 };
        return bit;
    });

    const flameMats = ['#3f8cff', '#ff9a2e'].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }));
    const flames = Array.from({ length: 16 }, (_, i) => {
        const a = i / 16 * Math.PI * 2;
        return add(cookSet, new THREE.ConeGeometry(0.028, 0.11, 8), flameMats[i % 2],
            0.5 + Math.cos(a) * 0.2, 1.34, -4.05 + Math.sin(a) * 0.2);
    });
    const glow = new THREE.PointLight('#ff9440', 0, 2.5, 2);
    glow.position.set(0.5, 1.42, -4.0);
    scene.add(glow);

    const steam = Array.from({ length: 14 }, (_, i) => {
        const puff = add(cookSet, new THREE.SphereGeometry(0.07, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
        puff.castShadow = false;
        puff.userData.offset = i / 14;
        return puff;
    });

    const spatula = new THREE.Group();
    const stick = add(spatula, new THREE.CylinderGeometry(0.018, 0.018, 1, 10), wood);
    const blade = add(spatula, new THREE.BoxGeometry(0.11, 0.015, 0.13), steel);
    scene.add(spatula);

    let current = null;
    let time = 0;
    let lastChop = 0;

    function stop() {
        prepSet.visible = cookSet.visible = knife.visible = spatula.visible = false;
        glow.intensity = 0;
        if (current) { limbs.left.reset(); limbs.right.reset(); }
        current = null;
    }
    stop();

    // kind: 'prep' | 'cook' | null. paused menahan gerakan di tempat.
    function update(kind, delta, paused) {
        if (kind !== 'prep' && kind !== 'cook') { if (current) stop(); return; }
        if (current !== kind) {
            stop();
            current = kind;
            time = 0;
            lastChop = 0;
        }
        if (!paused) time += delta;

        // Chef berdiri tepat di depan meja kerja.
        if (kind === 'prep') chef.position.set(-1.25, chef.position.y, 2.4);
        else chef.position.set(0.15, chef.position.y, -3.05);
        chef.rotation.y = Math.PI;

        if (kind === 'prep') {
            prepSet.visible = knife.visible = true;
            const cycle = time * 3.4;
            const lift = Math.abs(Math.sin(cycle * Math.PI));
            const right = new THREE.Vector3(0.1, 1.31 + lift * 0.2, 0.55);
            limbs.right.reach(right);
            limbs.left.reach(new THREE.Vector3(-0.42, 1.3, 0.8));
            knife.position.copy(right);
            knife.rotation.x = (1 - lift) * 0.12 - lift * 0.2;
            if (Math.floor(cycle) > lastChop) { lastChop = Math.floor(cycle); onChop(); }
            slices.forEach((s, i) => { s.visible = i < lastChop; });
            carrot.scale.y = Math.max(0.35, 1 - lastChop * 0.09);
            return;
        }

        cookSet.visible = spatula.visible = true;
        const stir = time * 7;
        const toss = Math.max(0, Math.sin(time * 4));
        pan.position.y = 1.37 + toss * 0.05;
        pan.rotation.x = toss * 0.12;
        bits.forEach((bit, i) => {
            const { a, r } = bit.userData;
            bit.position.set(Math.cos(a + stir * 0.3) * r, 0.035 + r * 0.2 + toss * (i % 3) * 0.07, Math.sin(a + stir * 0.3) * r);
            bit.rotation.set(stir * 0.4 + i, i, toss * i);
        });
        flames.forEach((f, i) => { f.scale.y = 0.7 + Math.abs(Math.sin(time * 17 + i * 1.7)) * 0.7; });
        glow.intensity = 2.2 + Math.sin(time * 23) * 0.5;
        steam.forEach((puff, i) => {
            const t = (time * 0.55 + puff.userData.offset) % 1;
            puff.position.set(0.5 + Math.sin(i * 3 + t * 4) * 0.13, 1.5 + t * 1.1, -4.05 + Math.cos(i * 5 + t * 3) * 0.1);
            puff.scale.setScalar(0.5 + t * 1.6);
            puff.material.opacity = Math.sin(t * Math.PI) * 0.28;
        });

        // Tangan kiri memegang gagang wajan, tangan kanan mengaduk.
        limbs.left.reach(new THREE.Vector3(-0.35, 1.5 + toss * 0.05, 0.5));
        const right = new THREE.Vector3(0.2 + Math.cos(stir) * 0.08, 1.62, 0.5 + Math.sin(stir) * 0.08);
        limbs.right.reach(right);
        chef.updateMatrixWorld(true);
        const from = chef.localToWorld(right.clone());
        const to = new THREE.Vector3(0.45 + Math.cos(stir) * 0.1, 1.45, -4.05 + Math.sin(stir) * 0.1);
        const v = to.clone().sub(from);
        stick.position.copy(from).addScaledVector(v, 0.5);
        stick.scale.y = v.length();
        stick.quaternion.setFromUnitVectors(UP, v.normalize());
        blade.position.copy(to);
    }

    return { update };
}

// Pelanggan menyuap dengan sendok: piring → mulut → kunyah.
export function createEating(customer) {
    const limb = makeLimb(customer, 'Right');
    const nose = customer.getObjectByName('Nose');
    const mouth = nose.position.clone().add(new THREE.Vector3(0, -0.1, 0.03));
    const low = limb.handRest.clone().add(new THREE.Vector3(-0.14, 0.2, 0.36));
    const high = mouth.clone().add(new THREE.Vector3(0.2, -0.13, 0.17));

    const spoon = new THREE.Group();
    const steel = std('#e3e7ea', { metalness: 0.8, roughness: 0.22 });
    const stem = add(spoon, new THREE.CylinderGeometry(0.014, 0.018, 1, 8), steel);
    const scoop = add(spoon, new THREE.SphereGeometry(0.045, 14, 10), steel);
    scoop.scale.set(1, 0.4, 1.3);
    const bite = add(spoon, new THREE.SphereGeometry(0.032, 10, 8), std('#d99a45'));
    // Sendok satu ruang koordinat dengan tangan.
    limb.hand.parent.add(spoon);

    return {
        update(elapsed) {
            const t = (elapsed % 1.4) / 1.4;
            const smooth = x => x * x * (3 - 2 * x);
            const k = t < 0.4 ? smooth(t / 0.4) : t < 0.6 ? 1 : t < 0.9 ? 1 - smooth((t - 0.6) / 0.3) : 0;
            const hand = low.clone().lerp(high, k);
            limb.reach(hand);
            const rest = hand.clone().add(new THREE.Vector3(-0.1, -0.12, 0.2));
            const tip = rest.lerp(mouth.clone().add(new THREE.Vector3(0.02, 0, 0.05)), k);
            const v = tip.clone().sub(hand);
            stem.position.copy(hand).addScaledVector(v, 0.5);
            stem.scale.y = v.length();
            stem.quaternion.setFromUnitVectors(UP, v.normalize());
            scoop.position.copy(tip);
            bite.position.copy(tip).y += 0.022;
            // Suapan hilang setelah masuk mulut.
            bite.visible = t < 0.5 || t > 0.92;
        },
        dispose() {
            limb.reset();
            spoon.removeFromParent();
            spoon.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
        }
    };
}
