import * as THREE from 'three';

// =====================================================
// MODEL 3D MAKANAN PER MENU
// Dipakai pada nampan chef saat mengantar dan pada piring di meja pelanggan.
// Setiap model berukuran sekitar piring berjari-jari 0.22 dan berpusat di
// tengah piring (y = 0 adalah permukaan atas piring / alas mangkuk).
//
// createFoodModel(nama) → THREE.Group
//   .userData.food  : sub-group makanan (diperkecil saat pelanggan makan)
// =====================================================

const std = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

function addMesh(parent, geometry, material, x = 0, y = 0, z = 0, scale = [1, 1, 1], rot = [0, 0, 0]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rot);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.raycast = () => {}; // tidak menghalangi klik/kamera
    parent.add(mesh);
    return mesh;
}

function seeded(seed) {
    // Pseudo-acak tetap agar bentuk makanan selalu sama.
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

function addPlate(root, radius = 0.22) {
    const plateMat = std('#fff5e6', { roughness: 0.35 });
    addMesh(root, new THREE.CylinderGeometry(radius, radius * 0.82, 0.035, 32), plateMat, 0, -0.0175);
    addMesh(root, new THREE.TorusGeometry(radius * 0.78, 0.008, 8, 32), std('#e8d6b8', { roughness: 0.4 }),
        0, 0.001, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
}

// ---------------- NASI GORENG ----------------
function nasiGoreng(food) {
    const rice = std('#c98a45');
    const riceLight = std('#e0a85f');
    const rnd = seeded(7);

    // Gundukan nasi goreng
    addMesh(food, new THREE.SphereGeometry(0.16, 22, 16), rice, 0, 0.02, 0, [1.15, 0.65, 1.1]);
    for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 0.13;
        addMesh(food, new THREE.SphereGeometry(0.018, 6, 5), rnd() > 0.5 ? riceLight : rice,
            Math.cos(a) * r, 0.06 + rnd() * 0.07, Math.sin(a) * r * 0.9, [1.6, 0.8, 1]);
    }

    // Telur mata sapi di atas nasi
    addMesh(food, new THREE.CylinderGeometry(0.085, 0.085, 0.012, 20), std('#fffaf0'), 0.01, 0.145, 0.0, [1.1, 1, 0.9]);
    addMesh(food, new THREE.SphereGeometry(0.035, 14, 10), std('#f2b52c', { roughness: 0.4 }), 0.012, 0.155, 0.0, [1, 0.7, 1]);

    // Irisan timun & tomat di sisi depan
    for (let i = 0; i < 3; i++) {
        addMesh(food, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 16), std('#8fba6f'),
            -0.17 + i * 0.05, 0.012, 0.14 + i * 0.015);
        addMesh(food, new THREE.CylinderGeometry(0.027, 0.027, 0.014, 14), std('#d6e7b8'),
            -0.17 + i * 0.05, 0.014, 0.14 + i * 0.015);
    }
    addMesh(food, new THREE.CylinderGeometry(0.045, 0.045, 0.014, 16), std('#d9503f'), 0.12, 0.014, 0.15);

    // Kerupuk bersandar di sisi belakang
    addMesh(food, new THREE.CylinderGeometry(0.1, 0.1, 0.008, 22), std('#f2dfae'), -0.1, 0.1, -0.16, [1, 1, 1], [1.1, 0, 0.2]);
    addMesh(food, new THREE.CylinderGeometry(0.1, 0.1, 0.008, 22), std('#ead29a'), 0.07, 0.09, -0.17, [1, 1, 1], [1.15, 0, -0.25]);
}

// ---------------- MIE GORENG ----------------
function mieGoreng(food) {
    const noodle = std('#d6a04a');
    const noodleDark = std('#b97b36');
    const rnd = seeded(21);

    // Sarang mie dari beberapa lilitan
    const layers = [
        [0, 0.045, 0, 1.0],
        [0.02, 0.085, 0.01, 0.8],
        [-0.02, 0.12, -0.01, 0.55]
    ];
    layers.forEach(([x, y, z, s], i) => {
        addMesh(food, new THREE.TorusKnotGeometry(0.1 * s, 0.026, 70, 8, 2, 3 + (i % 2)),
            i % 2 ? noodleDark : noodle, x, y, z, [1, 1, 0.55], [Math.PI / 2, rnd() * 3, 0]);
    });

    // Sayuran: sawi hijau & irisan wortel
    for (let i = 0; i < 5; i++) {
        const a = rnd() * Math.PI * 2;
        addMesh(food, new THREE.SphereGeometry(0.03, 8, 6), std('#6fa45f'),
            Math.cos(a) * 0.12, 0.1 + rnd() * 0.05, Math.sin(a) * 0.12, [1.5, 0.35, 0.9], [0, a, 0]);
    }
    for (let i = 0; i < 4; i++) {
        const a = i * 1.6 + 0.4;
        addMesh(food, new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), std('#e98c36'),
            Math.cos(a) * 0.1, 0.13, Math.sin(a) * 0.1);
    }

    // Telur rebus belah dua di sisi
    addMesh(food, new THREE.SphereGeometry(0.055, 14, 10), std('#fffaf0'), 0.16, 0.035, 0.1, [1, 0.6, 0.8]);
    addMesh(food, new THREE.SphereGeometry(0.028, 10, 8), std('#f2b52c'), 0.16, 0.06, 0.1, [1, 0.6, 0.8]);

    // Bawang goreng & cabai
    for (let i = 0; i < 8; i++) {
        addMesh(food, new THREE.SphereGeometry(0.012, 6, 5), std('#8a5a2b'),
            (rnd() - 0.5) * 0.14, 0.16 + rnd() * 0.02, (rnd() - 0.5) * 0.14, [1.4, 0.6, 1]);
    }
    addMesh(food, new THREE.CylinderGeometry(0.01, 0.014, 0.1, 8), std('#cc3b2e'), -0.14, 0.03, 0.14, [1, 1, 1], [0, 0, Math.PI / 2 - 0.3]);
}

// ---------------- SUP SAYUR ----------------
function supSayur(food, root) {
    // Mangkuk menggantikan piring datar (piring jadi alas).
    const bowlMat = std('#f7efe1', { roughness: 0.3 });
    const bowl = addMesh(root, new THREE.SphereGeometry(0.2, 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        bowlMat, 0, 0.12, 0, [1, 0.6, 1]);
    bowl.material.side = THREE.DoubleSide;
    addMesh(root, new THREE.TorusGeometry(0.2, 0.011, 8, 32), std('#e3a36b', { roughness: 0.4 }),
        0, 0.12, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    addMesh(root, new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20), bowlMat, 0, 0.005, 0);

    // Kuah
    addMesh(food, new THREE.CylinderGeometry(0.185, 0.185, 0.01, 28), std('#d6a85a', { roughness: 0.3 }), 0, 0.095, 0);

    const rnd = seeded(33);
    // Potongan wortel
    for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 0.14;
        addMesh(food, new THREE.CylinderGeometry(0.026, 0.026, 0.02, 12), std('#ea8a30'),
            Math.cos(a) * r, 0.105, Math.sin(a) * r);
    }
    // Daun sayur/kol
    for (let i = 0; i < 7; i++) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 0.14;
        addMesh(food, new THREE.SphereGeometry(0.04, 10, 6), std('#7fb36b'),
            Math.cos(a) * r, 0.105, Math.sin(a) * r, [1.2, 0.3, 0.9], [0, a, 0]);
    }
    // Kentang kotak
    for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + 0.5;
        addMesh(food, new THREE.BoxGeometry(0.04, 0.035, 0.04), std('#ecd698'),
            Math.cos(a) * 0.09, 0.108, Math.sin(a) * 0.09, [1, 1, 1], [0, a, 0]);
    }
    // Taburan bawang goreng
    for (let i = 0; i < 6; i++) {
        addMesh(food, new THREE.SphereGeometry(0.01, 6, 5), std('#8a5a2b'),
            (rnd() - 0.5) * 0.2, 0.113, (rnd() - 0.5) * 0.2, [1.3, 0.6, 1]);
    }
}

// ---------------- SATE AYAM ----------------
function sateAyam(food) {
    const meat = std('#a8622e');
    const meatDark = std('#7d4220');
    const stick = std('#d9b98a');
    const rnd = seeded(5);

    // 5 tusuk sate berjajar, sedikit miring
    for (let k = 0; k < 5; k++) {
        const z = -0.13 + k * 0.065;
        const skewer = new THREE.Group();
        skewer.position.set(-0.03, 0.03, z);
        skewer.rotation.y = (k - 2) * 0.05;
        food.add(skewer);

        addMesh(skewer, new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6), stick, 0, 0, 0, [1, 1, 1], [0, 0, Math.PI / 2]);
        for (let j = 0; j < 4; j++) {
            addMesh(skewer, new THREE.SphereGeometry(0.037, 10, 8), rnd() > 0.5 ? meat : meatDark,
                -0.09 + j * 0.06, 0.012, 0, [1.05, 0.9, 1]);
        }
    }

    // Mangkuk kecil bumbu kacang
    addMesh(food, new THREE.CylinderGeometry(0.07, 0.055, 0.045, 18), std('#f7efe1', { roughness: 0.3 }), 0.17, 0.02, 0.0);
    addMesh(food, new THREE.CylinderGeometry(0.058, 0.058, 0.01, 18), std('#8a5a2e', { roughness: 0.35 }), 0.17, 0.045, 0.0);
    addMesh(food, new THREE.SphereGeometry(0.012, 6, 5), std('#d9b073'), 0.16, 0.052, 0.01);

    // Lontong/nasi potong & irisan bawang
    for (let i = 0; i < 3; i++) {
        addMesh(food, new THREE.BoxGeometry(0.05, 0.04, 0.05), std('#f3ecd8'), -0.17, 0.02, 0.1 - i * 0.045);
    }
    addMesh(food, new THREE.TorusGeometry(0.02, 0.006, 6, 12), std('#b56bb0'), 0.1, 0.01, 0.17, [1, 1, 1], [Math.PI / 2, 0, 0]);
    addMesh(food, new THREE.CylinderGeometry(0.008, 0.012, 0.07, 8), std('#cc3b2e'), 0.0, 0.012, 0.18, [1, 1, 1], [0, 0, Math.PI / 2 - 0.2]);
}

// ---------------- SALAD BUAH ----------------
function saladBuah(food, root) {
    // Mangkuk kaca bening
    const glass = new THREE.MeshStandardMaterial({
        color: '#d9f1f2', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.38, side: THREE.DoubleSide
    });
    addMesh(root, new THREE.SphereGeometry(0.2, 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        glass, 0, 0.12, 0, [1, 0.6, 1]);
    addMesh(root, new THREE.TorusGeometry(0.2, 0.008, 8, 32), glass, 0, 0.12, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    addMesh(root, new THREE.CylinderGeometry(0.07, 0.08, 0.02, 20), glass, 0, 0.005, 0);

    const rnd = seeded(11);
    const fruits = [
        () => addMesh(food, new THREE.BoxGeometry(0.05, 0.05, 0.05), std('#d9453f', { roughness: 0.45 })),   // apel
        () => addMesh(food, new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), std('#efd563', { roughness: 0.5 })), // pisang
        () => addMesh(food, new THREE.BoxGeometry(0.05, 0.05, 0.05), std('#8fcf7a', { roughness: 0.45 })),   // melon
        () => addMesh(food, new THREE.SphereGeometry(0.03, 10, 8), std('#7b4a8c', { roughness: 0.4 })),       // anggur
        () => addMesh(food, new THREE.BoxGeometry(0.045, 0.045, 0.045), std('#f09a3a', { roughness: 0.45 }))  // jeruk/mangga
    ];

    // Buah menumpuk di dalam mangkuk, lebih banyak di tengah
    for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd()) * 0.15;
        const mesh = fruits[i % fruits.length]();
        mesh.position.set(Math.cos(a) * r, 0.07 + (1 - r / 0.15) * 0.06 + rnd() * 0.02, Math.sin(a) * r);
        mesh.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    }

    // Saus/krim putih di atas + ceri
    addMesh(food, new THREE.SphereGeometry(0.075, 16, 12), std('#fff6e5', { roughness: 0.35 }), 0, 0.165, 0, [1.3, 0.45, 1.3]);
    addMesh(food, new THREE.SphereGeometry(0.025, 12, 10), std('#b3202a', { roughness: 0.25 }), 0.01, 0.2, 0.0);
    addMesh(food, new THREE.CylinderGeometry(0.003, 0.003, 0.05, 5), std('#4f7a45'), 0.02, 0.225, 0.0, [1, 1, 1], [0, 0, -0.5]);
}


// ---------------- SOTO AYAM ----------------
function sotoAyam(food, root) {
    const bowlMat = std('#f7efe1', { roughness: 0.3 });
    const bowl = addMesh(root, new THREE.SphereGeometry(0.2, 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        bowlMat, 0, 0.12, 0, [1, 0.6, 1]);
    bowl.material.side = THREE.DoubleSide;
    addMesh(root, new THREE.TorusGeometry(0.2, 0.011, 8, 32), std('#5b9aa0', { roughness: 0.4 }),
        0, 0.12, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    addMesh(root, new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20), bowlMat, 0, 0.005, 0);

    // Kuah kuning kunyit
    addMesh(food, new THREE.CylinderGeometry(0.185, 0.185, 0.01, 28), std('#e8bd3f', { roughness: 0.25 }), 0, 0.095, 0);
    const rnd = seeded(41);
    // Suwiran ayam
    for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 0.12;
        addMesh(food, new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), std('#f1dcb6'),
            Math.cos(a) * r, 0.108, Math.sin(a) * r, [1, 1, 1], [0, a, Math.PI / 2]);
    }
    // Soun
    for (let i = 0; i < 5; i++) {
        const a = rnd() * Math.PI * 2;
        addMesh(food, new THREE.TorusGeometry(0.04, 0.005, 6, 14), std('#efe9d4'),
            Math.cos(a) * 0.07, 0.107, Math.sin(a) * 0.07, [1, 1, 1], [Math.PI / 2, 0, a]);
    }
    // Telur rebus, daun bawang, bawang goreng
    addMesh(food, new THREE.SphereGeometry(0.05, 12, 10), std('#fffaf0'), 0.09, 0.115, 0.06, [1, 0.7, 0.85]);
    addMesh(food, new THREE.SphereGeometry(0.025, 10, 8), std('#f2b52c'), 0.09, 0.128, 0.06, [1, 0.6, 0.85]);
    for (let i = 0; i < 7; i++) {
        addMesh(food, new THREE.CylinderGeometry(0.006, 0.006, 0.02, 6), std('#6fae55'),
            (rnd() - 0.5) * 0.2, 0.108, (rnd() - 0.5) * 0.2, [1, 1, 1], [0, rnd() * 3, Math.PI / 2]);
        addMesh(food, new THREE.SphereGeometry(0.01, 6, 5), std('#8a5a2b'),
            (rnd() - 0.5) * 0.2, 0.113, (rnd() - 0.5) * 0.2, [1.3, 0.6, 1]);
    }
}

// ---------------- GADO-GADO ----------------
function gadoGado(food) {
    const rnd = seeded(51);
    // Sayuran tertata: kentang, telur, tomat, timun, kol, tauge
    for (let i = 0; i < 4; i++) {
        addMesh(food, new THREE.BoxGeometry(0.06, 0.04, 0.06), std('#ecd698'),
            -0.14 + i * 0.03, 0.025 + (i % 2) * 0.02, 0.1 - i * 0.03, [1, 1, 1], [0, i, 0]);
    }
    addMesh(food, new THREE.SphereGeometry(0.055, 14, 10), std('#fffaf0'), 0.12, 0.04, 0.1, [1, 0.7, 0.85]);
    addMesh(food, new THREE.SphereGeometry(0.028, 10, 8), std('#f2b52c'), 0.12, 0.055, 0.1, [1, 0.7, 0.85]);
    for (let i = 0; i < 4; i++) {
        addMesh(food, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 14), std('#8fba6f'),
            0.0 + i * 0.045, 0.014 + i * 0.002, 0.16);
        addMesh(food, new THREE.CylinderGeometry(0.044, 0.044, 0.014, 14), std('#d9503f'),
            -0.12 + i * 0.04, 0.012, -0.14, [1, 1, 1], [0, 0, 0.1]);
    }
    for (let i = 0; i < 10; i++) {
        addMesh(food, new THREE.SphereGeometry(0.03, 8, 6), std('#7fb36b'),
            (rnd() - 0.5) * 0.26, 0.04 + rnd() * 0.03, -0.02 + rnd() * 0.1, [1.3, 0.35, 0.9], [0, rnd() * 3, 0]);
    }
    // Siraman bumbu kacang
    addMesh(food, new THREE.SphereGeometry(0.11, 18, 12), std('#9a6532', { roughness: 0.35 }), 0.0, 0.07, 0.0, [1.3, 0.35, 1.1]);
    for (let i = 0; i < 8; i++) {
        addMesh(food, new THREE.SphereGeometry(0.008, 6, 5), std('#d9b073'),
            (rnd() - 0.5) * 0.16, 0.098, (rnd() - 0.5) * 0.12);
    }
    // Kerupuk
    addMesh(food, new THREE.CylinderGeometry(0.09, 0.09, 0.008, 22), std('#f2dfae'), -0.02, 0.1, -0.16, [1, 1, 1], [1.1, 0, 0.2]);
}

// ---------------- PISANG EPE ----------------
function pisangEpe(food) {
    const banana = std('#f0cf63');
    const char = std('#7a4a24');
    // Dua pisang pipih dengan garis bekas bakaran
    for (let k = 0; k < 2; k++) {
        const z = -0.07 + k * 0.14;
        addMesh(food, new THREE.CylinderGeometry(0.06, 0.06, 0.28, 16), banana, 0, 0.03, z, [1, 0.35, 1], [0, 0, Math.PI / 2]);
        for (let j = 0; j < 5; j++) {
            addMesh(food, new THREE.BoxGeometry(0.012, 0.012, 0.105), char, -0.1 + j * 0.05, 0.062, z, [1, 1, 1], [0, 0.15, 0]);
        }
    }
    // Saus gula merah
    addMesh(food, new THREE.SphereGeometry(0.09, 16, 10), std('#7b4318', { roughness: 0.25 }), 0.0, 0.065, 0.0, [1.6, 0.25, 0.95]);
    // Mangkuk kecil saus
    addMesh(food, new THREE.CylinderGeometry(0.06, 0.05, 0.04, 16), std('#f7efe1', { roughness: 0.3 }), 0.17, 0.02, 0.1);
    addMesh(food, new THREE.CylinderGeometry(0.05, 0.05, 0.01, 16), std('#7b4318', { roughness: 0.25 }), 0.17, 0.04, 0.1);
}

// ---------------- COTO MAKASSAR ----------------
function cotoMakassar(food, root) {
    const bowlMat = std('#f2e6d0', { roughness: 0.3 });
    const bowl = addMesh(root, new THREE.SphereGeometry(0.2, 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        bowlMat, 0, 0.12, 0, [1, 0.6, 1]);
    bowl.material.side = THREE.DoubleSide;
    addMesh(root, new THREE.TorusGeometry(0.2, 0.011, 8, 32), std('#8a4b2a', { roughness: 0.4 }),
        0, 0.12, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    addMesh(root, new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20), bowlMat, 0, 0.005, 0);

    // Kuah cokelat berempah
    addMesh(food, new THREE.CylinderGeometry(0.185, 0.185, 0.01, 28), std('#8a5a33', { roughness: 0.3 }), 0, 0.095, 0);
    const rnd = seeded(61);
    // Potongan daging
    for (let i = 0; i < 8; i++) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 0.13;
        addMesh(food, new THREE.BoxGeometry(0.045, 0.03, 0.04), std('#5e3520'),
            Math.cos(a) * r, 0.108, Math.sin(a) * r, [1, 1, 1], [0, a, 0]);
    }
    // Taburan bawang goreng & daun seledri
    for (let i = 0; i < 10; i++) {
        addMesh(food, new THREE.SphereGeometry(0.01, 6, 5), i % 2 ? std('#8a5a2b') : std('#6fae55'),
            (rnd() - 0.5) * 0.24, 0.114, (rnd() - 0.5) * 0.24, [1.3, 0.6, 1]);
    }
    // Ketupat di sisi
    addMesh(food, new THREE.BoxGeometry(0.06, 0.06, 0.06), std('#e5efc8'), 0.2, 0.03, 0.1, [1, 1, 1], [0.5, 0.8, 0.5]);
    addMesh(food, new THREE.BoxGeometry(0.06, 0.06, 0.06), std('#e5efc8'), 0.2, 0.03, -0.02, [1, 1, 1], [0.4, 0.2, 0.6]);
}

// ---------------- RENDANG ----------------
function rendang(food) {
    const rnd = seeded(71);
    // Nasi putih
    addMesh(food, new THREE.SphereGeometry(0.1, 18, 12), std('#f6f0de'), -0.1, 0.03, 0.02, [1.2, 0.7, 1.1]);
    // Potongan rendang gelap berkilau
    const meat = std('#4f2a1b', { roughness: 0.45 });
    const meat2 = std('#6b3a22', { roughness: 0.45 });
    for (let i = 0; i < 5; i++) {
        addMesh(food, new THREE.BoxGeometry(0.075, 0.05, 0.065), i % 2 ? meat : meat2,
            0.06 + (i % 3) * 0.075 - 0.04, 0.04 + Math.floor(i / 3) * 0.04, -0.06 + (i % 2) * 0.1, [1, 1, 1], [0, i, 0.1]);
    }
    // Bumbu kental
    addMesh(food, new THREE.SphereGeometry(0.1, 14, 8), std('#5a3016', { roughness: 0.35 }), 0.1, 0.02, 0.0, [1.5, 0.2, 1.2]);
    // Daun singkong/lalapan & cabai
    for (let i = 0; i < 4; i++) {
        addMesh(food, new THREE.SphereGeometry(0.035, 10, 6), std('#5f9a4e'),
            -0.02 + i * 0.03, 0.02, 0.17, [1.4, 0.3, 0.9], [0, i, 0]);
    }
    addMesh(food, new THREE.CylinderGeometry(0.008, 0.012, 0.07, 8), std('#cc3b2e'), 0.0, 0.012, -0.17, [1, 1, 1], [0, 0, Math.PI / 2 - 0.2]);
    for (let i = 0; i < 6; i++) {
        addMesh(food, new THREE.SphereGeometry(0.008, 6, 5), std('#8a5a2b'),
            0.08 + (rnd() - 0.5) * 0.14, 0.09, (rnd() - 0.5) * 0.12, [1.3, 0.6, 1]);
    }
}

const BUILDERS = {
    'Nasi Goreng': nasiGoreng,
    'Mie Goreng': mieGoreng,
    'Sup Sayur': supSayur,
    'Sate Ayam': sateAyam,
    'Salad Buah': saladBuah,
    'Soto Ayam': sotoAyam,
    'Gado-Gado': gadoGado,
    'Pisang Epe': pisangEpe,
    'Coto Makassar': cotoMakassar,
    'Rendang': rendang
};

// Menu yang disajikan di mangkuk tidak memakai piring datar.
const BOWL_DISHES = new Set(['Sup Sayur', 'Salad Buah', 'Soto Ayam', 'Coto Makassar']);

export function createFoodModel(recipeName) {
    const root = new THREE.Group();
    root.name = `Food Model · ${recipeName}`;
    root.userData.foodName = recipeName;

    // Alas piring: makanan di mangkuk memakai piring alas yang lebih kecil.
    addPlate(root, BOWL_DISHES.has(recipeName) ? 0.25 : 0.22);

    const food = new THREE.Group();
    food.name = 'Food';
    root.add(food);
    root.userData.food = food;

    const build = BUILDERS[recipeName];
    if (build) build(food, root);
    else addMesh(food, new THREE.SphereGeometry(0.13, 18, 14), std('#d78b43'), 0, 0.06, 0, [1.25, 0.55, 1]);

    return root;
}

export function disposeFoodModel(model) {
    model.traverse(obj => {
        if (obj.isMesh) {
            obj.geometry.dispose();
            obj.material.dispose();
        }
    });
}


// =====================================================
// MODEL 3D MINUMAN (menu kombo)
// createDrinkModel(nama) → THREE.Group, alas gelas di y = 0.
//   .userData.liquid : sub-group isi minuman (skala y diperkecil saat diminum)
// =====================================================
// layers: lapisan isi dari bawah ke atas { h: tinggi, color }
const DRINK_STYLES = {
    'Es Teh': { type: 'glass', layers: [{ h: 0.15, color: '#b8651f' }], ice: true, straw: '#e05a4a' },
    'Es Jeruk': { type: 'glass', layers: [{ h: 0.15, color: '#f5a623' }], ice: true, straw: '#8bc34a', slice: '#f08a24' },
    'Es Kelapa': { type: 'glass', layers: [{ h: 0.15, color: '#eef3e4' }], ice: true, straw: '#4fa3c7', flesh: true },
    'Kopi Susu': { type: 'glass', layers: [{ h: 0.06, color: '#f1e2c6' }, { h: 0.09, color: '#5a3520' }], ice: true, straw: '#e05a4a' },
    'Es Cendol': { type: 'glass', layers: [{ h: 0.045, color: '#6b3a1e' }, { h: 0.055, color: '#6fae4f' }, { h: 0.05, color: '#f6f1e6' }], straw: '#e05a4a' },
    'Wedang Jahe': { type: 'mug', layers: [{ h: 0.09, color: '#d99a3a' }], mug: '#f5ecd9' }
};

export function createDrinkModel(name) {
    const style = DRINK_STYLES[name] || DRINK_STYLES['Es Teh'];
    const root = new THREE.Group();
    root.name = `Drink Model · ${name}`;
    root.userData.drinkName = name;

    const liquid = new THREE.Group();
    root.userData.liquid = liquid;
    root.add(liquid);

    if (style.type === 'mug') {
        const ceramic = std(style.mug, { roughness: 0.3, side: THREE.DoubleSide });
        addMesh(root, new THREE.CylinderGeometry(0.11, 0.1, 0.012, 24), ceramic, 0, 0.006);            // tatakan
        addMesh(root, new THREE.CylinderGeometry(0.07, 0.06, 0.13, 22, 1, true), ceramic, 0, 0.077);   // badan cangkir
        addMesh(root, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 22), ceramic, 0, 0.018);            // dasar
        addMesh(root, new THREE.TorusGeometry(0.04, 0.01, 8, 16, Math.PI), ceramic, 0.078, 0.08, 0, [1, 1, 1], [0, 0, -Math.PI / 2]); // telinga
        liquid.position.y = 0.03;
        let y = 0;
        for (const l of style.layers) {
            addMesh(liquid, new THREE.CylinderGeometry(0.063, 0.057, l.h, 22), std(l.color, { roughness: 0.3 }), 0, y + l.h / 2);
            y += l.h;
        }
        return root;
    }

    // gelas bening
    const glass = new THREE.MeshStandardMaterial({
        color: '#dff1f5', transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false
    });
    addMesh(root, new THREE.CylinderGeometry(0.065, 0.05, 0.2, 22), glass, 0, 0.1);
    liquid.position.y = 0.012;
    let y = 0;
    for (const l of style.layers) {
        const r1 = 0.057 - (y / 0.15) * 0.008;
        const r0 = 0.057 - ((y + l.h) / 0.15) * 0.008;
        addMesh(liquid, new THREE.CylinderGeometry(r0, r1, l.h, 22), std(l.color, { roughness: 0.3 }), 0, y + l.h / 2);
        y += l.h;
    }
    if (style.ice) {
        const ice = std('#f4fbff', { transparent: true, opacity: 0.75, roughness: 0.2 });
        [[-0.02, 0.17, 0.015, 0.3], [0.025, 0.175, -0.01, 0.8], [0.0, 0.185, 0.03, 1.2]].forEach(([x, yy, z, r]) =>
            addMesh(root, new THREE.BoxGeometry(0.04, 0.04, 0.04), ice, x, yy, z, [1, 1, 1], [r, r * 0.7, r * 0.4]));
    }
    if (style.flesh) {
        const flesh = std('#ffffff', { roughness: 0.5 });
        [[-0.025, 0.14, 0.01], [0.02, 0.15, -0.015], [0.0, 0.12, 0.025]].forEach(([x, yy, z]) =>
            addMesh(root, new THREE.SphereGeometry(0.016, 10, 8), flesh, x, yy, z, [1.3, 0.8, 1]));
    }
    if (style.slice) {
        addMesh(root, new THREE.CylinderGeometry(0.04, 0.04, 0.008, 18), std(style.slice, { roughness: 0.5 }), 0.06, 0.2, 0, [1, 1, 1], [0, 0, Math.PI / 2.3]);
    }
    if (style.straw) {
        addMesh(root, new THREE.CylinderGeometry(0.006, 0.006, 0.27, 8), std(style.straw), 0.02, 0.15, 0.0, [1, 1, 1], [0, 0, -0.18]);
    }
    return root;
}
