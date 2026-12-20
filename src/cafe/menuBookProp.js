import * as THREE from 'three';

// =====================================================
// BUKU MENU 3D DI MEJA PELANGGAN
// Buku terbuka bersampul hijau tua dengan halaman berisi
// daftar hidangan dan harga (digambar lewat canvas).
// =====================================================

function pageTexture(recipes, side) {
    const w = 384;
    const h = 512;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f5e9cf';
    ctx.fillRect(0, 0, w, h);
    // serat kertas
    for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = `rgba(120,80,40,${Math.random() * 0.07})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = '#2b1d14';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = '#1f5247';
    ctx.textAlign = 'center';
    ctx.font = '700 40px Georgia, serif';
    ctx.fillText(side === 0 ? 'MENU' : 'MINUMAN', w / 2, 80);
    ctx.fillStyle = '#c8402a';
    ctx.font = '700 15px Arial';
    ctx.fillText(side === 0 ? '— MASAKAN NUSANTARA —' : '— SEGAR & HANGAT —', w / 2, 104);

    const items = side === 0
        ? recipes.map((r) => [r.name, Math.round(r.price / 1000) + 'K'])
        : [['Kopi Tubruk', '12K'], ['Teh Tarik', '10K'], ['Es Jeruk', '9K'], ['Wedang Jahe', '11K'], ['Es Kelapa', '13K']];
    ctx.textAlign = 'left';
    items.forEach(([name, price], i) => {
        const y = 160 + i * 66;
        ctx.fillStyle = '#2b1d14';
        ctx.font = '700 26px Georgia, serif';
        ctx.fillText(name, 44, y);
        ctx.fillStyle = 'rgba(43,29,20,.5)';
        ctx.font = '20px Arial';
        const nameW = ctx.measureText(name).width;
        ctx.font = '700 26px Georgia, serif';
        const nw = ctx.measureText(name).width;
        ctx.font = '20px Arial';
        for (let x = 44 + nw + 8; x < w - 100; x += 8) ctx.fillText('.', x, y);
        ctx.fillStyle = '#c8402a';
        ctx.textAlign = 'right';
        ctx.font = '700 24px Georgia, serif';
        ctx.fillText(price, w - 44, y);
        ctx.textAlign = 'left';
        void nameW;
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}

export function createMenuBooks(scene, positions, recipes) {
    const cover = new THREE.MeshStandardMaterial({ color: '#1f5247', roughness: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: '#d4a64f', metalness: 0.6, roughness: 0.35 });
    const leftMat = new THREE.MeshStandardMaterial({ map: pageTexture(recipes, 0), roughness: 0.85 });
    const rightMat = new THREE.MeshStandardMaterial({ map: pageTexture(recipes, 1), roughness: 0.85 });

    const books = [];
    positions.forEach(([x, z], i) => {
        const book = new THREE.Group();
        book.name = 'Menu Book';
        const lift = 0.1; // sedikit melengkung ke atas dari punggung buku

        for (const side of [-1, 1]) {
            const half = new THREE.Group();
            half.rotation.z = side * lift;
            // sampul
            const back = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.025, 0.37), cover);
            back.position.set(side * 0.135, 0, 0);
            half.add(back);
            // halaman
            const page = new THREE.Mesh(new THREE.PlaneGeometry(0.245, 0.34), side < 0 ? leftMat : rightMat);
            page.rotation.x = -Math.PI / 2;
            page.position.set(side * 0.135, 0.0135, 0);
            half.add(page);
            // tebal tumpukan kertas
            const stack = new THREE.Mesh(
                new THREE.BoxGeometry(0.25, 0.012, 0.35),
                new THREE.MeshStandardMaterial({ color: '#efe2c4', roughness: 0.9 })
            );
            stack.position.set(side * 0.135, 0.006, 0);
            stack.scale.y = 0.9;
            half.add(stack);
            // sudut emas
            for (const cz of [-0.17, 0.17]) {
                const corner = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.028, 0.03), gold);
                corner.position.set(side * 0.255, 0, cz);
                half.add(corner);
            }
            book.add(half);
        }
        // punggung buku
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.37), cover);
        spine.position.y = -0.002;
        book.add(spine);

        book.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        book.position.set(x + 0.28, 1.168, z - 0.3);
        book.rotation.y = (i % 2 ? 1 : -1) * 0.45 + (i * 0.3);
        book.scale.setScalar(1.15);
        scene.add(book);
        books.push(book);
    });
    return books;
}
