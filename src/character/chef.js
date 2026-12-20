
import * as THREE from 'three';

export function createChef(scene) {
    const chef = new THREE.Group();

    const chefMat = {
        skin: new THREE.MeshStandardMaterial({ color: '#ffdfc2' }),
        white: new THREE.MeshStandardMaterial({ color: '#fffaf0' }),
        pink: new THREE.MeshStandardMaterial({ color: '#f58fa3' }),
        darkPink: new THREE.MeshStandardMaterial({ color: '#e96e89' }),
        black: new THREE.MeshStandardMaterial({ color: '#29232a' }),
        brown: new THREE.MeshStandardMaterial({ color: '#79513e' }),
        shoe: new THREE.MeshStandardMaterial({ color: '#79513e' }),
        apron: new THREE.MeshStandardMaterial({ color: '#f49bad' })
    };

    function chefSphere(name, x, y, z, sx, sy, sz, material) {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 32),
            material
        );
        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        chef.add(mesh);
        return mesh;
    }

    function chefBox(name, x, y, z, w, h, d, material) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            material
        );
        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        chef.add(mesh);
        return mesh;
    }

    function chefCylinder(name, x, y, z, radius, height, material) {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(radius, radius, height, 32),
            material
        );
        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        chef.add(mesh);
        return mesh;
    }

    // BADAN KOKI
    chefSphere('Chef Body', 0, 0.85, 0, 0.42, 0.55, 0.3, chefMat.white);

    chefBox('Chef Shirt Detail', 0, 0.9, 0.29, 0.08, 0.5, 0.025, chefMat.pink);

    for (let y of [0.85, 1.05]) {
        chefSphere('Shirt Button', 0, y, 0.32, 0.035, 0.035, 0.025, chefMat.darkPink);
    }

    // KEPALA DAN RAMBUT
    chefSphere('Chef Head', 0, 1.65, 0, 0.65, 0.62, 0.58, chefMat.skin);
    chefSphere('Left Hair', -0.55, 1.85, -0.02, 0.13, 0.25, 0.35, chefMat.brown);
    chefSphere('Right Hair', 0.55, 1.85, -0.02, 0.13, 0.25, 0.35, chefMat.brown);

    // MATA
    for (const x of [-0.23, 0.23]) {
        chefSphere('Eye White', x, 1.72, 0.49, 0.115, 0.15, 0.07, chefMat.white);
        chefSphere('Eye Pupil', x, 1.71, 0.55, 0.065, 0.095, 0.04, chefMat.black);
        chefSphere('Eye Shine', x - 0.02, 1.75, 0.585, 0.025, 0.035, 0.015, chefMat.white);
    }

    // PIPI, HIDUNG, DAN SENYUM
    chefSphere('Left Cheek', -0.4, 1.48, 0.43, 0.13, 0.08, 0.04, chefMat.pink);
    chefSphere('Right Cheek', 0.4, 1.48, 0.43, 0.13, 0.08, 0.04, chefMat.pink);
    chefSphere('Chef Nose', 0, 1.53, 0.56, 0.07, 0.055, 0.05, chefMat.pink);

    const smileCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.12, 1.42, 0.555),
        new THREE.Vector3(0, 1.37, 0.59),
        new THREE.Vector3(0.12, 1.42, 0.555)
    ]);

    const smile = new THREE.Mesh(
        new THREE.TubeGeometry(smileCurve, 20, 0.018, 8, false),
        chefMat.brown
    );
    chef.add(smile);

    // TOPI KOKI
    chefCylinder('Chef Hat Base', 0, 2.27, 0, 0.4, 0.17, chefMat.white);
    chefCylinder('Chef Hat Tall', 0, 2.48, 0, 0.29, 0.35, chefMat.white);
    chefSphere('Chef Hat Puff Center', 0, 2.67, 0, 0.28, 0.2, 0.28, chefMat.white);
    chefSphere('Chef Hat Puff Left', -0.2, 2.58, 0, 0.18, 0.17, 0.2, chefMat.white);
    chefSphere('Chef Hat Puff Right', 0.2, 2.58, 0, 0.18, 0.17, 0.2, chefMat.white);

    // CELEMEK
    chefSphere('Chef Apron', 0, 0.83, 0.3, 0.31, 0.43, 0.08, chefMat.apron);
    chefBox('Apron Pocket', 0, 0.78, 0.385, 0.2, 0.17, 0.035, chefMat.darkPink);

    // TANGAN
    const leftArm = chefSphere('Left Arm', -0.48, 0.95, 0, 0.15, 0.35, 0.15, chefMat.white);
    leftArm.rotation.z = -0.5;

    const rightArm = chefSphere('Right Arm', 0.48, 0.95, 0, 0.15, 0.35, 0.15, chefMat.white);
    rightArm.rotation.z = 0.5;

    chefSphere('Left Hand', -0.62, 0.69, 0.03, 0.15, 0.14, 0.14, chefMat.skin);
    chefSphere('Right Hand', 0.62, 0.69, 0.03, 0.15, 0.14, 0.14, chefMat.skin);

    // KAKI DAN PIVOT ANIMASI
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.19, 0.35, 0);
    chef.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.19, 0.35, 0);
    chef.add(rightLegPivot);

    const leftLeg = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), chefMat.white);
    leftLeg.scale.set(0.14, 0.28, 0.14);
    leftLeg.position.y = -0.13;
    leftLegPivot.add(leftLeg);

    const leftShoe = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), chefMat.shoe);
    leftShoe.scale.set(0.2, 0.12, 0.27);
    leftShoe.position.set(0, -0.27, 0.08);
    leftLegPivot.add(leftShoe);

    const rightLeg = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), chefMat.white);
    rightLeg.scale.set(0.14, 0.28, 0.14);
    rightLeg.position.y = -0.13;
    rightLegPivot.add(rightLeg);

    const rightShoe = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 24), chefMat.shoe);
    rightShoe.scale.set(0.2, 0.12, 0.27);
    rightShoe.position.set(0, -0.27, 0.08);
    rightLegPivot.add(rightShoe);

    // POSISI KARAKTER
    chef.position.set(0, 0, 3.4);
    chef.rotation.y = Math.PI;
    scene.add(chef);

    return {
        chef,
        leftArm,
        rightArm,
        leftLegPivot,
        rightLegPivot,
        chefBaseY: chef.position.y
    };
}
