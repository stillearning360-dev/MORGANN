import * as THREE from 'three';

import { createCounterProps } from '../game/counterProps.js';
import { createWoodTextures, applyTextures } from '../game/textures.js';

export function createCafeInterior(scene, mat, createBox, createCylinder) {

    // KODE INTERIOR DITEMPATKAN DI SINI


// ==================================================
// 7. FINAL ROOM - FOODIE DASH COZY PASTEL
// ==================================================

// -----------------------------------------------------
// 1. MATERIAL DAN TEKSTUR
// -----------------------------------------------------

const modernWood = new THREE.MeshStandardMaterial({
    color: '#a17a55',
    roughness: 0.8
});

const teakDark = new THREE.MeshStandardMaterial({
    color: '#79543c',
    roughness: 0.85
});

const terracotta = new THREE.MeshStandardMaterial({
    color: '#bd7962',
    roughness: 0.8
});

const sageGreen = new THREE.MeshStandardMaterial({
    color: '#899b80',
    roughness: 0.85
});

const ivory = new THREE.MeshStandardMaterial({
    color: '#f5ead8',
    roughness: 0.85
});

const batikMaterial = new THREE.MeshStandardMaterial({
    color: '#b77a5b',
    roughness: 0.9
});

const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#a8dce8',
    roughness: 0.2,
    metalness: 0.1
});

const metalMaterial = new THREE.MeshStandardMaterial({
    color: '#a9aaa3',
    metalness: 0.45,
    roughness: 0.4
});

const darkMaterial = new THREE.MeshStandardMaterial({
    color: '#393632',
    roughness: 0.5
});

const leafMaterial = new THREE.MeshStandardMaterial({
    color: '#789875',
    roughness: 0.9
});

// Serat kayu nyata pada furnitur
applyTextures(modernWood, createWoodTextures(), { bumpScale: 1.4, roughness: 0.68 });
applyTextures(teakDark, createWoodTextures(), { bumpScale: 1.4, roughness: 0.72 });

// -----------------------------------------------------
// 2. TEKSTUR LANTAI KERAMIK
// -----------------------------------------------------

function createTileTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#e9dfcb';
    ctx.fillRect(0, 0, 512, 512);

    const tileSize = 128;

    for (let y = 0; y < 512; y += tileSize) {
        for (let x = 0; x < 512; x += tileSize) {
            ctx.fillStyle =
                ((x + y) / tileSize) % 2 === 0
                    ? '#eee5d4'
                    : '#e7dcc7';

            ctx.fillRect(
                x + 3,
                y + 3,
                tileSize - 6,
                tileSize - 6
            );
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 3);

    return texture;
}

// Lantai sudah memakai tegel bermotif dari textures.js (diatur di main.js)

// -----------------------------------------------------
// 3. LANTAI
// -----------------------------------------------------

createBox(
    'Floor',
    0, -0.2, 1.25,
    18, 0.4, 13.5,
    mat.floor
);

// Lis lantai
createBox(
    'Back Floor Trim',
    0, 0.02, -5.3,
    17.8, 0.08, 0.12,
    modernWood
);

createBox(
    'Left Floor Trim',
    -8.78, 0.02, 1.25,
    0.12, 0.08, 13,
    modernWood
);

createBox(
    'Right Floor Trim',
    8.78, 0.02, 1.25,
    0.12, 0.08, 13,
    modernWood
);

// -----------------------------------------------------
// 4. DINDING DAN ATAP
// -----------------------------------------------------

createBox(
    'Back Wall',
    0, 3.5, -5.5,
    18, 7, 0.3,
    mat.wall
);


    // DINDING KIRI - BUKAAN PINTU MENUJU CAFE

    // Dinding sebelum pintu
    createBox(
        'Left Wall Before Door',
        -9, 3.5, -0.5,
        0.3, 7, 10,
        mat.wall
    );

    // Dinding setelah pintu
    createBox(
        'Left Wall After Door',
        -9, 3.5, 7.35,
        0.3, 7, 1.3,
        mat.wall
    );

    // Bagian atas pintu
    createBox(
        'Left Wall Door Header',
        -9, 5.2, 5.6,
        0.3, 3.6, 2.2,
        mat.wall
    );

createBox(
    'Right Wall',
    9, 3.5, 1.25,
    0.3, 7, 13.5,
    mat.wall
);

// ========================================
// DINDING DEPAN DAPUR - PENYESUAIAN AKHIR
// ========================================

// Dinding kiri jendela
createBox(
    'Front Wall Left Window Section',
    -6.2625, 3.5, 7.78,
    5.475, 7, 0.3,
    mat.wall
);

// Dinding kanan jendela
createBox(
    'Front Wall Right Window Section',
    6.2625, 3.5, 7.78,
    5.475, 7, 0.3,
    mat.wall
);

// Dinding bawah jendela
createBox(
    'Front Wall Below Window',
    0, 0.3875, 7.78,
    7.05, 0.775, 0.3,
    mat.wall
);

// Dinding atas jendela
createBox(
    'Front Wall Above Window',
    0, 6.0125, 7.78,
    7.05, 1.975, 0.3,
    mat.wall
);

// Atap
createBox(
    'Kitchen Ceiling',
    0, 7.1, 1.25,
    18, 0.3, 13.5,
    mat.cream
);

// Lis atas dinding
createBox(
    'Back Wall Crown Trim',
    0, 6.85, -5.28,
    17.8, 0.12, 0.12,
    modernWood
);

// -----------------------------------------------------
// 5. JENDELA DEPAN
// -----------------------------------------------------

createBox(
    'Front Window Glass',
    0, 2.9, 7.84,
    6.8, 4, 0.04,
    glassMaterial
);
// Pantulan cahaya matahari pada kaca jendela
const windowReflectionMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0,
    emissive: '#fff2c2',
    emissiveIntensity: 0.18
});

const windowReflectionSoftMaterial = new THREE.MeshStandardMaterial({
    color: '#fffaf0',
    transparent: true,
    opacity: 0.08,
    roughness: 0.05,
    metalness: 0,
    emissive: '#fff7dc',
    emissiveIntensity: 0.1
});

const sunReflection1 = createBox(
    'Window Sun Reflection 1',
    -1.35, 3.55, 7.83,
    0.95, 2.4, 0.01,
    windowReflectionMaterial
);
sunReflection1.rotation.z = -0.18;

const sunReflection2 = createBox(
    'Window Sun Reflection 2',
    0.85, 2.95, 7.83,
    0.55, 1.8, 0.01,
    windowReflectionSoftMaterial
);
sunReflection2.rotation.z = -0.16;



createBox(
    'Window Top Frame',
    0, 4.95, 7.78,
    7, 0.15, 0.18,
    teakDark
);

createBox(
    'Window Bottom Frame',
    0, 0.85, 7.78,
    7, 0.15, 0.18,
    teakDark
);

createBox(
    'Window Left Frame',
    -3.45, 2.9, 7.78,
    0.15, 4.2, 0.18,
    teakDark
);

createBox(
    'Window Right Frame',
    3.45, 2.9, 7.78,
    0.15, 4.2, 0.18,
    teakDark
);

createBox(
    'Window Center Frame',
    0, 2.9, 7.75,
    0.12, 4, 0.2,
    teakDark
);

// -----------------------------------------------------
// 6. KABINET BAWAH
// -----------------------------------------------------

createBox(
    'Lower Cabinet',
    0, 0.55, -4.5,
    9, 1, 1.3,
    modernWood
);

createBox(
    'Lower Counter',
    0, 1.08, -4.5,
    9.3, 0.16, 1.5,
    ivory
);

for (let i = 0; i < 6; i++) {
    const x = -3.75 + i * 1.5;

    createBox(
        'Cabinet Door',
        x, 0.55, -3.82,
        1.35, 0.8, 0.08,
        terracotta
    );

    createBox(
        'Cabinet Inner Panel',
        x, 0.55, -3.765,
        1.1, 0.58, 0.025,
        mat.pink
    );

    createCylinder(
        'Cabinet Handle',
        x + 0.45, 0.55, -3.72,
        0.045, 0.12,
        metalMaterial
    );
}

// -----------------------------------------------------
// 7. KABINET ATAS MODERN
// -----------------------------------------------------

for (let i = 0; i < 4; i++) {
    const x = -3 + i * 2;

    createBox(
        'Upper Cabinet',
        x, 4.3, -5,
        1.8, 1.5, 0.8,
        sageGreen
    );

    createBox(
        'Upper Cabinet Door',
        x, 4.3, -4.57,
        1.65, 1.35, 0.08,
        ivory
    );

    createBox(
        'Upper Cabinet Detail',
        x, 4.3, -4.515,
        1.45, 1.15, 0.025,
        mat.cream
    );

    createCylinder(
        'Upper Cabinet Handle',
        x + 0.6, 4.3, -4.48,
        0.045, 0.1,
        metalMaterial
    );
}

// -----------------------------------------------------
// 8. BACKSPLASH MODERN NUSANTARA
// -----------------------------------------------------

createBox(
    'Kitchen Backsplash',
    0, 2.05, -5.29,
    9.1, 1.65, 0.06,
    ivory
);

// Panel motif kawung pada satu bagian backsplash
createBox(
    'Kawung Accent Panel',
    2.7, 2.05, -5.20,
    2.1, 1.15, 0.04,
    batikMaterial
);

const kawungCream = new THREE.MeshStandardMaterial({
    color: '#f1dfbd',
    roughness: 0.9
});

for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
        const x = 2.05 + col * 0.43;
        const y = 1.67 + row * 0.36;

        const motif = new THREE.Mesh(
            new THREE.CircleGeometry(0.12, 4),
            kawungCream
        );

        motif.position.set(x, y, -5.17);
        motif.rotation.z = Math.PI / 4;
        scene.add(motif);
    }
}

// -----------------------------------------------------
// 9. KOMPOR DAN OVEN
// -----------------------------------------------------

createBox(
    'Oven Body',
    0, 0.55, -4.35,
    1.5, 1.05, 1,
    mat.cream
);

createBox(
    'Oven Window',
    0, 0.52, -3.78,
    1.1, 0.58, 0.08,
    darkMaterial
);

createBox(
    'Oven Glass',
    0, 0.52, -3.73,
    0.85, 0.4, 0.04,
    metalMaterial
);

createBox(
    'Stove Top',
    0, 1.15, -4.35,
    1.7, 0.15, 1.2,
    darkMaterial
);

// Empat tungku kompor dengan ring cekung dan dudukan panci
const burnerOuter = new THREE.MeshStandardMaterial({ color: '#77766f', metalness: 0.62, roughness: 0.38 });
const burnerInner = new THREE.MeshStandardMaterial({ color: '#292a27', metalness: 0.35, roughness: 0.55 });
const burnerCap = new THREE.MeshStandardMaterial({ color: '#555650', metalness: 0.58, roughness: 0.42 });
for (const x of [-0.5, 0.5]) {
    for (const z of [-4.7, -4.05]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 32), burnerOuter);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 1.265, z);
        ring.castShadow = true;
        scene.add(ring);

        const center = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.035, 32), burnerInner);
        center.position.set(x, 1.255, z);
        scene.add(center);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.105, 0.035, 24), burnerCap);
        cap.position.set(x, 1.29, z);
        cap.castShadow = true;
        scene.add(cap);

        // Tiga penyangga kecil di sekeliling setiap tungku
        for (let a = 0; a < 3; a++) {
            const angle = a * Math.PI * 2 / 3;
            const support = createBox('Burner Pan Support', x + Math.cos(angle) * 0.19, 1.34, z + Math.sin(angle) * 0.19, 0.22, 0.045, 0.055, darkMaterial);
            support.rotation.y = -angle;
        }
    }
}

for (const x of [-0.45, 0, 0.45]) {
    createCylinder(
        'Oven Knob',
        x, 0.95, -3.8,
        0.09, 0.08,
        metalMaterial
    );
}

// -----------------------------------------------------
// 10. KULKAS - DUA PINTU, BAGIAN BAWAH BERONGGA
// -----------------------------------------------------
// Badan kulkas dibuat dari panel (bukan balok padat) sehingga rongga bawah
// benar-benar kosong dan terlihat isinya saat pintu dibuka. Pintu menempel
// rapat di muka badan. Nama 'Fridge Door' dan 'Fridge Handle' dipertahankan
// karena main.js memakainya untuk animasi pintu.

const fridgeShell = new THREE.MeshStandardMaterial({ color: '#d9e6d8', roughness: 0.55, metalness: 0.08 });
const fridgeDoorMat = new THREE.MeshStandardMaterial({ color: '#e6efe2', roughness: 0.42, metalness: 0.12 });
const fridgeInner = new THREE.MeshStandardMaterial({ color: '#f2f6f1', roughness: 0.5 });
const fridgeChrome = new THREE.MeshStandardMaterial({ color: '#c9cdca', metalness: 0.85, roughness: 0.22 });
const fridgeGasket = new THREE.MeshStandardMaterial({ color: '#2f2d2a', roughness: 0.7 });
const fridgeShelfGlass = new THREE.MeshStandardMaterial({
    color: '#cfe9ea', roughness: 0.1, transparent: true, opacity: 0.5
});

// Badan luar: x 4.1–5.9, z -5.3 … -3.7, y 0.2–3.6 (di atas kaki/plinth).
createBox('Refrigerator', 5, 1.9, -5.25, 1.8, 3.4, 0.1, fridgeShell);             // punggung
createBox('Fridge Side Left', 4.15, 1.9, -4.5, 0.1, 3.4, 1.6, fridgeShell);
createBox('Fridge Side Right', 5.85, 1.9, -4.5, 0.1, 3.4, 1.6, fridgeShell);
createBox('Fridge Top', 5, 3.55, -4.5, 1.8, 0.1, 1.6, fridgeShell);
createBox('Fridge Divider', 5, 1.95, -4.5, 1.6, 0.1, 1.5, fridgeShell);           // sekat freezer/kulkas
createBox('Freezer Block', 5, 2.75, -4.5, 1.6, 1.5, 1.5, fridgeShell);            // freezer padat
createBox('Fridge Floor', 5, 0.25, -4.5, 1.6, 0.1, 1.5, fridgeShell);             // dasar rongga

// Kaki / plinth gelap agak masuk ke dalam (kesan kick-plate).
createBox('Fridge Bottom Plinth', 5, 0.1, -4.5, 1.7, 0.2, 1.4, darkMaterial);

// Lapisan dalam rongga bawah (x 4.2–5.8, y 0.3–1.9, z -5.2 … -3.7).
createBox('Fridge Liner Back', 5, 1.1, -5.195, 1.6, 1.6, 0.01, fridgeInner);
createBox('Fridge Liner Left', 4.205, 1.1, -4.45, 0.01, 1.6, 1.5, fridgeInner);
createBox('Fridge Liner Right', 5.795, 1.1, -4.45, 0.01, 1.6, 1.5, fridgeInner);
createBox('Fridge Liner Ceiling', 5, 1.895, -4.45, 1.6, 0.01, 1.5, fridgeInner);
createBox('Fridge Liner Floor', 5, 0.305, -4.45, 1.6, 0.01, 1.5, fridgeInner);

// Rak kaca di dalam kulkas bawah.
for (const y of [0.9, 1.5]) {
    createBox('Fridge Glass Shelf', 5, y, -4.45, 1.58, 0.03, 1.46, fridgeShelfGlass);
    createBox('Fridge Shelf Rail', 5, y + 0.02, -3.74, 1.58, 0.05, 0.02, fridgeChrome);
}

// Lampu dalam kulkas: menyala saat pintu terbuka (diatur main.js).
const fridgeLamp = createBox('Fridge Interior Lamp', 5, 1.87, -4.3, 0.9, 0.025, 0.14,
    new THREE.MeshStandardMaterial({ color: '#fff6df', emissive: '#fff1c9', emissiveIntensity: 0.15 }));
fridgeLamp.castShadow = false;

// Pintu: menempel di muka badan (muka badan z = -3.70, tebal pintu 0.1).
createBox('Freezer Door', 5, 2.78, -3.65, 1.7, 1.6, 0.1, fridgeDoorMat);
createBox('Fridge Door', 5, 1.05, -3.65, 1.7, 1.66, 0.1, fridgeDoorMat);

// Celah gelap antara pintu freezer dan pintu bawah.
createBox('Fridge Door Seam', 5, 1.93, -3.69, 1.74, 0.09, 0.03, fridgeGasket);

// Aksen: strip krom di tepi atas pintu freezer & tepi bawah pintu kulkas.
createBox('Freezer Door Top Trim', 5, 3.585, -3.65, 1.7, 0.03, 0.105, fridgeChrome);
createBox('Fridge Door Bottom Trim', 5, 0.225, -3.65, 1.7, 0.03, 0.105, fridgeChrome);

// Panel suhu digital kecil di pintu freezer.
createBox('Fridge Display Panel', 4.62, 3.25, -3.595, 0.32, 0.14, 0.012, fridgeGasket);
createBox('Fridge Display Glow', 4.62, 3.25, -3.587, 0.24, 0.07, 0.006,
    new THREE.MeshStandardMaterial({ color: '#9fe3b5', emissive: '#6fd29a', emissiveIntensity: 0.9 }));

// Magnet kulkas & catatan kecil di pintu freezer (suasana dapur rumahan).
createBox('Fridge Note', 4.55, 2.55, -3.597, 0.3, 0.38, 0.008,
    new THREE.MeshStandardMaterial({ color: '#fff7dd', roughness: 0.9 }));
createBox('Fridge Magnet Red', 4.55, 2.7, -3.59, 0.07, 0.07, 0.02,
    new THREE.MeshStandardMaterial({ color: '#c8533f', roughness: 0.5 }));
createBox('Fridge Magnet Yellow', 4.93, 2.35, -3.59, 0.09, 0.09, 0.02,
    new THREE.MeshStandardMaterial({ color: '#e5b94a', roughness: 0.5 }));
createBox('Fridge Magnet Green', 4.78, 2.85, -3.59, 0.08, 0.08, 0.02,
    new THREE.MeshStandardMaterial({ color: '#5f8f56', roughness: 0.5 }));

// Gagang vertikal krom dengan dua penyangga. Dibuat sebagai Group bernama
// 'Fridge Handle' agar main.js bisa memindahkannya ke engsel pintu.
function createFridgeHandle(name, x, y, length) {
    const handle = new THREE.Group();
    handle.name = name;
    handle.position.set(x, y, -3.545);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, length, 14), fridgeChrome);
    bar.castShadow = true;
    handle.add(bar);

    for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), fridgeChrome);
        post.position.set(0, side * (length / 2 - 0.07), -0.04);
        post.castShadow = true;
        handle.add(post);
    }
    scene.add(handle);
    return handle;
}

createFridgeHandle('Freezer Handle', 5.62, 2.45, 0.8);
createFridgeHandle('Fridge Handle', 5.62, 1.4, 0.8);

// -----------------------------------------------------
// 11. MEJA ISLAND MARBLE
// -----------------------------------------------------

createBox(
    'Kitchen Island',
    0, 0.5, 0.5,
    3.9, 1, 2.05,
    sageGreen
);

createBox(
    'Kitchen Table Top',
    0, 1.08, 0.5,
    4.15, 0.14, 2.28,
    ivory
);

createBox(
    'Island Wood Accent',
    0, 0.48, 1.62,
    3.45, 0.07, 0.035,
    teakDark
);

for (let i = 0; i < 3; i++) {
    const x = -1.15 + i * 1.15;

    createBox(
        'Island Drawer',
        x, 0.65, 1.62,
        1.0, 0.35, 0.08,
        terracotta
    );

    createBox(
        'Drawer Handle',
        x, 0.65, 1.69,
        0.3, 0.06, 0.05,
        metalMaterial
    );
}

// -----------------------------------------------------
// 12. SUDUT REMPAH NUSANTARA
// -----------------------------------------------------

createBox(
    'Spice Display Tray',
    3.1, 1.2, -4,
    2.1, 0.12, 0.8,
    teakDark
);

const spiceColors = [
    '#d4a044',
    '#bd6545',
    '#8e9b62',
    '#b67d45'
];

const spiceNames = [
    'Turmeric',
    'Chili',
    'Herbs',
    'Ginger'
];

for (let i = 0; i < 4; i++) {
    const x = 2.35 + i * 0.48;

    const spiceMaterial = new THREE.MeshStandardMaterial({
        color: spiceColors[i],
        roughness: 0.8
    });

    createCylinder(
        spiceNames[i] + ' Jar',
        x, 1.43, -4,
        0.16, 0.35,
        spiceMaterial
    );

    createCylinder(
        spiceNames[i] + ' Jar Lid',
        x, 1.63, -4,
        0.17, 0.055,
        teakDark
    );
}

// Cobek batu dengan cekungan nyata dan ulekan membulat
const stoneMaterial = new THREE.MeshStandardMaterial({ color: '#aaa69a', roughness: 0.92 });
const mortarProfile = [
    new THREE.Vector2(0.17, 0), new THREE.Vector2(0.24, 0.025),
    new THREE.Vector2(0.30, 0.12), new THREE.Vector2(0.32, 0.30),
    new THREE.Vector2(0.29, 0.36), new THREE.Vector2(0.245, 0.36),
    new THREE.Vector2(0.22, 0.29), new THREE.Vector2(0.18, 0.18),
    new THREE.Vector2(0.11, 0.13), new THREE.Vector2(0.025, 0.13),
    new THREE.Vector2(0, 0.13)
];
const mortar = new THREE.Mesh(new THREE.LatheGeometry(mortarProfile, 40), stoneMaterial);
mortar.position.set(-3.1, 1.17, -4);
mortar.castShadow = true;
mortar.receiveShadow = true;
scene.add(mortar);
const mortarLip = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.025, 10, 40), stoneMaterial);
mortarLip.rotation.x = Math.PI / 2;
mortarLip.position.set(-3.1, 1.51, -4);
scene.add(mortarLip);
const pestleProfile = [
    new THREE.Vector2(0, 0), new THREE.Vector2(0.055, 0.025),
    new THREE.Vector2(0.07, 0.09), new THREE.Vector2(0.052, 0.36),
    new THREE.Vector2(0.075, 0.43), new THREE.Vector2(0.055, 0.48),
    new THREE.Vector2(0, 0.49)
];
const pestle = new THREE.Mesh(new THREE.LatheGeometry(pestleProfile, 24), stoneMaterial);
pestle.position.set(-3.02, 1.31, -4.02);
pestle.rotation.z = -0.28;
pestle.castShadow = true;
scene.add(pestle);

// -----------------------------------------------------
// 13. RAK BUMBU DAN ALAT MASAK
// -----------------------------------------------------
// ==========================================
// RAK DAN WADAH BUMBU NUSANTARA
// ==========================================

const spiceShelfWood = new THREE.MeshStandardMaterial({
    color: '#79543c',
    roughness: 0.85
});

const spiceJarColors = [
    '#e4ad42', // Kunyit
    '#c96345', // Cabai
    '#8e9d69', // Daun rempah
    '#b77b43', // Jahe
    '#d5a34c'  // Ketumbar
];

// Rak kayu
createBox(
    'Spice Shelf',
    8.62, 3.1, 0.5,
    0.42, 0.14, 2.8,
    spiceShelfWood
);

// Penyangga rak
for (const z of [-0.65, 1.65]) {
    createBox(
        'Spice Shelf Bracket',
        8.78, 2.94, z,
        0.12, 0.3, 0.12,
        spiceShelfWood
    );
}

// Lima wadah bumbu
for (let i = 0; i < 5; i++) {
    const z = -0.5 + i * 0.5;

    const jarMaterial = new THREE.MeshStandardMaterial({
        color: spiceJarColors[i],
        roughness: 0.45
    });

    // Badan wadah
    createCylinder(
        'Nusantara Spice Jar',
        8.48, 3.34, z,
        0.13, 0.32,
        jarMaterial
    );

    // Tutup kayu
    createCylinder(
        'Spice Jar Wooden Lid',
        8.48, 3.51, z,
        0.135, 0.06,
        spiceShelfWood
    );
}

// ==============================================
// RAK GANTUNG ALAT MASAK - TERPASANG PADA DINDING
// ==============================================

const handleMaterial = new THREE.MeshStandardMaterial({
    color: '#98633f',
    roughness: 0.75
});

const steelMaterial = new THREE.MeshStandardMaterial({
    color: '#c4c5bf',
    metalness: 0.55,
    roughness: 0.3
});

// Batang logam horizontal untuk menggantung alat masak
const utensilRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.15, 24),
    steelMaterial
);
utensilRail.rotation.x = Math.PI / 2;
utensilRail.position.set(8.55, 2.28, 3.4);
utensilRail.castShadow = true;
scene.add(utensilRail);

// Dudukan batang di kedua ujung
for (const z of [2.32, 4.48]) {
    createBox(
        'Utensil Rail Wall Mount',
        8.72, 2.28, z,
        0.12, 0.22, 0.12,
        teakDark
    );
}

// Bentuk kepala spatula/sendok nasi pipih
function makeUtensilHead(z, type) {
    if (type === 'spatula' || type === 'rice') {
        const shape = new THREE.Shape();
        shape.moveTo(-0.07, 0);
        shape.quadraticCurveTo(-0.13, -0.02, -0.12, -0.09);
        shape.lineTo(-0.09, -0.24);
        shape.quadraticCurveTo(0, -0.29, 0.09, -0.24);
        shape.lineTo(0.12, -0.09);
        shape.quadraticCurveTo(0.13, -0.02, 0.07, 0);
        shape.closePath();

        const geometry = new THREE.ExtrudeGeometry(shape, {
            depth: 0.045,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: 0.012,
            bevelThickness: 0.012
        });
        geometry.rotateY(Math.PI / 2);

        const head = new THREE.Mesh(geometry, steelMaterial);
        head.position.set(8.48, 1.48, z);
        head.castShadow = true;
        scene.add(head);
    } else {
        // Sendok sayur: mangkuk oval dengan bibir logam
        const bowl = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 32, 24),
            steelMaterial
        );
        bowl.scale.set(0.42, 0.58, 1);
        bowl.position.set(8.48, 1.39, z);
        bowl.castShadow = true;
        scene.add(bowl);

        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.115, 0.012, 8, 28),
            steelMaterial
        );
        rim.rotation.y = Math.PI / 2;
        rim.position.set(8.46, 1.39, z);
        scene.add(rim);
    }
}

// Empat pengait kecil dan alat masak
const toolPositions = [2.7, 3.2, 3.7, 4.2];
const toolTypes = ['spatula', 'ladle', 'spatula', 'rice'];

for (let i = 0; i < toolPositions.length; i++) {
    const z = toolPositions[i];

    const hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.014, 8, 20),
        steelMaterial
    );
    hook.rotation.y = Math.PI / 2;
    hook.position.set(8.51, 2.13, z);
    scene.add(hook);

    // Gagang kayu bertemu dengan pengait, tidak menggantung di udara
    createCylinder(
        'Wooden Cooking Handle',
        8.53, 1.82, z,
        0.038, 0.62,
        handleMaterial
    );

    createCylinder(
        'Metal Handle Connector',
        8.50, 1.49, z,
        0.047, 0.075,
        steelMaterial
    );

    makeUtensilHead(z, toolTypes[i]);
}


// -----------------------------------------------------
// 14. PANEL KAYU DAN DEKORASI
// -----------------------------------------------------

createBox(
    'Teak Wall Panel',
    -8.65, 3.35, 0,
    0.08, 3.2, 3.9,
    modernWood
);

for (let i = 0; i < 7; i++) {
    createBox(
        'Wall Wood Slat',
        -8.58, 3.35,
        -1.65 + i * 0.55,
        0.06, 3.2, 0.075,
        teakDark
    );
}

// Poster kuliner
createBox(
    'Food Poster Frame',
    8.78, 4.25, -0.7,
    0.12, 1.25, 1,
    teakDark
);

createBox(
    'Food Poster Background',
    8.69, 4.25, -0.7,
    0.04, 1.08, 0.83,
    ivory
);

// Piring ilustrasi
const posterPlate = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 32),
    mat.white
);

posterPlate.rotation.y = Math.PI / 2;
posterPlate.position.set(8.65, 4.25, -0.7);
scene.add(posterPlate);

// Ilustrasi makanan
const posterFood = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 20, 20),
    terracotta
);

posterFood.position.set(8.61, 4.27, -0.7);
scene.add(posterFood);

// -----------------------------------------------------
// 15. JAM DINDING
// -----------------------------------------------------

const clockBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.1, 32),
    ivory
);

clockBody.rotation.z = Math.PI / 2;
clockBody.position.set(8.72, 5.15, -2.5);
scene.add(clockBody);

// -----------------------------------------------------
// 16. LAMPU GANTUNG MODERN ANYAMAN
// -----------------------------------------------------

const rattanMaterial = new THREE.MeshStandardMaterial({
    color: '#c49a68',
    roughness: 0.95
});

for (const x of [-3, 0, 3]) {

    // Kabel dibuat sedikit lebih panjang agar lampu tidak terlalu dekat plafon.
    createCylinder(
        'Lamp Cable',
        x, 5.8, 0,
        0.025, 1.65,
        teakDark
    );

    const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 24, 24),
        mat.yellow
    );

    lamp.position.set(x, 4.95, 0);
    scene.add(lamp);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.018, 8, 32),
        rattanMaterial
    );

    ring.position.set(x, 4.95, 0);
    scene.add(ring);

    const light = new THREE.PointLight('#ffe6ad', 5, 7);
    light.position.set(x, 4.72, 0);
    scene.add(light);
}

// -----------------------------------------------------
// 17. TANAMAN TROPIS
// -----------------------------------------------------

function addPlant(x, y, z, potSize = 0.3) {
    const potHeight = potSize * 1.85;
    const potProfile = [
        new THREE.Vector2(potSize * 0.62, 0),
        new THREE.Vector2(potSize * 0.74, potHeight * 0.035),
        new THREE.Vector2(potSize * 0.86, potHeight * 0.22),
        new THREE.Vector2(potSize * 0.98, potHeight * 0.84),
        new THREE.Vector2(potSize * 1.02, potHeight * 0.94),
        new THREE.Vector2(potSize * 0.94, potHeight),
        new THREE.Vector2(potSize * 0.78, potHeight * 0.985)
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 48), terracotta);
    pot.position.set(x, y - potHeight / 2, z);
    pot.castShadow = true;
    pot.receiveShadow = true;
    scene.add(pot);

    // Bibir pot berlapis, garis dekoratif, dan tanah gelap di dalam pot.
    const potTop = y + potHeight * 0.43;
    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(potSize * 0.96, potSize * 0.065, 12, 48),
        terracotta
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, potTop, z);
    rim.castShadow = true;
    scene.add(rim);

    const potBand = new THREE.Mesh(
        new THREE.TorusGeometry(potSize * 0.84, potSize * 0.018, 8, 40),
        teakDark
    );
    potBand.rotation.x = Math.PI / 2;
    potBand.position.set(x, y - potHeight * 0.23, z);
    scene.add(potBand);

    const soil = new THREE.Mesh(
        new THREE.CircleGeometry(potSize * 0.84, 40),
        new THREE.MeshStandardMaterial({ color: '#49382b', roughness: 1 })
    );
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(x, potTop - potSize * 0.055, z);
    scene.add(soil);

    const stemBase = potTop + potSize * 0.04;
    const stemMaterial = new THREE.MeshStandardMaterial({ color: '#526c43', roughness: 0.92 });
    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(potSize * 0.045, potSize * 0.075, potSize * 0.9, 14),
        stemMaterial
    );
    stem.position.set(x, stemBase + potSize * 0.36, z);
    stem.castShadow = true;
    scene.add(stem);

    const leafMaterials = [
        new THREE.MeshStandardMaterial({ color: '#456f43', roughness: 0.88, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: '#5b844c', roughness: 0.88, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: '#71945b', roughness: 0.9, side: THREE.DoubleSide })
    ];
    const veinMaterial = new THREE.MeshStandardMaterial({ color: '#9db57b', roughness: 0.9 });

    // Mesh daun melengkung: pangkal lebar, ujung meruncing, dan permukaan sedikit cekung.
    function makeLeaf(length, width, material, bend) {
        const rows = 18;
        const cols = 8;
        const positions = [];
        const indices = [];
        const uvs = [];

        for (let r = 0; r <= rows; r++) {
            const t = r / rows;
            const halfWidth = Math.sin(Math.PI * Math.pow(t, 0.82)) * width * 0.5 * (1 - 0.18 * t);
            for (let c = 0; c <= cols; c++) {
                const s = (c / cols) * 2 - 1;
                const px = s * halfWidth;
                const py = t * length;
                const pz = Math.sin(Math.PI * t) * (1 - s * s) * width * 0.11 + bend * t * t;
                positions.push(px, py, pz);
                uvs.push(c / cols, t);
            }
        }

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const a = r * (cols + 1) + c;
                const b = a + cols + 1;
                indices.push(a, b, a + 1, b, b + 1, a + 1);
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        const leaf = new THREE.Mesh(geometry, material);
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        return leaf;
    }

    const leafCount = potSize > 0.2 ? 9 : 7;
    for (let i = 0; i < leafCount; i++) {
        const angle = (i / leafCount) * Math.PI * 2 + 0.18;
        const length = potSize * (2.05 + (i % 4) * 0.18);
        const width = potSize * (0.72 + (i % 3) * 0.08);
        const leafGroup = new THREE.Group();
        leafGroup.add(makeLeaf(length, width, leafMaterials[i % leafMaterials.length], potSize * 0.22));

        const veinCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.015, 0.012),
            new THREE.Vector3(0, length * 0.28, width * 0.065),
            new THREE.Vector3(0, length * 0.62, width * 0.075),
            new THREE.Vector3(0, length * 0.91, potSize * 0.025)
        ]);
        const vein = new THREE.Mesh(
            new THREE.TubeGeometry(veinCurve, 18, potSize * 0.014, 6, false),
            veinMaterial
        );
        leafGroup.add(vein);

        leafGroup.position.set(
            x + Math.cos(angle) * potSize * 0.08,
            stemBase + potSize * 0.12,
            z + Math.sin(angle) * potSize * 0.08
        );
        leafGroup.rotation.y = -angle;
        leafGroup.rotation.z = -0.30 + (i % 3) * 0.19;
        leafGroup.rotation.x = Math.sin(angle) * 0.22;
        scene.add(leafGroup);
    }
}
addPlant(7.7, 0.23, 5.7, 0.25);
addPlant(-1.65, 1.27, -0.24, 0.13);


// -----------------------------------------------------
// DETAIL PASS: MODERN COZY KITCHEN + 30% NUSANTARA
// -----------------------------------------------------

// LED warm-white di bawah kabinet atas
const ledMaterial = new THREE.MeshStandardMaterial({
    color: '#ffe2a8',
    emissive: '#ffc978',
    emissiveIntensity: 1.15,
    roughness: 0.35
});
createBox('Warm Under Cabinet LED', 0, 3.48, -4.48, 7.9, 0.035, 0.055, ledMaterial);

const underCabinetLight = new THREE.PointLight('#ffe0ad', 6, 7, 2);
underCabinetLight.position.set(-0.5, 3.35, -3.9);
scene.add(underCabinetLight);

// Detail lis kabinet dan kaki kabinet
for (let i = 0; i < 6; i++) {
    const x = -3.75 + i * 1.5;
    createBox('Cabinet Door Fine Trim', x, 0.55, -3.715, 1.16, 0.025, 0.025, teakDark);
    createBox('Cabinet Toe Kick', x, 0.08, -3.95, 1.42, 0.12, 0.12, teakDark);
}

// Talenan, tomat, cabai, bawang, pisau, dan mangkuk buah di meja island.
createCounterProps(scene);

// Panci stainless steel dipusatkan tepat di atas tungku kiri-belakang
const potMaterial = new THREE.MeshStandardMaterial({ color: '#555e5d', metalness: 0.68, roughness: 0.32 });
const potHighlight = new THREE.MeshStandardMaterial({ color: '#c6cbc5', metalness: 0.78, roughness: 0.24 });
const potX = -0.5;
const potZ = -4.7;
const potBaseY = 1.365;
const potProfile = [
    new THREE.Vector2(0.17, 0),
    new THREE.Vector2(0.225, 0.025),
    new THREE.Vector2(0.255, 0.09),
    new THREE.Vector2(0.255, 0.31),
    new THREE.Vector2(0.235, 0.36),
    new THREE.Vector2(0.205, 0.37)
];
const potBody = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 48), potMaterial);
potBody.position.set(potX, potBaseY, potZ);
potBody.castShadow = true;
potBody.receiveShadow = true;
scene.add(potBody);

const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.022, 12, 48), potHighlight);
potRim.rotation.x = Math.PI / 2;
potRim.position.set(potX, potBaseY + 0.37, potZ);
potRim.castShadow = true;
scene.add(potRim);

const potLid = new THREE.Mesh(
    new THREE.SphereGeometry(0.222, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    potHighlight
);
potLid.scale.y = 0.30;
potLid.position.set(potX, potBaseY + 0.375, potZ);
potLid.castShadow = true;
scene.add(potLid);

const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 14), darkMaterial);
lidKnob.scale.set(1, 0.78, 1);
lidKnob.position.set(potX, potBaseY + 0.445, potZ);
scene.add(lidKnob);

// Dua gagang pendek simetris, sejajar dengan sisi panci
for (const side of [-1, 1]) {
    const handleBase = createBox(
        'Pot Handle Mount',
        potX + side * 0.245, potBaseY + 0.245, potZ,
        0.09, 0.075, 0.10, potHighlight
    );
    const handle = createBox(
        'Pot Side Handle',
        potX + side * 0.34, potBaseY + 0.245, potZ,
        0.16, 0.065, 0.085, darkMaterial
    );
    handle.rotation.z = side * -0.06;
}

// Pisau dan blok pisau pada counter
createBox('Knife Block', 2.0, 1.34, -4.55, 0.42, 0.42, 0.35, teakDark);
for (let i = 0; i < 3; i++) {
    const blade = createBox('Knife Blade', 1.88 + i * 0.12, 1.68, -4.55, 0.035, 0.34, 0.018, metalMaterial);
    blade.rotation.z = -0.08;
    createBox('Knife Handle', 1.88 + i * 0.12, 1.88, -4.55, 0.055, 0.12, 0.045, modernWood);
}

// Detail aksen anyaman pada satu panel dinding, motif geometris halus
const wovenMaterial = new THREE.MeshStandardMaterial({ color: '#c69b70', roughness: 0.95 });
createBox('Woven Accent Backing', -6.85, 3.45, -5.28, 1.25, 1.55, 0.045, teakDark);
createBox('Woven Accent Inner', -6.85, 3.45, -5.235, 1.12, 1.42, 0.025, wovenMaterial);
for (let i = 0; i < 7; i++) {
    createBox('Woven Vertical Strand', -7.34 + i * 0.16, 3.45, -5.205, 0.025, 1.35, 0.018, ivory);
}
for (let i = 0; i < 8; i++) {
    createBox('Woven Horizontal Strand', -6.85, 2.84 + i * 0.17, -5.19, 1.05, 0.022, 0.018, ivory);
}

// Hiasan kecil motif kawung pada island front
for (let i = 0; i < 3; i++) {
    const motif = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 4),
        kawungCream
    );
    motif.position.set(-0.75 + i * 0.75, 0.48, 1.68);
    motif.rotation.z = Math.PI / 4;
    scene.add(motif);
}

// Bingkai resep kecil untuk mengisi bidang dinding tanpa membuatnya ramai
const recipeFrameWood = new THREE.MeshStandardMaterial({ color: '#76513a', roughness: 0.82 });
const recipePaper = new THREE.MeshStandardMaterial({ color: '#f1e4c9', roughness: 0.95 });
createBox('Recipe Frame Outer', 8.72, 4.15, 2.45, 0.10, 0.82, 0.62, recipeFrameWood);
createBox('Recipe Frame Paper', 8.66, 4.15, 2.45, 0.025, 0.68, 0.48, recipePaper);
createBox('Recipe Card Accent Top', 8.635, 4.36, 2.45, 0.018, 0.035, 0.30, terracotta);
for (let i = 0; i < 3; i++) {
    createBox('Recipe Card Text Line', 8.63, 4.22 - i * 0.12, 2.45, 0.018, 0.018, 0.27 - i * 0.035, teakDark);
}

// Detail lampu: glow lembut di bawah pendant
for (const x of [-3, 0, 3]) {
    const glow = new THREE.PointLight('#ffe5b5', 2.8, 3.5, 2);
    glow.position.set(x, 4.3, 0);
    scene.add(glow);
}


// -----------------------------------------------------
// PREMIUM FINISH PASS: DETAIL GEOMETRI, MATERIAL, DAN INTERIOR
// -----------------------------------------------------

// Serat kayu halus procedural untuk aksen kayu dan kabinet.
function makeFineWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#a47b56';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 170; i++) {
        const y = Math.random() * 512;
        const alpha = 0.035 + Math.random() * 0.08;
        ctx.strokeStyle = `rgba(70,42,25,${alpha})`;
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(130, y - 5 - Math.random() * 9, 340, y + 5, 512, y - 2);
        ctx.stroke();
    }

    for (let i = 0; i < 14; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.strokeStyle = 'rgba(75,45,28,0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y, 8 + Math.random() * 9, 3 + Math.random() * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1.4, 1);
    return texture;
}
const premiumWoodTexture = makeFineWoodTexture();
const premiumWoodMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: premiumWoodTexture,
    roughness: 0.78
});

// Tambahkan garis tepi kabinet dan panel pintu agar tidak tampak seperti balok polos.
for (let i = 0; i < 6; i++) {
    const x = -3.75 + i * 1.5;
    createBox('Cabinet Raised Inner Border Top', x, 0.88, -3.735, 1.12, 0.025, 0.025, teakDark);
    createBox('Cabinet Raised Inner Border Bottom', x, 0.22, -3.735, 1.12, 0.025, 0.025, teakDark);
    createBox('Cabinet Raised Inner Border Left', x - 0.55, 0.55, -3.735, 0.025, 0.64, 0.025, teakDark);
    createBox('Cabinet Raised Inner Border Right', x + 0.55, 0.55, -3.735, 0.025, 0.64, 0.025, teakDark);
}

// Kick plate, kaki kabinet, dan sambungan countertop.
createBox('Continuous Cabinet Toe Kick', 0, 0.075, -3.91, 8.85, 0.13, 0.15, teakDark);
createBox('Countertop Front Edge', 0, 1.08, -3.74, 9.28, 0.12, 0.055, modernWood);
createBox('Countertop Back Seam', 0, 1.17, -5.19, 9.1, 0.025, 0.035, teakDark);

// Panel backsplash berupa nat keramik tipis, tidak menutupi motif yang sudah ada.
const groutMaterial = new THREE.MeshStandardMaterial({ color: '#d7c7ad', roughness: 0.95 });
for (let i = 0; i <= 9; i++) {
    createBox('Backsplash Tile Vertical Grout', -4.45 + i * 0.99, 2.05, -5.245, 0.012, 1.58, 0.012, groutMaterial);
}
for (let i = 0; i <= 3; i++) {
    createBox('Backsplash Tile Horizontal Grout', 0, 1.28 + i * 0.51, -5.245, 9.08, 0.012, 0.012, groutMaterial);
}

// Detail island: lis tepi, kaki tersembunyi, dan panel samping berbingkai.
createBox('Island Countertop Front Lip', 0, 1.075, 1.65, 4.08, 0.055, 0.045, modernWood);
createBox('Island Countertop Left Lip', -2.06, 1.075, 0.5, 0.045, 0.055, 2.18, modernWood);
createBox('Island Countertop Right Lip', 2.06, 1.075, 0.5, 0.045, 0.055, 2.18, modernWood);
for (const x of [-1.72, 1.72]) {
    for (const z of [-0.32, 1.32]) {
        createBox('Island Recessed Foot', x, 0.12, z, 0.18, 0.22, 0.18, teakDark);
    }
}

// Kompor: panel kontrol depan dan tanda posisi knop.
createBox('Stove Control Fascia', 0, 0.99, -3.72, 1.62, 0.22, 0.06, darkMaterial);
for (const x of [-0.45, 0, 0.45]) {
    const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), metalMaterial);
    dialRing.position.set(x, 0.99, -3.675);
    scene.add(dialRing);
    createBox('Stove Dial Marker', x, 1.055, -3.66, 0.018, 0.045, 0.015, ivory);
}

// Panci: aksen stainless pada sisi badan, sambungan gagang, dan bibir bawah.
const potFootRing = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.012, 8, 40), potHighlight);
potFootRing.rotation.x = Math.PI / 2;
potFootRing.position.set(potX, potBaseY + 0.035, potZ);
scene.add(potFootRing);

for (const side of [-1, 1]) {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), potHighlight);
    rivet.position.set(potX + side * 0.235, potBaseY + 0.245, potZ + 0.045);
    scene.add(rivet);
}

// Kulkas: pemisah pintu, panel kontrol kecil, dan kaki.
createBox('Fridge Door Divider', 5, 1.94, -3.52, 1.62, 0.035, 0.025, metalMaterial);
createBox('Fridge Control Panel', 5.55, 3.12, -3.48, 0.28, 0.48, 0.035, darkMaterial);
for (let i = 0; i < 3; i++) {
    createBox('Fridge Control Indicator', 5.55, 3.25 - i * 0.12, -3.45, 0.11, 0.025, 0.018, ledMaterial);
}
for (const x of [4.35, 5.65]) {
    createBox('Fridge Foot', x, 0.08, -3.85, 0.22, 0.16, 0.24, darkMaterial);
}

// Jendela: palang horizontal tambahan dan pantulan kaca lembut.
createBox('Window Mid Rail', 0, 2.9, 7.72, 6.85, 0.075, 0.12, teakDark);
const windowReflection = new THREE.MeshStandardMaterial({
    color: '#e7f4ed',
    transparent: true,
    opacity: 0.16,
    roughness: 0.18
});
createBox('Window Soft Reflection', -1.55, 3.45, 7.70, 0.95, 2.55, 0.012, windowReflection);

// Lampu gantung: tutup atas, leher, dan siluet kap lampu anyaman.
for (const x of [-3, 0, 3]) {
    createCylinder('Pendant Ceiling Canopy', x, 6.94, 0, 0.11, 0.07, teakDark);
    createCylinder('Pendant Neck', x, 5.73, 0, 0.055, 0.12, rattanMaterial);

    const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.022, 8, 32), teakDark);
    shadeRim.position.set(x, 4.82, 0);
    scene.add(shadeRim);
}

// Hiasan kecil di rak rempah: label depan dan kaki stoples.
for (let i = 0; i < 5; i++) {
    const z = -0.5 + i * 0.5;
    createBox('Spice Jar Label', 8.405, 3.34, z, 0.012, 0.11, 0.075, ivory);
}

// Detail lantai: nat tipis dengan warna hangat agar pola keramik lebih terbaca.
const floorGrout = new THREE.MeshStandardMaterial({ color: '#d8cbb6', roughness: 1 });
for (let x = -8; x <= 8; x += 2) {
    createBox('Floor Tile Grout X', x, 0.008, 1.25, 0.012, 0.006, 13.2, floorGrout);
}
for (let z = -5; z <= 7; z += 2) {
    createBox('Floor Tile Grout Z', 0, 0.009, z, 17.8, 0.006, 0.012, floorGrout);
}

// Pengaturan material global: kurangi kilap berlebihan pada material interior.
for (const object of scene.children) {
    if (object.isMesh && object.material && object.material.isMeshStandardMaterial) {
        object.material.envMapIntensity = 0.65;
    }
}
}