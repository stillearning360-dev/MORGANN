import * as THREE from 'three';

// Dekorasi tambahan dapur: karpet, bufet kayu di dinding kiri, rak & bingkai,
// tanaman gantung, tanaman sudut, keset pintu. Semua di tepi ruangan supaya
// jalur chef tidak terhalang.
export function createKitchenDecor(scene, createBox, createCylinder) {
    const m = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
    const wood = m('#a17a55'), teak = m('#79543c'), cream = m('#f5ead8'), sage = m('#899b80');
    const clay = m('#bd7962'), leaf = m('#5f8a52'), leafLight = m('#82a35f'), rattan = m('#c9a672');
    const rugBorder = m('#9d4634'), rugInner = m('#efe0c4'), rugStripe = m('#c2a267');
    const jamRed = m('#a8402f'), honey = m('#d9a441'), glass = new THREE.MeshStandardMaterial({ color: '#dfeee9', roughness: 0.2, transparent: true, opacity: 0.55 });

    const ball = (name, x, y, z, r, material) => {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), material);
        mesh.name = name; mesh.position.set(x, y, z); mesh.castShadow = true;
        scene.add(mesh); return mesh;
    };
    const plant = (x, y, z, s = 1, pot = clay) => {
        createCylinder('Decor Pot', x, y + 0.18 * s, z, 0.2 * s, 0.36 * s, pot);
        ball('Decor Leaf', x, y + 0.6 * s, z, 0.26 * s, leaf);
        ball('Decor Leaf', x + 0.14 * s, y + 0.78 * s, z + 0.06 * s, 0.2 * s, leafLight);
        ball('Decor Leaf', x - 0.13 * s, y + 0.74 * s, z - 0.08 * s, 0.19 * s, leaf);
    };
    const jar = (x, y, z, fill) => {
        createCylinder('Decor Jar', x, y + 0.13, z, 0.1, 0.26, glass);
        createCylinder('Decor Jar Fill', x, y + 0.1, z, 0.085, 0.18, fill);
        createCylinder('Decor Jar Lid', x, y + 0.28, z, 0.105, 0.04, teak);
    };


    // Kain batik bermotif belah ketupat (dibuat dengan canvas)
    const batik = (rx, ry) => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 256;
        const g = cv.getContext('2d');
        g.fillStyle = '#26364f'; g.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {
            const cx = x + 32, cy = y + 32;
            g.strokeStyle = '#e9d7b0'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.stroke();
            g.fillStyle = '#c2a267';
            g.beginPath(); g.moveTo(cx, cy - 11); g.lineTo(cx + 11, cy); g.lineTo(cx, cy + 11); g.lineTo(cx - 11, cy); g.closePath(); g.fill();
            g.fillStyle = '#e9d7b0'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
        }
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
        return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
    };
    const bamboo = m('#b79a5b'), kendiClay = m('#8a4f3a'), curtain = m('#ead2b4');

    // Karpet: bingkai merah, isi krem, satu garis emas tipis di dalam
    createBox('Rug Border', 0, 0.015, 3.1, 7.4, 0.02, 4.6, rugBorder);
    createBox('Rug Inner', 0, 0.03, 3.1, 6.8, 0.02, 4.0, rugInner);
    for (const dz of [-1.8, 1.8]) createBox('Rug Line', 0, 0.045, 3.1 + dz, 6.4, 0.012, 0.06, rugStripe);
    for (const dx of [-3.2, 3.2]) createBox('Rug Line', dx, 0.045, 3.1, 0.06, 0.012, 3.66, rugStripe);

    // Keset pintu
    createBox('Door Mat', -8.15, 0.02, 5.6, 1.3, 0.04, 2.0, rattan);

    // Semua di dinding kiri dipusatkan pada panel kayu (z = 0, lebar 3.9)
    // Bufet
    createBox('Sideboard Plinth', -8.45, 0.06, 0, 0.75, 0.12, 3.7, teak);
    createBox('Sideboard Body', -8.45, 0.78, 0, 0.8, 1.4, 3.8, wood);
    createBox('Sideboard Top', -8.43, 1.52, 0, 0.9, 0.08, 3.9, teak);
    for (const z of [-1.25, 0, 1.25]) {
        createBox('Sideboard Door', -8.04, 0.8, z, 0.04, 1.2, 1.18, sage);
        createBox('Sideboard Knob', -8.0, 0.8, z + 0.42, 0.05, 0.05, 0.05, cream);
    }
    // Isi bufet: keranjang roti (kiri), tiga toples (tengah), tanaman (kanan)
    createCylinder('Basket', -8.43, 1.71, -1.4, 0.3, 0.3, rattan);
    ball('Bread A', -8.43, 1.93, -1.45, 0.17, m('#d9a860'));
    ball('Bread B', -8.38, 1.9, -1.3, 0.14, m('#c8924e'));
    jar(-8.43, 1.56, -0.35, jamRed); jar(-8.43, 1.56, 0, honey); jar(-8.43, 1.56, 0.35, jamRed);
    plant(-8.43, 1.56, 1.4, 0.9, cream);

    // Dua rak melayang di depan panel
    for (const y of [2.9, 3.8]) {
        createBox('Wall Shelf', -8.37, y, 0, 0.35, 0.07, 3.5, teak);
        for (const z of [-1.5, 1.5]) createBox('Shelf Bracket', -8.45, y - 0.1, z, 0.2, 0.14, 0.05, wood);
    }
    jar(-8.37, 2.935, -1.3, honey); jar(-8.37, 2.935, -0.95, jamRed); jar(-8.37, 2.935, -0.6, honey);
    createCylinder('Shelf Bowl', -8.37, 2.995, 0.5, 0.2, 0.12, clay);
    createCylinder('Shelf Bowl', -8.37, 2.985, 1.0, 0.17, 0.1, cream);
    plant(-8.37, 3.835, -1.3, 0.7); plant(-8.37, 3.835, 1.3, 0.7, sage);


    // Kendi (teko tanah liat) di tengah rak atas
    createCylinder('Kendi Base', -8.37, 3.87, 0, 0.1, 0.07, kendiClay);
    ball('Kendi Body', -8.37, 4.0, 0, 0.17, kendiClay);
    createCylinder('Kendi Neck', -8.37, 4.22, 0, 0.05, 0.16, kendiClay);
    ball('Kendi Spout', -8.37, 4.02, 0.19, 0.05, kendiClay);

    // Kain batik tergantung pada batang bambu di dinding kanan
    createBox('Bamboo Rod', 8.78, 5.2, 3.4, 0.06, 0.06, 1.7, bamboo);
    createBox('Batik Hanging', 8.8, 4.4, 3.4, 0.03, 1.6, 1.4, batik(1.5, 1.7));

    // Jendela depan: lambrekin batik + dua tirai polos
    createBox('Batik Valance', 0, 4.65, 7.66, 7.0, 0.5, 0.03, batik(7, 0.5));
    for (const x of [-3.95, 3.95]) createBox('Window Curtain', x, 2.8, 7.66, 0.9, 4.2, 0.06, curtain);

    // Tiga bingkai berjarak sama di atas panel
    [-1.3, 0, 1.3].forEach((z, i) => {
        createBox('Frame', -8.82, 5.7, z, 0.06, 0.95, 0.8, teak);
        createBox('Frame Art', -8.78, 5.7, z, 0.03, 0.8, 0.65, i === 1 ? sage : clay);
    });

    // Dua tanaman gantung simetris di kiri-kanan panel
    for (const z of [-2.6, 2.6]) {
        createCylinder('Hanging Rope', -8.3, 6.4, z, 0.012, 1.2, rattan);
        createCylinder('Hanging Pot', -8.3, 5.7, z, 0.22, 0.28, clay);
        ball('Hanging Leaf', -8.3, 5.98, z, 0.3, leaf);
        ball('Hanging Leaf', -8.1, 5.82, z + 0.1, 0.18, leafLight);
        ball('Hanging Leaf', -8.5, 5.78, z - 0.1, 0.18, leafLight);
    }

    // Tanaman besar di sudut
    plant(-8.2, 0, 7.2, 2.2, clay);
    plant(8.2, 0, 7.2, 2.0, sage);
    plant(8.2, 0, -4.9, 1.7, clay);
}
