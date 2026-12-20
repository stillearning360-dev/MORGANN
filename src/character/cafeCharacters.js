
import * as THREE from 'three';

export function createCafeCharacters(scene, options = {}) {

    // ======================================
    // MATERIAL
    // ======================================

    const mat = {
        skin: new THREE.MeshStandardMaterial({ color: '#efbd9c' }),
        skin2: new THREE.MeshStandardMaterial({ color: '#dca989' }),
        sage: new THREE.MeshStandardMaterial({ color: '#829778' }),
        blue: new THREE.MeshStandardMaterial({ color: '#7296b6' }),
        navy: new THREE.MeshStandardMaterial({ color: '#34465d' }),
        pink: new THREE.MeshStandardMaterial({ color: '#df929e' }),
        brown: new THREE.MeshStandardMaterial({ color: '#75452e' }),
        black: new THREE.MeshStandardMaterial({ color: '#29242a' }),
        white: new THREE.MeshStandardMaterial({ color: '#ffffff' }),
        blush: new THREE.MeshStandardMaterial({ color: '#db858b' }),
        gold: new THREE.MeshStandardMaterial({ color: '#c5a064' })
    };

    // ======================================
    // HELPER
    // ======================================

    function sphere(parent, name, x, y, z, sx, sy, sz, material) {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(1, 24, 20),
            material
        );

        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        parent.add(mesh);
        return mesh;
    }

    // ======================================
    // WAJAH
    // ======================================

    function createFace(group, skin) {

        for (const side of [-1, 1]) {
            sphere(group, 'Eye',
                side * 0.17, 1.85, 0.39,
                0.065, 0.085, 0.045, mat.white);

            sphere(group, 'Pupil',
                side * 0.17, 1.85, 0.43,
                0.032, 0.05, 0.025, mat.black);

            sphere(group, 'Cheek',
                side * 0.29, 1.68, 0.34,
                0.08, 0.055, 0.035, mat.blush);
        }

        sphere(group, 'Nose',
            0, 1.73, 0.42,
            0.05, 0.045, 0.04, skin);

        const smile = new THREE.Mesh(
            new THREE.TorusGeometry(0.065, 0.012, 8, 20, Math.PI),
            mat.brown
        );

        smile.position.set(0, 1.62, 0.41);
        smile.rotation.z = Math.PI;
        group.add(smile);
    }

    // ======================================
    // BADAN POLOS
    // ======================================

    function createBody(group, material) {
        sphere(group, 'Plain Outfit',
            0, 1.05, 0,
            0.38, 0.46, 0.29, material);
    }

    // ======================================
    // TANGAN
    // ======================================

    function createArms(group, material, skin) {

        const left = sphere(group, 'Left Arm',
            -0.42, 1.05, 0,
            0.13, 0.30, 0.13, material);

        const right = sphere(group, 'Right Arm',
            0.42, 1.05, 0,
            0.13, 0.30, 0.13, material);

        sphere(group, 'Left Hand',
            -0.44, 0.77, 0.08,
            0.12, 0.12, 0.12, skin);

        sphere(group, 'Right Hand',
            0.44, 0.77, 0.08,
            0.12, 0.12, 0.12, skin);

        return { left, right };
    }

    // ======================================
    // KAKI KASIR
    // ======================================

    function standingLegs(group, pants = mat.white) {

        for (const side of [-1, 1]) {

            sphere(group, 'Leg',
                side * 0.15, 0.35, 0,
                0.13, 0.30, 0.13, pants);

            sphere(group, 'Shoe',
                side * 0.15, 0.09, 0.07,
                0.17, 0.10, 0.20, mat.brown);
        }
    }

    // ======================================
    // KAKI PELANGGAN - POSISI DUDUK
    // ======================================

    function seatedLegs(group, pants) {

        for (const side of [-1, 1]) {

            // PAHA NAIK KE ATAS KURSI
            sphere(group, 'Thigh',
                side * 0.16, 0.88, 0.20,
                0.15, 0.14, 0.30, pants);

            // BETIS DITEKUK KE DEPAN
            sphere(group, 'Lower Leg',
                side * 0.16, 0.64, 0.34,
                0.12, 0.23, 0.13, pants);

            // SEPATU IKUT NAIK
            sphere(group, 'Shoe',
                side * 0.16, 0.42, 0.40,
                0.16, 0.10, 0.22, mat.brown);
        }
    }

    // ======================================
    // KASIR PEREMPUAN
    // ======================================

    function createCashier() {

        const group = new THREE.Group();
        group.name = 'Cafe Cashier';

        createBody(group, mat.sage);

        sphere(group, 'Head',
            0, 1.82, 0,
            0.44, 0.46, 0.40, mat.skin);

        // Rambut sanggul
        sphere(group, 'Hair Back',
            0, 1.90, -0.17,
            0.43, 0.39, 0.30, mat.black);

        sphere(group, 'Hair Top',
            0, 2.12, -0.02,
            0.44, 0.19, 0.40, mat.black);

        sphere(group, 'Hair Bun',
            0, 2.20, -0.32,
            0.19, 0.19, 0.18, mat.black);

        createFace(group, mat.skin);

        const arms = createArms(group, mat.sage, mat.skin);
        standingLegs(group);

        scene.add(group);

        group.position.set(-10.35, 0, 1.2);
        group.rotation.y = -Math.PI / 2;

        return { group, ...arms };
    }

    // ======================================
    // PELANGGAN LAKI-LAKI
    // ======================================

    function createMaleCustomer() {

        const group = new THREE.Group();
        group.name = 'Male Cafe Customer';

        createBody(group, mat.blue);

        sphere(group, 'Head',
            0, 1.83, 0,
            0.45, 0.46, 0.41, mat.skin2);

        // Rambut pendek
        sphere(group, 'Short Hair',
            0, 2.12, -0.02,
            0.46, 0.20, 0.42, mat.black);

        sphere(group, 'Front Hair',
            0, 2.00, 0.30,
            0.31, 0.12, 0.12, mat.black);

        createFace(group, mat.skin2);
        createArms(group, mat.blue, mat.skin2);

        // Naikkan badan dan bagian atas
        group.children.forEach(part => {
            part.position.y += 0.28;
        });

        // Buat kaki setelah badan dinaikkan
        seatedLegs(group, mat.navy);

        scene.add(group);

        group.position.set(-15.6, 0, -0.6);
        group.rotation.y = Math.PI;

        return group;
    }

    // ======================================
    // PELANGGAN PEREMPUAN
    // ======================================

    function createFemaleCustomer() {

        const group = new THREE.Group();
        group.name = 'Female Cafe Customer';

        createBody(group, mat.pink);

        sphere(group, 'Head',
            0, 1.83, 0,
            0.45, 0.46, 0.41, mat.skin);

        // Rambut panjang
        sphere(group, 'Long Hair Back',
            0, 1.78, -0.19,
            0.46, 0.52, 0.30, mat.brown);

        sphere(group, 'Hair Top',
            0, 2.13, -0.02,
            0.46, 0.20, 0.42, mat.brown);

        for (const side of [-1, 1]) {
            sphere(group, 'Long Side Hair',
                side * 0.39, 1.67, -0.03,
                0.10, 0.39, 0.16, mat.brown);
        }

        // Jepit rambut
        sphere(group, 'Hair Clip',
            0.27, 2.12, 0.24,
            0.10, 0.045, 0.04, mat.gold);

        createFace(group, mat.skin);
        createArms(group, mat.pink, mat.skin);

        // Naikkan badan dan bagian atas
        group.children.forEach(part => {
            part.position.y += 0.28;
        });

        // Kaki dinaikkan mengikuti pose duduk
        seatedLegs(group, mat.pink);

        scene.add(group);

        group.position.set(-20.8, 0, 5.0);
        group.rotation.y = Math.PI;

        return group;
    }


    // ======================================
    // PELANGGAN BERJALAN (BANYAK ORANG)
    // Setiap pelanggan masuk lewat pintu, antre di kasir, membayar,
    // lalu duduk (pelanggan utama) atau pulang lewat pintu (lainnya).
    // ======================================

    const WALK_START = new THREE.Vector3(-16.5, 0, -11.5);
    const CASHIER_SPOT = new THREE.Vector3(-13.3, 0, 1.2);
    const QUEUE_SPOTS = [
        new THREE.Vector3(-13.3, 0, -2.2),
        new THREE.Vector3(-13.3, 0, -3.3),
        new THREE.Vector3(-13.3, 0, -4.4)
    ];
    const ENTER_PATH = [
        new THREE.Vector3(-16.5, 0, -4.3),
        new THREE.Vector3(-13.3, 0, -4.3)
    ];
    const EXIT_PATH = [
        new THREE.Vector3(-13.3, 0, -4.3),
        new THREE.Vector3(-16.5, 0, -4.3),
        new THREE.Vector3(-16.5, 0, -11.5)
    ];
    // Jalur tamu lewat di luar cafe (di depan pintu, sejajar dinding).
    const PASSBY_LEFT_X = -24;
    const PASSBY_RIGHT_X = -9;
    const SEAT_POS = new THREE.Vector3(-14.4, 0, -2.2);
    const SEAT_PATH = [new THREE.Vector3(-13.3, 0, -2.2), SEAT_POS];

    // Antrean kasir dipakai bersama supaya pelanggan tidak bertumpuk.
    const walkerQueue = [];
    let cashierBusy = null;

    function createWalker(cfg) {
        const group = new THREE.Group();
        group.name = cfg.name;

        const outfit = new THREE.MeshStandardMaterial({ color: cfg.outfit });
        const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair });
        const skin = cfg.skin || mat.skin;

        sphere(group, 'Walker Outfit', 0, 1.05, 0, 0.38, 0.46, 0.29, outfit);
        sphere(group, 'Walker Head', 0, 1.83, 0, 0.43, 0.46, 0.40, skin);
        sphere(group, 'Walker Hair', 0, 2.12, -0.02, 0.44, 0.20, 0.40, hairMat);

        if (cfg.longHair) {
            sphere(group, 'Walker Long Hair', 0, 1.78, -0.19, 0.46, 0.52, 0.30, hairMat);
        }

        createFace(group, skin);
        createArms(group, outfit, skin);

        const walkLegs = new THREE.Group();
        standingLegs(walkLegs);
        group.add(walkLegs);

        const sitLegs = new THREE.Group();
        seatedLegs(sitLegs, cfg.pants || mat.navy);
        sitLegs.visible = false;
        group.add(sitLegs);

        group.visible = false;
        group.position.copy(WALK_START);
        scene.add(group);

        return {
            group,
            walkLegs,
            sitLegs,
            cfg,
            state: 'idle',
            timer: 0,
            path: [],
            pathIndex: 0,
            speed: cfg.speed || 1.8,
            stride: Math.random() * 6,
            payTime: 0,
            seat: { pos: SEAT_POS, rotY: -Math.PI / 2 },
            returnPath: SEAT_PATH
        };
    }

    // ======================================
    // POSE DUDUK / BERDIRI PELANGGAN MEJA
    // ======================================

    function setSeatedPose(w) {
        w.walkLegs.visible = false;
        w.sitLegs.visible = true;
        if (w.upper) w.upper.position.y = 0;
    }

    function setStandingPose(w) {
        w.walkLegs.visible = true;
        w.sitLegs.visible = false;
        if (w.upper) w.upper.position.y = -0.28;
    }

    // Pelanggan duduk tambahan (model sama seperti pelanggan meja lainnya).
    function createSeatedCustomer(cfg) {
        const group = new THREE.Group();
        group.name = cfg.name;

        const outfit = new THREE.MeshStandardMaterial({ color: cfg.outfit });
        const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair });
        const skin = cfg.skin || mat.skin;

        createBody(group, outfit);
        sphere(group, 'Head', 0, 1.83, 0, 0.45, 0.46, 0.41, skin);
        sphere(group, 'Hair Top', 0, 2.12, -0.02, 0.46, 0.20, 0.42, hairMat);

        if (cfg.longHair) {
            sphere(group, 'Long Hair Back', 0, 1.78, -0.19, 0.46, 0.52, 0.30, hairMat);
        }
        if (cfg.bun) {
            sphere(group, 'Hair Bun', 0, 2.30, -0.10, 0.17, 0.17, 0.16, hairMat);
        }
        if (cfg.beard) {
            sphere(group, 'Beard', 0, 1.62, 0.12, 0.30, 0.14, 0.22, hairMat);
        }

        createFace(group, skin);
        createArms(group, outfit, skin);

        // Naikkan badan dan bagian atas, lalu kaki menekuk seperti pelanggan duduk.
        group.children.forEach(part => {
            part.position.y += 0.28;
        });
        seatedLegs(group, cfg.pants);

        group.position.copy(cfg.seat.pos);
        group.rotation.y = cfg.seat.rotY;
        scene.add(group);
        return group;
    }

    // Mengubah model pelanggan duduk (kaki sudah menekuk) menjadi pelanggan
    // yang bisa berdiri, berjalan ke kasir, lalu pulang.
    function createDiner(group, cfg) {
        const legNames = ['Thigh', 'Lower Leg', 'Shoe'];
        const upper = new THREE.Group();
        upper.name = 'Diner Upper Body';
        const sitLegs = new THREE.Group();
        sitLegs.name = 'Diner Seated Legs';

        [...group.children].forEach(part => {
            (legNames.includes(part.name) ? sitLegs : upper).add(part);
        });

        const walkLegs = new THREE.Group();
        walkLegs.name = 'Diner Walking Legs';
        standingLegs(walkLegs, cfg.pants);
        walkLegs.visible = false;

        group.add(upper, sitLegs, walkLegs);

        return {
            group, upper, walkLegs, sitLegs,
            cfg: {},
            state: 'seated',
            timer: 0,
            path: [],
            pathIndex: 0,
            speed: 1.8,
            stride: Math.random() * 6,
            payTime: 0,
            seat: cfg.seat,
            returnPath: cfg.returnPath
        };
    }

    function resetWalker(w, delay) {
        const queueIndex = walkerQueue.indexOf(w);
        if (queueIndex >= 0) walkerQueue.splice(queueIndex, 1);
        if (cashierBusy === w) cashierBusy = null;

        w.group.position.copy(WALK_START);
        w.group.rotation.set(0, 0, 0);
        w.group.visible = false;
        w.walkLegs.visible = true;
        w.sitLegs.visible = false;
        if (w.upper) w.upper.position.y = -0.28;
        w.state = 'idle';
        w.timer = delay;
        w.path = [];
        w.pathIndex = 0;
        w.payTime = 0;
    }

    function setLegsStanding(w) {
        w.walkLegs.children.forEach(part => {
            if (part.userData.baseZ !== undefined) part.position.z = part.userData.baseZ;
        });
        w.group.position.y = 0;
    }

    // Berjalan menuju satu titik. Mengembalikan true jika sudah sampai.
    function moveToward(w, target, delta) {
        const dx = target.x - w.group.position.x;
        const dz = target.z - w.group.position.z;
        const distance = Math.hypot(dx, dz);

        if (distance < 0.12) {
            setLegsStanding(w);
            return true;
        }

        w.group.rotation.y = Math.atan2(dx, dz);

        const step = Math.min(w.speed * delta, distance);
        w.group.position.x += (dx / distance) * step;
        w.group.position.z += (dz / distance) * step;

        // Animasi langkah: kaki bergantian + badan sedikit naik-turun
        w.stride += delta * 11;
        const swing = Math.sin(w.stride);
        w.walkLegs.children.forEach(part => {
            if (part.userData.baseZ === undefined) part.userData.baseZ = part.position.z;
            const sideSign = part.position.x > 0 ? 1 : -1;
            part.position.z = part.userData.baseZ + sideSign * swing * 0.14;
        });
        w.group.position.y = Math.abs(swing) * 0.04;
        return false;
    }

    function followPath(w, delta) {
        const target = w.path[w.pathIndex];
        if (!target) return true;
        if (moveToward(w, target, delta)) w.pathIndex++;
        return w.pathIndex >= w.path.length;
    }

    function faceCashier(w) {
        const dx = cashier.group.position.x - w.group.position.x;
        const dz = cashier.group.position.z - w.group.position.z;
        w.group.rotation.y = Math.atan2(dx, dz);
    }

    function setPath(w, path, state) {
        w.path = path;
        w.pathIndex = 0;
        w.state = state;
    }

    function updateWalker(w, delta) {
        switch (w.state) {

            case 'idle':
                w.timer -= delta;
                if (w.timer <= 0) {
                    w.group.visible = true;
                    if (w.cfg.seat) {
                        w.group.position.copy(WALK_START);
                        setPath(w, ENTER_PATH, 'enter');
                    } else {
                        // Tamu lewat: berjalan di luar cafe, melintasi depan pintu
                        // tanpa masuk dan tanpa berhenti.
                        const z = -9.3 - Math.random() * 1.6;
                        const fromLeft = Math.random() < 0.5;
                        const startX = fromLeft ? PASSBY_LEFT_X : PASSBY_RIGHT_X;
                        const endX = fromLeft ? PASSBY_RIGHT_X : PASSBY_LEFT_X;
                        w.group.position.set(startX, 0, z);
                        setPath(w, [new THREE.Vector3(endX, 0, z)], 'passby');
                    }
                }
                break;

            case 'passby':
                if (followPath(w, delta)) {
                    w.group.visible = false;
                    w.group.position.copy(WALK_START);
                    w.state = 'idle';
                    w.timer = 8 + Math.random() * 8;
                }
                break;

            case 'enter':
                if (followPath(w, delta)) {
                    // Hanya pelanggan utama yang masuk, langsung duduk dan memesan.
                    // Membayar nanti, setelah selesai makan.
                    setPath(w, w.returnPath, 'toSeat');
                }
                break;

            case 'queue': {
                const place = walkerQueue.indexOf(w);
                if (place === 0 && !cashierBusy) {
                    walkerQueue.shift();
                    cashierBusy = w;
                    setPath(w, [CASHIER_SPOT], 'toCashier');
                } else {
                    const spot = QUEUE_SPOTS[Math.min(place, QUEUE_SPOTS.length - 1)];
                    if (moveToward(w, spot, delta)) faceCashier(w);
                }
                break;
            }

            case 'toCashier':
                if (followPath(w, delta)) {
                    w.state = 'pay';
                    w.payTime = 0;
                }
                break;

            case 'pay': {
                faceCashier(w);
                const before = w.payTime;
                w.payTime += delta;

                // Membayar di kasir setelah 1 detik.
                if (before < 1 && w.payTime >= 1) {
                    options.onNpcPay?.(w.group, cashier.group);
                }

                if (w.payTime >= 3.5) {
                    cashierBusy = null;
                    setPath(w, EXIT_PATH, 'exit');
                }
                break;
            }

            case 'toSeat':
                if (followPath(w, delta)) {
                    setSeatedPose(w);
                    w.group.rotation.y = w.seat.rotY;
                    w.group.position.set(w.seat.pos.x, 0, w.seat.pos.z);
                    w.state = 'seated';
                }
                break;

            // ---- Pelanggan meja: selesai makan → kasir → bayar → pulang ----
            case 'seated':
                break;

            case 'dToWait':
                if (followPath(w, delta)) w.state = 'dWait';
                break;

            case 'dWait':
                // Menunggu kasir kosong (kasir dipakai bergantian).
                if (!cashierBusy) {
                    cashierBusy = w;
                    setPath(w, [CASHIER_SPOT], 'dToCashier');
                }
                break;

            case 'dToCashier':
                if (followPath(w, delta)) {
                    w.state = 'dPay';
                    faceCashier(w);
                    options.onDinerAtCashier?.(w.index, w.group, cashier.group);
                }
                break;

            case 'dPay':
                faceCashier(w);
                break;

            case 'exit':
                if (followPath(w, delta)) {
                    w.group.visible = false;
                    w.group.position.copy(WALK_START);
                    if (w.index !== undefined) {
                        // Pelanggan meja pergi dan nanti datang lagi sebagai tamu baru.
                        w.state = 'away';
                        w.timer = 5 + Math.random() * 3;
                    } else {
                        w.state = 'idle';
                        // Pelanggan lain datang lagi setelah jeda acak.
                        w.timer = 8 + Math.random() * 8;
                    }
                }
                break;

            case 'away':
                w.timer -= delta;
                if (w.timer <= 0) {
                    w.group.position.copy(WALK_START);
                    w.group.visible = true;
                    setStandingPose(w);
                    setPath(w, [...ENTER_PATH, ...w.returnPath], 'toSeat');
                }
                break;

            default:
                break;
        }
    }

    const skin2 = mat.skin2;
    const walkers = [
        // Pelanggan utama: membayar lalu duduk di meja makan.
        createWalker({
            name: 'Cafe Walking Customer',
            outfit: '#c58b58', hair: '#9a5736', seat: true,
            startDelay: 0, speed: 1.8
        }),
        createWalker({
            name: 'Cafe Passerby Blue',
            outfit: '#6c8fb5', hair: '#2a2023', skin: skin2, pants: mat.navy,
            startDelay: 6, speed: 2.0
        }),
        createWalker({
            name: 'Cafe Passerby Rose',
            outfit: '#b66a7a', hair: '#4a2c1e', longHair: true,
            startDelay: 13, speed: 1.7
        }),
        createWalker({
            name: 'Cafe Passerby Green',
            outfit: '#7a9a68', hair: '#c8a15a', skin: skin2,
            startDelay: 20, speed: 1.9
        })
    ];

    const mainWalker = walkers[0];
    const npc = mainWalker.group;

    // Mengulang kedatangan semua pelanggan (dipanggil saat permainan dimulai).
    function resetNPC() {
        walkerQueue.length = 0;
        cashierBusy = null;
        walkers.forEach(w => resetWalker(w, w.cfg.startDelay));
        tableDiners.forEach(resetTableDiner);
    }

    function updateNPC(delta) {
        walkers.forEach(w => updateWalker(w, delta));
        tableDiners.forEach(d => updateWalker(d, delta));
    }


    // ======================================
    // MEMBUAT KARAKTER
    // ======================================

    const cashier = createCashier();
    const customer1 = createMaleCustomer();
    const customer2 = createFemaleCustomer();

    // Tiga pelanggan meja: 0 = laki-laki, 1 = perempuan, 2 = pelanggan utama.
    const maleDiner = createDiner(customer1, {
        pants: mat.navy,
        seat: { pos: new THREE.Vector3(-15.6, 0, -0.6), rotY: Math.PI },
        returnPath: [
            new THREE.Vector3(-13.3, 0, -0.6),
            new THREE.Vector3(-14.5, 0, -0.6),
            new THREE.Vector3(-15.6, 0, -0.6)
        ]
    });
    maleDiner.index = 0;
    maleDiner.leavePath = [
        new THREE.Vector3(-14.1, 0, -0.6),
        new THREE.Vector3(-13.3, 0, -0.6)
    ];

    const femaleDiner = createDiner(customer2, {
        pants: mat.pink,
        seat: { pos: new THREE.Vector3(-20.8, 0, 5.0), rotY: Math.PI },
        returnPath: [
            new THREE.Vector3(-12.7, 0, -3.0),
            new THREE.Vector3(-12.7, 0, 6.15),
            new THREE.Vector3(-19.2, 0, 6.15),
            new THREE.Vector3(-19.2, 0, 5.0),
            new THREE.Vector3(-20.8, 0, 5.0)
        ]
    });
    femaleDiner.index = 1;
    femaleDiner.leavePath = [
        new THREE.Vector3(-19.2, 0, 5.0),
        new THREE.Vector3(-19.2, 0, 6.15),
        new THREE.Vector3(-13.3, 0, 6.15),
        new THREE.Vector3(-13.3, 0, 2.6)
    ];

    mainWalker.index = 2;
    mainWalker.leavePath = [
        new THREE.Vector3(-13.3, 0, -2.2),
        new THREE.Vector3(-13.3, 0, -0.6)
    ];

    // Dua pelanggan tambahan: meja 2 (laki-laki) dan meja 3 (perempuan).
    const seatA = { pos: new THREE.Vector3(-20.8, 0, -0.6), rotY: Math.PI };
    const customer4 = createSeatedCustomer({
        name: 'Male Cafe Customer 2',
        outfit: '#7a9a68', hair: '#2a2023', skin: mat.skin2, pants: mat.brown,
        beard: true, seat: seatA
    });
    const dinerA = createDiner(customer4, {
        pants: mat.brown,
        seat: seatA,
        returnPath: [
            new THREE.Vector3(-12.7, 0, -3.0),
            new THREE.Vector3(-12.7, 0, 1.2),
            new THREE.Vector3(-19.2, 0, 1.2),
            new THREE.Vector3(-19.2, 0, -0.6),
            new THREE.Vector3(-20.8, 0, -0.6)
        ]
    });
    dinerA.index = 3;
    dinerA.leavePath = [
        new THREE.Vector3(-19.2, 0, -0.6),
        new THREE.Vector3(-19.2, 0, 1.2),
        new THREE.Vector3(-13.3, 0, 1.2),
        new THREE.Vector3(-13.3, 0, 2.6)
    ];

    const seatB = { pos: new THREE.Vector3(-15.6, 0, 5.0), rotY: Math.PI };
    const customer5 = createSeatedCustomer({
        name: 'Female Cafe Customer 2',
        outfit: '#e0b24f', hair: '#3a2418', pants: mat.navy,
        longHair: true, bun: true, seat: seatB
    });
    const dinerB = createDiner(customer5, {
        pants: mat.navy,
        seat: seatB,
        returnPath: [
            new THREE.Vector3(-12.7, 0, -3.0),
            new THREE.Vector3(-12.7, 0, 5.0),
            new THREE.Vector3(-14.5, 0, 5.0),
            new THREE.Vector3(-15.6, 0, 5.0)
        ]
    });
    dinerB.index = 4;
    dinerB.leavePath = [
        new THREE.Vector3(-14.5, 0, 5.0),
        new THREE.Vector3(-13.3, 0, 5.0),
        new THREE.Vector3(-13.3, 0, 2.6)
    ];

    const diners = [maleDiner, femaleDiner, mainWalker, dinerA, dinerB];
    const tableDiners = [maleDiner, femaleDiner, dinerA, dinerB];

    function resetTableDiner(d) {
        if (cashierBusy === d) cashierBusy = null;
        d.group.visible = true;
        d.group.position.set(d.seat.pos.x, 0, d.seat.pos.z);
        d.group.rotation.set(0, d.seat.rotY, 0);
        setSeatedPose(d);
        d.state = 'seated';
        d.path = [];
        d.pathIndex = 0;
    }

    // Pelanggan berdiri dan berjalan ke kasir setelah selesai makan.
    function sendDinerToCashier(index) {
        const d = diners[index];
        if (!d || d.state !== 'seated') return false;
        setStandingPose(d);
        setPath(d, d.leavePath, 'dToWait');
        return true;
    }

    // Pembayaran selesai: pelanggan pulang lewat pintu.
    function finishDinerPayment(index) {
        const d = diners[index];
        if (!d) return;
        if (cashierBusy === d) cashierBusy = null;
        setPath(d, EXIT_PATH, 'exit');
    }

    const isDinerSeated = (index) => diners[index]?.state === 'seated';

    // Semua pelanggan mulai dari kondisi awal.
    resetNPC();

    // ======================================
    // ANIMASI IDLE
    // ======================================

    function update(delta, elapsedTime) {

        const t = elapsedTime;

        updateNPC(delta);

        cashier.group.rotation.z =
            Math.sin(t * 1.5) * 0.01;

        cashier.left.rotation.z =
            Math.sin(t * 2) * 0.05;

        cashier.right.rotation.z =
            -Math.sin(t * 2) * 0.05;

        customer1.rotation.z =
            Math.sin(t * 1.5) * 0.006;

        customer2.rotation.z =
            Math.sin(t * 1.7) * 0.006;
    }

  return {
    cashier: cashier.group,
    customers: [customer1, customer2, npc, customer4, customer5],
    walker: npc,
    walkers: [...walkers.map(w => w.group), ...tableDiners.map(d => d.group)],
    sendDinerToCashier,
    finishDinerPayment,
    isDinerSeated,
    resetNPC,
    resetMainNPC: () => resetWalker(mainWalker, 0),
    isNpcDone: () => mainWalker.state === 'seated',
    update
    };
}