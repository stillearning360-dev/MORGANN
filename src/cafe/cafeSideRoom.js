
import * as THREE from 'three';
import { createWallTextures, createWoodTextures } from '../game/textures.js';
import { TABLES, CHAIR_SIDE, CHAIR_FRONT, RUG_CENTER } from './cafeLayout.js';

export function createCafeSideRoom(scene) {
    // Dinding: plester bertekstur (tekstur di-clone agar pengulangannya bisa diatur sendiri)
    const wallTex = createWallTextures();
    const plasterMap = wallTex.map.clone();
    const plasterBump = wallTex.bumpMap.clone();
    plasterMap.repeat.set(2, 1.5);
    plasterBump.repeat.set(2, 1.5);
    plasterMap.needsUpdate = plasterBump.needsUpdate = true;
    const cream = new THREE.MeshStandardMaterial({
        color: '#f6ead6', roughness: 0.95, map: plasterMap, bumpMap: plasterBump, bumpScale: 1.2
    });

    // Lantai cafe: parket papan kayu hangat
    const woodTex = createWoodTextures();
    const floorMap = woodTex.map.clone();
    const floorBump = woodTex.bumpMap.clone();
    floorMap.repeat.set(2.4, 3.2);
    floorBump.repeat.set(2.4, 3.2);
    floorMap.needsUpdate = floorBump.needsUpdate = true;
    const cafeFloor = new THREE.MeshStandardMaterial({
        color: '#c4a081', roughness: 0.5, metalness: 0.02, map: floorMap, bumpMap: floorBump, bumpScale: 1.1
    });
    const wood = new THREE.MeshStandardMaterial({ color: '#936746', roughness: 0.8 });
    const darkWood = new THREE.MeshStandardMaterial({ color: '#62452f', roughness: 0.8 });
    const sage = new THREE.MeshStandardMaterial({ color: '#829778', roughness: 0.85 });
    const terracotta = new THREE.MeshStandardMaterial({ color: '#b87559', roughness: 0.85 });
    const gold = new THREE.MeshStandardMaterial({ color: '#c5a064', metalness: 0.4 });
    const black = new THREE.MeshStandardMaterial({ color: '#39342e' });

    function box(name, x, y, z, w, h, d, material) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            material
        );
        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        return mesh;
    }

    function cylinder(name, x, y, z, radius, height, material) {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(radius, radius, height, 24),
            material
        );
        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        return mesh;
    }

    // ==================================
    // RUANGAN CAFE DI SEBELAH KIRI DAPUR
    // ==================================

    box('Side Cafe Floor', -16.5, -0.2, 1.25, 15, 0.4, 13.5, cafeFloor);

    // Dinding luar kiri
    box('Side Cafe Outer Wall', -24, 3.5, 1.25, 0.3, 7, 13.5, cream);

   
// ==========================================
// DINDING BELAKANG CAFE
// PINTU PELANGGAN + JENDELA KIRI KANAN
// ==========================================

// Dinding sisi kiri dan kanan
box('Cafe Back Outer Left', -22.9, 3.5, -5.5, 2.2, 7, 0.3, cream);
box('Cafe Back Outer Right', -10.1, 3.5, -5.5, 2.2, 7, 0.3, cream);

// Pilar di samping pintu
box('Cafe Back Door Left Pillar', -18.075, 3.5, -5.5, 0.45, 7, 0.3, cream);
box('Cafe Back Door Right Pillar', -14.925, 3.5, -5.5, 0.45, 7, 0.3, cream);

// Dinding atas seluruh bagian
box('Cafe Back Upper Wall', -16.5, 5.95, -5.5, 15, 2.1, 0.3, cream);

// Dinding atas pintu
box('Cafe Back Door Upper Wall', -16.5, 4.15, -5.5, 2.7, 1.5, 0.3, cream);


    // Menutup celah di atas jendela kiri dan kanan
    box(
        'Cafe Back Left Window Upper Filler',
        -20.05, 4.785, -5.5,
        3.5, 0.25, 0.3,
        cream
    );

    box(
        'Cafe Back Right Window Upper Filler',
        -12.95, 4.785, -5.5,
        3.5, 0.25, 0.3,
        cream
    );


// Dinding bawah jendela
box('Cafe Back Left Window Sill', -20.05, 0.25, -5.5, 3.5, 0.5, 0.3, cream);
box('Cafe Back Right Window Sill', -12.95, 0.25, -5.5, 3.5, 0.5, 0.3, cream);

// Material kaca
const customerGlass = new THREE.MeshStandardMaterial({
    color: '#bfe4ea',
    transparent: true,
    opacity: 0.48,
    roughness: 0.12,
    metalness: 0.05,
    side: THREE.DoubleSide
});

// ==========================================
// PINTU PELANGGAN TENGAH
// ==========================================

// Kusen pintu
box('Customer Door Left Frame', -17.85, 1.7, -5.32, 0.16, 3.4, 0.2, darkWood);
box('Customer Door Right Frame', -15.15, 1.7, -5.32, 0.16, 3.4, 0.2, darkWood);
box('Customer Door Top Frame', -16.5, 3.4, -5.32, 2.85, 0.16, 0.2, darkWood);

// Daun pintu


// Kaca pintu


// Handle pintu

// ==========================================
// JENDELA KIRI PINTU
// ==========================================

// KACA JENDELA KIRI
box(
    'Customer Left Window Glass',
    -20.05, 2.55, -5.34,
    3.5, 4.1, 0.025,
    customerGlass
);

    // Kusen kiri
    box('Left Window Frame L', -21.8, 2.55, -5.30, 0.14, 4.1, 0.16, darkWood);
    box('Left Window Frame R', -18.3, 2.55, -5.30, 0.14, 4.1, 0.16, darkWood);
    box('Left Window Frame Top', -20.05, 4.60, -5.30, 3.64, 0.14, 0.16, darkWood);
    box('Left Window Frame Bottom', -20.05, 0.50, -5.30, 3.64, 0.14, 0.16, darkWood);

    // Palang kaca kiri
    box('Left Window Vertical Bar', -20.05, 2.55, -5.24, 0.12, 3.82, 0.04, darkWood);
    box('Left Window Horizontal Bar', -20.05, 2.55, -5.24, 3.22, 0.12, 0.04, darkWood);


    // ==========================================
    // JENDELA KANAN - POSISI KACA DIPERBAIKI
    // ==========================================

  // KACA JENDELA KANAN
box(
    'Customer Right Window Glass',
    -12.95, 2.55, -5.34,
    3.5, 4.1, 0.025,
    customerGlass
);

    // Kusen kanan
    box('Right Window Frame L', -14.7, 2.55, -5.30, 0.14, 4.1, 0.16, darkWood);
    box('Right Window Frame R', -11.2, 2.55, -5.30, 0.14, 4.1, 0.16, darkWood);
    box('Right Window Frame Top', -12.95, 4.60, -5.30, 3.64, 0.14, 0.16, darkWood);
    box('Right Window Frame Bottom', -12.95, 0.50, -5.30, 3.64, 0.14, 0.16, darkWood);

    // Palang kaca kanan
    box('Right Window Vertical Bar', -12.95, 2.55, -5.24, 0.12, 3.82, 0.04, darkWood);
    box('Right Window Horizontal Bar', -12.95, 2.55, -5.24, 3.22, 0.12, 0.04, darkWood);

    box('Side Cafe Front Wall', -16.5, 3.5, 8, 15, 7, 0.3, cream);

    // ATAP RUANG MAKAN
box(
    'Side Cafe Roof',
    -16.5, 7.05, 1.25,
    15, 0.3, 13.5,
    wood
);

    // ==================================
    // PINTU PENGHUBUNG DI SISI KIRI DAPUR
    // ==================================

    box('Side Door Left Frame', -9.12, 1.8, 4.5, 0.22, 3.6, 0.18, darkWood);
    box('Side Door Right Frame', -9.12, 1.8, 6.7, 0.22, 3.6, 0.18, darkWood);
    box('Side Door Top Frame', -9.12, 3.55, 5.6, 0.22, 0.2, 2.35, wood);

    // Daun pintu ayun dapur kini dibuat & dianimasikan di cafeDoors.js

    // ==================================
    // BUNGA & DEKORASI MEJA
    // ==================================
    const stemMat = new THREE.MeshStandardMaterial({ color: '#5f8a4d', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#6f9a58', roughness: 0.85 });
    const flowerCenterMat = new THREE.MeshStandardMaterial({ color: '#e8b53a', roughness: 0.7 });
    const petalPalettes = [
        ['#fff7ea', '#f6c6d0', '#fff1b8'],   // putih, merah muda, kuning lembut
        ['#f08a6e', '#f6b26b', '#fff1b8'],   // jingga hangat
        ['#c9b6e8', '#f6c6d0', '#fff7ea']    // ungu lembut
    ].map(colors => colors.map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.75 })));
    const stemGeo = new THREE.CylinderGeometry(0.008, 0.01, 1, 6);
    const petalGeo = new THREE.SphereGeometry(0.03, 8, 6);
    const centerGeo = new THREE.SphereGeometry(0.024, 10, 8);
    const leafGeo = new THREE.SphereGeometry(0.05, 8, 6);
    const flameMat = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb347', emissiveIntensity: 1.4 });
    const waxMat = new THREE.MeshStandardMaterial({ color: '#f4ead7', roughness: 0.6 });
    const sugarMat = new THREE.MeshStandardMaterial({ color: '#f7f1e4', roughness: 0.35 });

    // Satu kuntum bunga: dua lapis kelopak sedikit menekuk ke atas + putik.
    function addBloom(x, y, z, palette, scale = 1, parent = scene) {
        const bloom = new THREE.Group();
        const petalMat = palette[Math.floor(Math.random() * palette.length)];
        const layers = [
            { count: 6, radius: 0.036, y: 0, size: 1.15, tilt: 0.22 },
            { count: 4, radius: 0.02, y: 0.008, size: 0.8, tilt: 0.45 }
        ];
        layers.forEach((layer, li) => {
            for (let i = 0; i < layer.count; i++) {
                const angle = (i / layer.count) * Math.PI * 2 + li * 0.4;
                const petal = new THREE.Mesh(petalGeo, petalMat);
                petal.position.set(Math.cos(angle) * layer.radius, layer.y, Math.sin(angle) * layer.radius);
                petal.scale.set(1.5 * layer.size, 0.32, 0.85 * layer.size);
                petal.rotation.set(0, -angle, layer.tilt);
                bloom.add(petal);
            }
        });
        const center = new THREE.Mesh(centerGeo, flowerCenterMat);
        center.position.y = 0.014;
        center.scale.set(1, 0.7, 1);
        bloom.add(center);
        bloom.position.set(x, y, z);
        bloom.scale.setScalar(scale);
        parent.add(bloom);
        return bloom;
    }

    // Daun melengkung: pangkal lebar, ujung meruncing, permukaan sedikit cekung.
    function makeLeafGeometry(length, width, bend) {
        const rows = 10;
        const cols = 4;
        const positions = [];
        const indices = [];
        for (let r = 0; r <= rows; r++) {
            const t = r / rows;
            const half = Math.sin(Math.PI * Math.pow(t, 0.8)) * width * 0.5;
            for (let c = 0; c <= cols; c++) {
                const sx = (c / cols) * 2 - 1;
                positions.push(sx * half, t * length, Math.sin(Math.PI * t) * (1 - sx * sx) * width * 0.12 + bend * t * t);
            }
        }
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const a = r * (cols + 1) + c;
                const b = a + 1;
                const d = a + cols + 1;
                indices.push(a, d, b, b, d, d + 1);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
    }

    const plantLeafMats = ['#3f6b40', '#52804a', '#6b9558'].map(color =>
        new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide }));
    const budMat = new THREE.MeshStandardMaterial({ color: '#e9a9b4', roughness: 0.8 });

    function seededRandom(seed) {
        let t = Math.floor(seed * 1000) + 0x6d2b79f5;
        return () => {
            t = (t + 0x6d2b79f5) | 0;
            let r = Math.imul(t ^ (t >>> 15), 1 | t);
            r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
            return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
        };
    }

    // Rangkaian bunga di dalam vas meja + lilin kecil di sampingnya.
    function addFlowers(x, baseY, z, variant) {
        const palette = petalPalettes[variant % petalPalettes.length];
        const stems = 7;
        for (let i = 0; i < stems; i++) {
            const angle = (i / stems) * Math.PI * 2 + variant;
            const lean = 0.1 + (i % 3) * 0.07;
            const height = 0.3 + (i % 4) * 0.045;
            const dx = Math.cos(angle) * lean * height * 1.6;
            const dz = Math.sin(angle) * lean * height * 1.6;

            const stem = new THREE.Mesh(stemGeo, stemMat);
            stem.scale.y = height;
            stem.position.set(x + dx / 2, baseY - 0.02 + height / 2, z + dz / 2);
            stem.rotation.set(dz / height, 0, -dx / height);
            scene.add(stem);

            addBloom(x + dx, baseY - 0.02 + height, z + dz, palette, 0.62 + (i % 3) * 0.08);

            if (i % 2 === 0) {
                const leaf = new THREE.Mesh(leafGeo, leafMat);
                leaf.scale.set(1.2, 0.3, 0.6);
                leaf.position.set(x + dx * 0.5, baseY + height * 0.45, z + dz * 0.5);
                leaf.rotation.y = angle;
                scene.add(leaf);
            }
        }
        // Lilin teh kecil
        const candleX = x + 0.25;
        const candleZ = z + 0.13;
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.04, 14), waxMat);
        cup.position.set(candleX, 1.17, candleZ);
        cup.castShadow = true;
        scene.add(cup);
        // Toples gula dan tempat tisu di sisi seberang vas
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.1, 16), sugarMat);
        jar.position.set(x - 0.3, 1.2, z - 0.16);
        jar.castShadow = true;
        scene.add(jar);
        const jarLid = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), terracotta);
        jarLid.position.set(x - 0.3, 1.25, z - 0.16);
        scene.add(jarLid);
        const napkinBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.07), darkWood);
        napkinBox.position.set(x - 0.08, 1.195, z - 0.36);
        napkinBox.castShadow = true;
        scene.add(napkinBox);
        for (let i = 0; i < 3; i++) {
            const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.012), waxMat);
            napkin.position.set(x - 0.08, 1.26, z - 0.36 + (i - 1) * 0.015);
            napkin.rotation.z = (i - 1) * 0.12;
            scene.add(napkin);
        }
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), flameMat);
        flame.scale.set(0.8, 1.5, 0.8);
        flame.position.set(candleX, 1.225, candleZ);
        scene.add(flame);
    }

    // ==================================
    // MEJA DAN KURSI PELANGGAN
    // ==================================

    function createTable(x, z) {
        cylinder('Lounge Table Leg', x, 0.53, z, 0.14, 1.0, darkWood);
        cylinder('Lounge Table Foot', x, 0.06, z, 0.38, 0.1, darkWood);
        cylinder('Lounge Table Top', x, 1.08, z, 0.85, 0.14, wood);
        cylinder('Lounge Vase', x, 1.25, z, 0.11, 0.2, terracotta);
        // Leher vas agar tampak lebih manis, lalu bunga segar di dalamnya.
        cylinder('Lounge Vase Rim', x, 1.355, z, 0.125, 0.03, terracotta);
        addFlowers(x, 1.36, z, Math.abs(Math.round(x * 3 + z)) );
    }

    function createChair(x, z, rotation = 0) {
        const group = new THREE.Group();

        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.15, 0.75),
            sage
        );
        seat.position.y = 0.67;
        group.add(seat);

        const back = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.9, 0.12),
            wood
        );
        back.position.set(0, 1.12, -0.32);
        group.add(back);

        for (const px of [-0.29, 0.29]) {
            for (const pz of [-0.27, 0.27]) {
                const leg = new THREE.Mesh(
                    new THREE.BoxGeometry(0.08, 0.62, 0.08),
                    darkWood
                );
                leg.position.set(px, 0.31, pz);
                group.add(leg);
            }
        }

        group.position.set(x, 0, z);
        group.rotation.y = rotation;

        group.traverse(obj => {
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        scene.add(group);
    }


// ==================================
// POSISI MEJA MAKAN - TENGAH RUANGAN
// ==================================

TABLES.forEach(([x, z]) => {
    createTable(x, z);
    createChair(x, z + CHAIR_FRONT, Math.PI);
    createChair(x - CHAIR_SIDE, z, Math.PI / 2);
    createChair(x + CHAIR_SIDE, z, -Math.PI / 2);
});
   
    // ==================================
    // MEJA KASIR DI SAMPING PINTU
    // ==================================

    const cashierX = -11.5;
    const cashierZ = 1.2;

    // Badan meja panjang
    box(
        'Cashier Counter Body',
        cashierX, 0.65, cashierZ,
        1.15, 1.25, 2.5,
        darkWood
    );

    // Permukaan meja
    box(
        'Cashier Counter Top',
        cashierX, 1.32, cashierZ,
        1.35, 0.16, 2.5,
        wood
    );

    // Ujung meja membulat
    cylinder(
        'Cashier Rounded End 1',
        cashierX, 1.32, cashierZ - 1.25,
        0.67, 0.16, wood
    );

    cylinder(
        'Cashier Rounded End 2',
        cashierX, 1.32, cashierZ + 1.25,
        0.67, 0.16, wood
    );

    // Mesin kasir
  
    // ==========================================
    // MESIN KASIR MODERN - POS SYSTEM
    // ==========================================

    const pos = new THREE.Group();
    pos.name = 'Modern Cafe POS';

    const posBlack = new THREE.MeshStandardMaterial({
        color: '#292b2d',
        roughness: 0.45
    });

    const posScreen = new THREE.MeshStandardMaterial({
        color: '#9fc5b6',
        roughness: 0.3,
        emissive: '#456c61',
        emissiveIntensity: 0.25
    });

    const posWhite = new THREE.MeshStandardMaterial({
        color: '#e9e5dc',
        roughness: 0.65
    });

    const posGold = new THREE.MeshStandardMaterial({
        color: '#c5a064',
        metalness: 0.45
    });

    function posPart(name, x, y, z, w, h, d, material) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            material
        );

        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        pos.add(mesh);
        return mesh;
    }

    // POSISI MESIN DI ATAS MEJA
    pos.position.set(cashierX - 0.05, 1.40, cashierZ);
    
    // LACI UANG
    posPart(
        'POS Cash Drawer',
        0, 0.02, 0,
        0.78, 0.12, 0.65,
        posBlack
    );

    // GARIS LACI
    posPart(
        'Cash Drawer Handle',
        0, 0.025, 0.33,
        0.24, 0.035, 0.025,
        posGold
    );

    // KAKI MONITOR
    posPart(
        'POS Monitor Stand',
        0, 0.20, -0.12,
        0.16, 0.28, 0.16,
        posBlack
    );

    // BADAN MONITOR
    posPart(
        'POS Monitor Body',
        0, 0.51, -0.12,
        0.10, 0.55, 0.72,
        posBlack
    );

    // LAYAR MONITOR
    // Menghadap ke arah kasir
    posPart(
        'POS Touchscreen',
        0.058, 0.52, -0.12,
        0.018, 0.42, 0.59,
        posScreen
    );

    // AREA TAMPILAN TRANSAKSI
    posPart(
        'POS Screen Header',
        0.071, 0.68, -0.12,
        0.008, 0.035, 0.52,
        posWhite
    );


  

    // ==========================================
    // KEYBOARD ANGKA - MENEMPEL DI MEJA
    // ==========================================

    posPart(
        'POS Number Pad',
        0.43, 0.03, -0.12,
        0.34, 0.055, 0.48,
        posBlack
    );

    // Tombol angka 3 x 3
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            posPart(
                'POS Key',
                0.43 + (col - 1) * 0.095,
                0.065,
                -0.12 + (row - 1) * 0.13,
                0.065, 0.025, 0.085,
                posWhite
            );
        }
    }

    // Tombol konfirmasi
    posPart(
        'POS Confirm Button',
        0.43, 0.065, 0.25,
        0.10, 0.025, 0.07,
        posGold
    );


  
    // ==========================================
    // PRINTER STRUK - MENEMPEL DI MEJA
    // ==========================================

    posPart(
        'POS Receipt Printer',
        0, 0.10, -0.49,
        0.40, 0.20, 0.22,
        posWhite
    );

    posPart(
        'POS Receipt Slot',
        0.02, 0.205, -0.49,
        0.24, 0.012, 0.035,
        posBlack
    );

    posPart(
        'POS Receipt Paper',
        0.02, 0.25, -0.49,
        0.20, 0.08, 0.015,
        posWhite
    );

    // ==========================================
    // MESIN EDC - MENEMPEL DI MEJA
    // ==========================================

    posPart(
        'POS Card Reader',
        0.35, 0.06, 0.40,
        0.22, 0.12, 0.28,
        posBlack
    );

    posPart(
        'POS Card Reader Screen',
        0.35, 0.125, 0.40,
        0.16, 0.012, 0.16,
        posScreen
    );

    for (let i = 0; i < 3; i++) {
        posPart(
            'POS EDC Button',
            0.29 + i * 0.06,
            0.13,
            0.49,
            0.035, 0.015, 0.025,
            posWhite
        );
    }

    // TOMBOL EDC
    for (let i = 0; i < 3; i++) {
        posPart(
            'POS EDC Button',
            0.29 + i * 0.06,
            0.19,
            0.49,
            0.035, 0.015, 0.025,
            posWhite
        );
    }

    scene.add(pos);


    // Aksen meja
    box(
        'Cashier Counter Front Accent',
        cashierX - 0.59, 0.72, cashierZ,
        0.035, 0.12, 1.8,
        gold
    );


    // ==================================
    // TANAMAN HIAS
    // ==================================

    function createPlant(x, z) {
        const rnd = seededRandom(Math.abs(x * 7 + z * 3));
        const plant = new THREE.Group();
        plant.position.set(x, 0, z);
        scene.add(plant);

        // Pot terakota berbentuk bubut + bibir + tanah
        const potH = 0.7;
        const potR = 0.36;
        const profile = [
            new THREE.Vector2(potR * 0.66, 0),
            new THREE.Vector2(potR * 0.74, 0.02),
            new THREE.Vector2(potR * 0.88, potH * 0.2),
            new THREE.Vector2(potR * 0.98, potH * 0.85),
            new THREE.Vector2(potR * 1.03, potH * 0.94),
            new THREE.Vector2(potR * 0.95, potH),
            new THREE.Vector2(potR * 0.8, potH * 0.985)
        ];
        const pot = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), terracotta);
        pot.castShadow = true;
        pot.receiveShadow = true;
        plant.add(pot);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(potR * 0.97, 0.03, 10, 40), terracotta);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = potH * 0.955;
        plant.add(rim);
        const soilY = potH * 0.93;
        const soil = new THREE.Mesh(
            new THREE.CircleGeometry(potR * 0.82, 32),
            new THREE.MeshStandardMaterial({ color: '#45352a', roughness: 1 })
        );
        soil.rotation.x = -Math.PI / 2;
        soil.position.y = soilY;
        plant.add(soil);

        // Daun lebat: sudut emas agar tersebar rata, daun dalam lebih tegak & tinggi
        const leafCount = 20;
        for (let i = 0; i < leafCount; i++) {
            const t = i / leafCount;
            const angle = i * 2.399963;
            const length = 0.95 - t * 0.38 + rnd() * 0.15;
            const geo = makeLeafGeometry(length, 0.2 + rnd() * 0.08, 0.1 + rnd() * 0.14);
            const leaf = new THREE.Mesh(geo, plantLeafMats[i % plantLeafMats.length]);
            leaf.rotation.x = 0.12 + t * 0.95 + rnd() * 0.2;
            leaf.castShadow = true;
            const pivot = new THREE.Group();
            pivot.position.set(Math.sin(angle) * (0.03 + t * 0.07), soilY, Math.cos(angle) * (0.03 + t * 0.07));
            pivot.rotation.y = angle;
            pivot.add(leaf);
            plant.add(pivot);
        }

        // Tangkai bunga melengkung; kuntum bunga menempel tepat di ujung tangkai
        const palette = petalPalettes[Math.floor(rnd() * petalPalettes.length)];
        for (let i = 0; i < 4; i++) {
            const angle = i * 1.7 + rnd() * 0.6;
            const dx = Math.sin(angle);
            const dz = Math.cos(angle);
            const top = 1.0 + rnd() * 0.25;
            const curve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(dx * 0.04, soilY, dz * 0.04),
                new THREE.Vector3(dx * 0.06, soilY + 0.4, dz * 0.06),
                new THREE.Vector3(dx * 0.15, soilY + top * 0.8, dz * 0.15),
                new THREE.Vector3(dx * 0.3, soilY + top, dz * 0.3)
            ]);
            const stalk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.011, 6), stemMat);
            stalk.castShadow = true;
            plant.add(stalk);

            const tip = curve.getPoint(1);
            addBloom(tip.x, tip.y + 0.01, tip.z, palette, 1.7, plant);
            [0.78, 0.9].forEach((u, k) => {
                const point = curve.getPoint(u);
                const side = k === 0 ? 1 : -1;
                const bx = point.x + dz * 0.09 * side;
                const bz = point.z - dx * 0.09 * side;
                // Tangkai pendek ke samping + kuntum kecil / kuncup
                const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.1, 5), stemMat);
                twig.position.set((point.x + bx) / 2, point.y + 0.025, (point.z + bz) / 2);
                twig.rotation.set(-(bz - point.z) * 5, 0, (bx - point.x) * 5);
                plant.add(twig);
                if (k === 0) {
                    addBloom(bx, point.y + 0.07, bz, palette, 1.25, plant);
                } else {
                    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), budMat);
                    bud.scale.set(0.8, 1.3, 0.8);
                    bud.position.set(bx, point.y + 0.08, bz);
                    plant.add(bud);
                }
            });
            // Satu daun kecil pada tangkai
            const mid = curve.getPoint(0.45);
            const smallLeaf = new THREE.Mesh(makeLeafGeometry(0.2, 0.08, 0.04), plantLeafMats[2]);
            const pivot = new THREE.Group();
            pivot.position.copy(mid);
            pivot.rotation.y = angle + 1.2;
            smallLeaf.rotation.x = 1.0;
            pivot.add(smallLeaf);
            plant.add(pivot);
        }
    }

  // Posisi pot di sudut ruang makan
createPlant(-23, -4.5);
createPlant(-10, -4.5);
createPlant(-23, 7);

    // ==================================
    // LAMPU GANTUNG
    // ==================================

    for (const [x, z] of [
        [-13, -2],
        [-20, -2],
        [-13, 4],
        [-20, 4]
    ]) {
        cylinder('Lounge Pendant Cable', x, 5.8, z, 0.025, 1.5, darkWood);

        const shade = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.25, 0.4, 24, 1, true),
            new THREE.MeshStandardMaterial({
                color: '#bd9568',
                side: THREE.DoubleSide,
                roughness: 0.9
            })
        );

        shade.position.set(x, 4.9, z);
        scene.add(shade);

        const light = new THREE.PointLight('#ffdfad', 1.2, 5);
        light.position.set(x, 4.6, z);
        scene.add(light);
    }

    // ==================================
    // DEKORASI NUSANTARA
    // ==================================

    box('Side Cafe Batik Panel', -23.82, 3.5, 1.5, 0.08, 2.2, 3.2, darkWood);

    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
            const motif = new THREE.Mesh(
                new THREE.CircleGeometry(0.2, 4),
                gold
            );

            motif.rotation.y = -Math.PI / 2;
            motif.rotation.z = Math.PI / 4;
            motif.position.set(
                -23.75,
                2.8 + i * 0.45,
                0.5 + j * 0.85
            );

            scene.add(motif);
        }
    }


    // ==================================
    // PERINTILAN: karpet, bingkai, rak, planter jendela, lampu hias
    // ==================================
    function addRug() {
        const rings = [
            { r: 3.6, color: '#a8472f' },
            { r: 3.35, color: '#f1e3c4' },
            { r: 3.15, color: '#2f6f73' },
            { r: 2.55, color: '#e9d3a4' },
            { r: 2.4, color: '#a8472f' },
            { r: 1.55, color: '#f1e3c4' },
            { r: 1.4, color: '#c8873f' }
        ];
        rings.forEach((ring, i) => {
            const disc = new THREE.Mesh(
                new THREE.CylinderGeometry(ring.r, ring.r, 0.01, 56),
                new THREE.MeshStandardMaterial({ color: ring.color, roughness: 1 })
            );
            disc.position.set(RUG_CENTER[0], 0.008 + i * 0.002, RUG_CENTER[1]);
            disc.receiveShadow = true;
            scene.add(disc);
        });
        // Rumbai karpet
        for (let i = 0; i < 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            const tassel = new THREE.Mesh(
                new THREE.BoxGeometry(0.05, 0.012, 0.16),
                new THREE.MeshStandardMaterial({ color: '#f1e3c4', roughness: 1 })
            );
            tassel.position.set(RUG_CENTER[0] + Math.cos(a) * 3.68, 0.01, RUG_CENTER[1] + Math.sin(a) * 3.68);
            tassel.rotation.y = -a + Math.PI / 2;
            scene.add(tassel);
        }
    }

    // Bingkai lukisan dengan tiga motif: sawah, batik, senja pantai.
    function addFrame(x, y, z, rotY, art) {
        const w = 1.2;
        const h = 1.5;
        const iw = w - 0.14;
        const ih = h - 0.14;
        const group = new THREE.Group();
        group.position.set(x, y, z);
        group.rotation.y = rotY;
        scene.add(group);
        const layer = (geo, color, px, py, order, extra = {}) => {
            const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra }));
            m.position.set(px, py, 0.034 + order * 0.002);
            group.add(m);
            return m;
        };
        group.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), darkWood));

        if (art === 'sawah') {
            layer(new THREE.PlaneGeometry(iw, ih), '#a9d6e3', 0, 0, 0);
            layer(new THREE.CircleGeometry(0.17, 28), '#f4c95d', 0.22, 0.28, 1);
            const hills = [['#6e9d62', -0.2, 0.32, -0.45], ['#4f8250', 0.22, 0.34, -0.45], ['#3c6b43', 0, 0.5, -0.62]];
            hills.forEach(([color, hx, r, hy], i) => {
                const m = layer(new THREE.CircleGeometry(r, 36, 0, Math.PI), color, hx, hy, 2 + i);
                m.position.y = -ih / 2 + 0.0 + (i === 2 ? 0 : 0);
            });
        } else if (art === 'batik') {
            layer(new THREE.PlaneGeometry(iw, ih), '#6e2f26', 0, 0, 0);
            for (let row = 0; row < 4; row++) {
                for (let col = 0; col < 3; col++) {
                    const d = layer(new THREE.CircleGeometry(0.11, 4), (row + col) % 2 ? '#d9a84a' : '#f1dfb4',
                        (col - 1) * 0.3, (row - 1.5) * 0.3, 1);
                    d.rotation.z = Math.PI / 4;
                    layer(new THREE.CircleGeometry(0.035, 12), '#6e2f26', (col - 1) * 0.3, (row - 1.5) * 0.3, 2);
                }
            }
        } else {
            layer(new THREE.PlaneGeometry(iw, ih), '#f0a35e', 0, 0, 0);
            layer(new THREE.PlaneGeometry(iw, ih * 0.42), '#2c5c7a', 0, -ih * 0.29, 1);
            const sun = layer(new THREE.CircleGeometry(0.24, 32, 0, Math.PI), '#fde8a8', 0, -ih * 0.08, 2);
            sun.position.y = -ih * 0.08;
            for (let i = 0; i < 3; i++) {
                layer(new THREE.PlaneGeometry(iw * (0.8 - i * 0.2), 0.03), '#9fc5d6', 0, -ih * 0.18 - i * 0.14, 3);
            }
        }
    }

    function addShelf() {
        const x = -23.62;
        const shelf = new THREE.Group();
        shelf.position.set(x, 2.6, -1.4);
        scene.add(shelf);
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 1.9), darkWood);
        plank.castShadow = true;
        shelf.add(plank);
        [-0.7, 0.7].forEach(oz => {
            const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), gold);
            bracket.position.set(0, -0.08, oz);
            shelf.add(bracket);
        });
        // Buku berdiri + satu buku miring
        const bookColors = ['#a8472f', '#2f6f73', '#d9a84a', '#5b6d9a', '#7a8f57'];
        bookColors.forEach((color, i) => {
            const bh = 0.26 + (i % 3) * 0.04;
            const book = new THREE.Mesh(new THREE.BoxGeometry(0.2, bh, 0.06), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
            book.position.set(0, 0.03 + bh / 2, -0.82 + i * 0.065);
            book.castShadow = true;
            shelf.add(book);
        });
        const leaning = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.06), new THREE.MeshStandardMaterial({ color: '#c8873f', roughness: 0.8 }));
        leaning.position.set(0, 0.18, -0.46);
        leaning.rotation.x = -0.35;
        shelf.add(leaning);
        // Pot sukulen
        const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.1, 14), terracotta);
        miniPot.position.set(0, 0.08, 0.05);
        shelf.add(miniPot);
        for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            const succ = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), plantLeafMats[i % 3]);
            succ.scale.set(0.8, 1.5, 0.5);
            succ.position.set(Math.cos(a) * 0.04, 0.17, Math.sin(a) * 0.04 + 0.05);
            succ.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
            shelf.add(succ);
        }
        // Vas kecil berbunga
        const miniVase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.16, 14), sugarMat);
        miniVase.position.set(0, 0.11, 0.55);
        shelf.add(miniVase);
        for (let i = 0; i < 3; i++) {
            const sx = (i - 1) * 0.04;
            const sh = 0.2 + i * 0.05;
            const st = new THREE.Mesh(stemGeo, stemMat);
            st.scale.y = sh;
            st.position.set(sx, 0.19 + sh / 2, 0.55);
            shelf.add(st);
            addBloom(sx, 0.19 + sh, 0.55, petalPalettes[i % 3], 0.8, shelf);
        }
        // Lentera kecil
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), gold);
        lantern.position.set(0, 0.11, 0.85);
        shelf.add(lantern);
        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flameMat);
        glow.position.set(0, 0.11, 0.85);
        shelf.add(glow);
    }

    // Boks tanaman kayu di bawah jendela, penuh daun dan bunga.
    function addWindowPlanter(cx) {
        const z = -5.05;
        const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.4), wood);
        boxMesh.position.set(cx, 0.25, z);
        boxMesh.castShadow = true;
        boxMesh.receiveShadow = true;
        scene.add(boxMesh);
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.05, 0.44), darkWood);
        band.position.set(cx, 0.5, z);
        scene.add(band);
        const rnd = seededRandom(cx * 13);
        for (let i = 0; i < 16; i++) {
            const lx = cx + (rnd() - 0.5) * 1.6;
            const lz = z + (rnd() - 0.5) * 0.25;
            const pivot = new THREE.Group();
            pivot.position.set(lx, 0.52, lz);
            pivot.rotation.y = rnd() * Math.PI * 2;
            const leaf = new THREE.Mesh(makeLeafGeometry(0.28 + rnd() * 0.22, 0.14, 0.08), plantLeafMats[i % 3]);
            leaf.rotation.x = 0.2 + rnd() * 0.8;
            pivot.add(leaf);
            scene.add(pivot);
        }
        const palette = petalPalettes[Math.abs(Math.round(cx)) % 3];
        for (let i = 0; i < 9; i++) {
            const bx = cx - 0.7 + i * 0.175 + (rnd() - 0.5) * 0.06;
            const bz = z + (rnd() - 0.5) * 0.18;
            const height = 0.22 + rnd() * 0.3;
            const stem = new THREE.Mesh(stemGeo, stemMat);
            stem.scale.y = height;
            stem.position.set(bx, 0.52 + height / 2, bz);
            scene.add(stem);
            addBloom(bx, 0.52 + height + 0.01, bz, palette, 1.2);
        }
    }

    function addFairyLights(points, bulbCount) {
        const curve = new THREE.CatmullRomCurve3(points);
        const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.007, 4), black);
        scene.add(wire);
        const bulbGeo = new THREE.SphereGeometry(0.04, 8, 6);
        const warm = new THREE.MeshStandardMaterial({ color: '#ffe3a1', emissive: '#ffcf7a', emissiveIntensity: 1.6 });
        const peach = new THREE.MeshStandardMaterial({ color: '#ffd0b0', emissive: '#ffa56a', emissiveIntensity: 1.4 });
        for (let i = 0; i <= bulbCount; i++) {
            const bulb = new THREE.Mesh(bulbGeo, i % 2 ? warm : peach);
            bulb.position.copy(curve.getPoint(i / bulbCount));
            bulb.position.y -= 0.04;
            scene.add(bulb);
        }
    }

    // Titik-titik untai lampu menjuntai: tinggi bergantian antara pengait dan lengkungan.
    function swagPoints(from, to, y, sag, spans, make) {
        const pts = [];
        for (let i = 0; i <= spans * 2; i++) {
            const v = from + (to - from) * (i / (spans * 2));
            pts.push(make(v, i % 2 ? y - sag : y));
        }
        return pts;
    }

    function addCafeDecor() {
        addRug();
        // Lukisan: dinding kiri & dinding depan
        addFrame(-23.82, 3.5, -3.6, Math.PI / 2, 'sawah');
        addFrame(-23.82, 3.5, 5.6, Math.PI / 2, 'sunset');
        addFrame(-19.5, 3.7, 7.82, Math.PI, 'batik');
        addFrame(-16.5, 3.7, 7.82, Math.PI, 'sawah');
        addFrame(-13.5, 3.7, 7.82, Math.PI, 'sunset');
        addShelf();
        addWindowPlanter(-20.05);
        addWindowPlanter(-12.95);

        // Lampu hias menggantung di tiga dinding
        addFairyLights(swagPoints(-23.5, -9.6, 5.7, 0.4, 4, (v, y) => new THREE.Vector3(v, y, 7.65)), 44);
        addFairyLights(swagPoints(-23.5, -9.6, 5.6, 0.35, 4, (v, y) => new THREE.Vector3(v, y, -5.25)), 44);
        addFairyLights(swagPoints(-5.1, 7.6, 5.7, 0.4, 3, (v, y) => new THREE.Vector3(-23.65, y, v)), 38);
    }
    addCafeDecor();

    // PENERANGAN RUANGAN
    const loungeLight = new THREE.PointLight('#ffe4bd', 1.5, 22);
    loungeLight.position.set(-16.5, 5.5, 1.25);
    scene.add(loungeLight);
}
