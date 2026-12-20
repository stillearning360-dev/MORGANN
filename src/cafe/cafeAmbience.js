import * as THREE from 'three';

// Suasana: vignette hangat, berkas sinar dari jendela, dan debu halus di udara.
export function createAmbience(scene, renderer) {
    renderer.toneMappingExposure = 1.06;

    // Vignette tipis di tepi layar (di bawah HUD)
    const v = document.createElement('div');
    v.id = 'fd-vignette';
    v.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;background:radial-gradient(ellipse at center,transparent 58%,rgba(70,40,15,.26) 100%)';
    document.body.appendChild(v);

    // Pola cahaya jendela (2 kolom x 3 baris kaca, kusen jadi bayangan gelap)
    const cv = document.createElement('canvas'); cv.width = cv.height = 512;
    const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    g.shadowColor = 'rgb(255,176,80)'; g.shadowBlur = 14; g.fillStyle = 'rgb(255,176,80)';
    const cols = 2, rows = 3, gap = 26, margin = 30;
    const pw = (512 - 2 * margin - (cols - 1) * gap) / cols;
    const ph = (512 - 2 * margin - (rows - 1) * gap) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        g.fillRect(margin + c * (pw + gap), margin + r * (ph + gap), pw, ph);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const patchMat = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0.34,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const shear = (geo, kx) => { // miringkan bidang jadi jajar genjang, seperti sinar yang menyerong
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + kx * p.getY(i));
        p.needsUpdate = true; return geo;
    };

    // 1) Jatuh di lantai (di atas karpet); sisi atas pola = paling jauh dari jendela
    const floorPatch = new THREE.Mesh(shear(new THREE.PlaneGeometry(6.0, 4.4), 0.35), patchMat);
    floorPatch.rotation.x = -Math.PI / 2;
    floorPatch.position.set(1.4, 0.055, 4.3);
    // 2) Jatuh di dinding kanan
    const wallPatch = new THREE.Mesh(shear(new THREE.PlaneGeometry(2.8, 3.2), 0.3), patchMat);
    wallPatch.rotation.y = -Math.PI / 2;
    wallPatch.position.set(8.84, 3.3, 1.0);
    for (const m of [floorPatch, wallPatch]) { m.renderOrder = 5; m.userData.noCamera = true; scene.add(m); }

    // Debu halus melayang pelan
    const n = 70, pos = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) {
        pos.set([(Math.random() - 0.5) * 12, 0.8 + Math.random() * 4.2, -2 + Math.random() * 9], i * 3);
        seed.push(Math.random() * 6.28);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({
        color: '#fff3d6', size: 0.045, transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false
    }));
    scene.add(dust);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const tick = (t) => {
        patchMat.opacity = 0.32 + Math.sin(t / 4000) * 0.04; // cahaya bergeser pelan
        const a = geo.attributes.position;
        for (let i = 0; i < n; i++) {
            a.setY(i, a.getY(i) + Math.sin(t / 2200 + seed[i]) * 0.0016);
            a.setX(i, a.getX(i) + Math.cos(t / 3100 + seed[i]) * 0.0012);
        }
        a.needsUpdate = true;
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}
