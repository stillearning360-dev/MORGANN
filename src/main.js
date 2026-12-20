import { applyTheme } from './ui/theme.js';
import * as THREE from 'three';
import { createCafeInterior } from './cafe/cafeInterior.js';
import { createKitchenDecor } from './cafe/cafeDecor.js';
import { createAmbience } from './cafe/cafeAmbience.js';
import { initHudToggle } from './ui/hudToggle.js';
import { createChef } from './character/chef.js';
import { createCafeCharacters } from './character/cafeCharacters.js';
import { gameState } from './game/gameState.js';
import { recipes } from './game/orders.js';
import { kitchenQuizQuestions } from './game/quiz.js';  
import {
    updateGameHUD as renderGameHUD,
    showGameMessage as renderGameMessage,
    celebrateOrder as renderCelebrateOrder,
    renderGameScreen
} from './ui/gameUI.js';
import { createCafeSideRoom } from './cafe/cafeSideRoom.js';
import { createCafeDoors } from './cafe/cafeDoors.js';
import { playPaymentAnimation, formatRupiah } from './ui/payment.js';
import { createFoodModel, createDrinkModel, disposeFoodModel } from './game/foodModels.js';
import { playTone, playChop, playOrderBell, updateAudio, setupSoundControls } from './game/audio.js';
import { createCookingFx, createEating } from './game/actionFx.js';
import { createMainMenu } from './ui/mainMenu.js';
import { GAME_TITLE } from './game/config.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createFloorTextures, createWallTextures, createWoodTextures, applyTextures } from './game/textures.js';
import { createMenuBooks } from './cafe/menuBookProp.js';
import { createMenuBook } from './ui/menuBook.js';
import { TABLES, CHAIR_SIDE, CHAIR_FRONT } from './cafe/cafeLayout.js';
import { LEVELS, getLevel, getUnlockedLevel, unlockLevel, getStars, saveStars, isEndlessUnlocked } from './game/levels.js';
import { createPrepMinigame } from './game/minigames.js';
import { createCookMinigame } from './game/cookGames.js';
import { applyOrderMods, patienceScaleFor, requestInfo, isRequestMet, drinkIngredient, DRINKS } from './game/orderMods.js';
import { createEvents } from './game/events.js';
import { createStove } from './game/stove.js';
import { effects, addToWallet, getWallet } from './game/upgrades.js';
import { createShop } from './ui/shop.js';
import { createOrderBubble } from './game/orderBubble.js';
import { initLevelHUD, updateLevelHUD, playTicketAnimation, showLevelBanner } from './ui/levelUI.js';
import './style.css';

// ===============================
// 1. SCENE
// ===============================
const scene = new THREE.Scene();
scene.background = new THREE.Color('#c9e9ed');

// ===============================
// 2. CAMERA
// ===============================
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(11, 9, 13);
camera.lookAt(0, 2, 0);
let cameraMode = 3;

let cameraYaw = 0;
let cameraPitch = 0;
let isDraggingCamera = false;
let lastPointerX = 0;
let lastPointerY = 0;
const mouseSensitivity = 0.005;
let thirdPersonDistance = 9;

// ===============================
// 3. RENDERER
// ===============================
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);

// ===============================
// 4. MATERIAL DAN TEKSTUR COZY
// ===============================

function makePatternTexture(type, baseColor, detailColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    if (type === 'tile') {
        const tile = 128;

        for (let y = 0; y < 512; y += tile) {
            for (let x = 0; x < 512; x += tile) {
                ctx.fillStyle =
                    ((x / tile + y / tile) % 2 === 0)
                    ? '#eadfc9' : '#e5d8c0';

                ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
            }
        }

        ctx.strokeStyle = detailColor;
        ctx.lineWidth = 3;

        for (let i = 0; i <= 512; i += tile) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, 512);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(512, i);
            ctx.stroke();
        }

    } else if (type === 'wood') {
        for (let y = 12; y < 512; y += 28) {
            ctx.strokeStyle =
                y % 56 === 12 ? '#a77a59' : detailColor;

            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(130, y - 7, 300, y + 8, 512, y - 2);
            ctx.stroke();
        }

        for (let x = 0; x < 512; x += 170) {
            ctx.strokeStyle = 'rgba(90,55,35,0.16)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 512);
            ctx.stroke();
        }

    } else if (type === 'marble') {
        for (let i = 0; i < 18; i++) {
            ctx.strokeStyle = i % 2
                ? 'rgba(190,165,135,0.22)'
                : 'rgba(255,255,255,0.65)';

            ctx.lineWidth = 2 + (i % 3);
            ctx.beginPath();

            const y = i * 31;

            ctx.moveTo(0, y);
            ctx.bezierCurveTo(150, y - 24, 310, y + 28, 512, y - 8);
            ctx.stroke();
        }

    } else if (type === 'wall') {
        for (let i = 0; i < 900; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;

            ctx.fillStyle = i % 2
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(150,120,90,0.045)';

            ctx.fillRect(x, y, 2, 2);
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    return texture;
}

const floorTexture = makePatternTexture(
    'tile', '#eadfc9', '#d6c7ae'
);
floorTexture.repeat.set(4, 3);

const wallTexture = makePatternTexture(
    'wall', '#f3e5cf', '#e5d5bd'
);
wallTexture.repeat.set(2, 2);

const woodTexture = makePatternTexture(
    'wood', '#9b704f', '#c0916b'
);
woodTexture.repeat.set(1, 1);

const marbleTexture = makePatternTexture(
    'marble', '#f1e5d1', '#cdbb9f'
);
marbleTexture.repeat.set(2, 1);

const mat = {
    floor: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: floorTexture,
        roughness: 0.9
    }),

    wall: new THREE.MeshStandardMaterial({
        color: '#fffaf0',
        map: wallTexture,
        roughness: 1
    }),

    pink: new THREE.MeshStandardMaterial({
        color: '#d98b7d',
        roughness: 0.78
    }),

    cream: new THREE.MeshStandardMaterial({
        color: '#fffaf0',
        map: marbleTexture,
        roughness: 0.65
    }),

    wood: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: woodTexture,
        roughness: 0.82
    }),

    green: new THREE.MeshStandardMaterial({
        color: '#9aaa91',
        roughness: 0.8
    }),

    red: new THREE.MeshStandardMaterial({
        color: '#b96b55',
        roughness: 0.8
    }),

    yellow: new THREE.MeshStandardMaterial({
        color: '#e5b85c',
        roughness: 0.65
    }),

    metal: new THREE.MeshStandardMaterial({
        color: '#b7b4a8',
        metalness: 0.35,
        roughness: 0.45
    }),

    black: new THREE.MeshStandardMaterial({
        color: '#3d3935',
        roughness: 0.5
    }),

    white: new THREE.MeshStandardMaterial({
        color: '#fffaf0',
        roughness: 0.75
    }),

    orange: new THREE.MeshStandardMaterial({
        color: '#d98245',
        roughness: 0.75
    })
};

// Tekstur berkualitas tinggi (tegel bermotif, plester, serat kayu) + bump map
applyTextures(mat.floor, createFloorTextures(renderer), { bumpScale: 2.2, roughness: 0.62 });
mat.floor.map.repeat.set(7, 5.5);
mat.floor.bumpMap.repeat.set(7, 5.5);
applyTextures(mat.wall, createWallTextures(renderer), { bumpScale: 1.4, roughness: 0.96 });
applyTextures(mat.wood, createWoodTextures(renderer), { bumpScale: 1.6, roughness: 0.7 });
mat.wood.color.set('#b98a62');

// Peta lingkungan: memberi pantulan lembut pada logam, kaca, dan lantai mengilap
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;
pmrem.dispose();

// ===============================
// 5. FUNGSI MEMBUAT KOTAK
// ===============================
function createBox(name, x, y, z, w, h, d, material) {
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

// ===============================
// 6. FUNGSI MEMBUAT SILINDER
// ===============================
function createCylinder(name, x, y, z, radius, height, material) {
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

createCafeSideRoom(scene);

// Buku menu 3D di setiap meja pelanggan
createMenuBooks(scene, TABLES, recipes);

// MEMBUAT KASIR DAN PELANGGAN CAFE
// Saat pelanggan yang berjalan membayar di kasir, munculkan efek koin 3D.
const cafeCharacters = createCafeCharacters(scene, {
    // Pelanggan meja sudah tiba di kasir → mulai animasi pembayaran.
    onDinerAtCashier: (index) => beginMealPayment(index),
    onNpcPay: (npc, cashier) => {
        const at = cashier.position.clone();
        at.x -= 0.6;
        at.y = 1.9;
        spawnCoinBurst(at, 10, 'Lunas!');
        pulsePOS();
        playGameTone(1046, 0.08);
        setTimeout(() => playGameTone(1318, 0.12), 90);
    }
});

// PINTU CAFE BERANIMASI (pintu utama + pintu ayun dapur)
const cafeDoors = createCafeDoors(scene, {
    onEntranceOpen: () => {
        // Bunyi lonceng pintu: ting-ting
        playGameTone(1568, 0.35, 'sine');
        setTimeout(() => playGameTone(2093, 0.45, 'sine'), 120);
    },
    onSwingOpen: () => playGameTone(240, 0.12, 'triangle')
});

// -----------------------------------------------------
// 18. PENCAHAYAAN FINAL
// -----------------------------------------------------

const ambientLight = new THREE.AmbientLight(
    '#fff1dc',
    0.5
);

scene.add(ambientLight);

const hemisphereLight = new THREE.HemisphereLight(
    '#fff5e6',
    '#b9a18a',
    0.7
);

scene.add(hemisphereLight);

const sunLight = new THREE.DirectionalLight(
    '#ffe4bd',
    2
);

sunLight.position.set(-5, 10, 6);
sunLight.castShadow = true;

sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -10;
sunLight.shadow.camera.right = 10;
sunLight.shadow.camera.top = 10;
sunLight.shadow.camera.bottom = -10;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.03;
sunLight.shadow.radius = 4;

scene.add(sunLight);

// MEMBUAT INTERIOR CAFE
createCafeInterior(scene, mat, createBox, createCylinder);
const decorStart = scene.children.length;
createKitchenDecor(scene, createBox, createCylinder);
createAmbience(scene, renderer);
scene.children.slice(decorStart).forEach((o) => o.traverse((c) => { c.userData.noCamera = true; }));

// MEMBUAT KARAKTER KOKI
const {
    chef,
    leftArm,
    rightArm,
    leftLegPivot,
    rightLegPivot,
    chefBaseY
} = createChef(scene);

// ============================================
// 21. KONTROL KEYBOARD
// ============================================

// PENYIMPAN INPUT KEYBOARD
const keys = {};

// PENGATURAN LOMPATAN KARAKTER
let isJumping = false;
let jumpVelocity = 0;

const jumpPower = 7;
const moveSpeed = 4; 
const gravity = 18;

window.addEventListener('keydown', (event) => {
    keys[event.code] = true;

    if (event.code === 'KeyV' && !event.repeat) {
        cameraMode = cameraMode === 3 ? 1 : 3;
    }

    if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft',
         'ArrowRight', 'Space'].includes(event.code)
    ) {
        event.preventDefault();
    }

    if (event.code === 'Space' && gameState.active && gameState.actionTimer <= 0 && !isJumping) {
        isJumping = true;
        jumpVelocity = jumpPower;
    }
});

window.addEventListener('keyup', (event) => {
    keys[event.code] = false;
});

// Lepas semua tombol saat jendela kehilangan fokus agar chef tidak "macet" berjalan.
window.addEventListener('blur', () => {
    for (const code in keys) keys[code] = false;
});

// Pastikan halaman menerima input keyboard (penting jika game dibuka di dalam panel/iframe).
renderer.domElement.tabIndex = 0;
renderer.domElement.style.outline = 'none';
renderer.domElement.addEventListener('pointerdown', () => {
    window.focus();
    renderer.domElement.focus({ preventScroll: true });
});

// Tombol arah di layar (muncul otomatis di layar sentuh)
const dpad = document.createElement('div');
dpad.id = 'mn-dpad';
dpad.innerHTML = `
  <style>
    #mn-dpad { position:fixed; right:18px; bottom:90px; z-index:44; display:none; grid-template-columns:repeat(3,54px); grid-template-rows:repeat(3,54px); gap:6px; touch-action:none; user-select:none; }
    @media (pointer:coarse) { #mn-dpad { display:grid; } }
    body.fd-in-menu #mn-dpad { display:none !important; }
    #mn-dpad button { border:2px solid #2b1d14; border-radius:12px; background:rgba(243,230,201,.92); color:#2b1d14; font:900 20px system-ui; box-shadow:2px 2px 0 #2b1d14; touch-action:none; }
    #mn-dpad button:active { background:#e6a21f; transform:translate(1px,1px); box-shadow:1px 1px 0 #2b1d14; }
  </style>
  <span></span><button data-k="KeyW">▲</button><span></span>
  <button data-k="KeyA">◀</button><button data-k="KeyE">E</button><button data-k="KeyD">▶</button>
  <span></span><button data-k="KeyS">▼</button><span></span>`;
document.body.appendChild(dpad);
dpad.querySelectorAll('button').forEach((b) => {
    const code = b.dataset.k;
    const down = (e) => {
        e.preventDefault();
        if (code === 'KeyE') window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
        else keys[code] = true;
    };
    const up = (e) => {
        e.preventDefault();
        if (code === 'KeyE') window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
        else keys[code] = false;
    };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('pointercancel', up);
});

// ============================================
// 22. KONTROL KAMERA DENGAN MOUSE
// ============================================

renderer.domElement.style.cursor = 'grab';
renderer.domElement.style.touchAction = 'none';

renderer.domElement.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;

    isDraggingCamera = true;

    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
    renderer.domElement.style.cursor = 'grabbing';
});

renderer.domElement.addEventListener('pointermove', (event) => {
    if (!isDraggingCamera) return;

    const deltaX = event.clientX - lastPointerX;
    const deltaY = event.clientY - lastPointerY;

    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    cameraYaw += deltaX * mouseSensitivity;

    cameraPitch = THREE.MathUtils.clamp(
        cameraPitch - deltaY * mouseSensitivity,
        -0.55,
        0.55
    );
});

function stopCameraDrag() {
    isDraggingCamera = false;
    renderer.domElement.style.cursor = 'grab';
}

renderer.domElement.addEventListener('pointerup', stopCameraDrag);
renderer.domElement.addEventListener('pointercancel', stopCameraDrag);
renderer.domElement.addEventListener('lostpointercapture', stopCameraDrag);

// Zoom menggunakan scroll khusus POV 3
renderer.domElement.addEventListener('wheel', (event) => {
    if (cameraMode !== 3) return;

    event.preventDefault();

    thirdPersonDistance = THREE.MathUtils.clamp(
        thirdPersonDistance + event.deltaY * 0.01,
        6,
        13
    );
}, { passive: false });

// ============================================
// SISTEM TABRAKAN OBJEK DAPUR
// ============================================

const obstacles = [
    // Kabinet bawah dapur
    { minX: -4.8, maxX: 4.8, minZ: -5.3, maxZ: -3.65 },

    // Kulkas
    { minX: 3.8, maxX: 6.2, minZ: -5.5, maxZ: -3.3 },

    // Meja tengah dapur
    { minX: -2.5, maxX: 2.5, minZ: -1.0, maxZ: 2.0 },

    // Dinding kiri dapur sebelum pintu
    { minX: -9.3, maxX: -8.7, minZ: -5.5, maxZ: 4.5 },

    // Dinding kiri dapur setelah pintu
    { minX: -9.3, maxX: -8.7, minZ: 6.7, maxZ: 8.1 },

    // Dinding luar kiri cafe
    { minX: -24.3, maxX: -23.7, minZ: -5.5, maxZ: 8 },

    // Dinding belakang cafe
    { minX: -24, maxX: -9, minZ: -5.8, maxZ: -5.2 },

    // Dinding depan cafe
    { minX: -24, maxX: -9, minZ: 7.85, maxZ: 8.15 },

// ============================================
// FURNITURE CAFE - TABLE + CHAIR COLLISION
// ============================================

// MEJA + KURSI MAKAN CAFE (dihitung dari cafe/cafeLayout.js)
...TABLES.flatMap(([x, z]) => [
    // meja
    { minX: x - 0.7, maxX: x + 0.7, minZ: z - 0.7, maxZ: z + 0.7 },
    // kursi depan
    { minX: x - 0.45, maxX: x + 0.45, minZ: z + CHAIR_FRONT - 0.85, maxZ: z + CHAIR_FRONT + 0.05 },
    // kursi kiri
    { minX: x - CHAIR_SIDE - 0.45, maxX: x - CHAIR_SIDE + 0.45, minZ: z - 0.45, maxZ: z + 0.45 },
    // kursi kanan
    { minX: x + CHAIR_SIDE - 0.45, maxX: x + CHAIR_SIDE + 0.45, minZ: z - 0.45, maxZ: z + 0.45 }
]),

    // MEJA KASIR
    {
        minX: -11.9,
        maxX: -10.5,
        minZ: -0.3,
        maxZ: 2.7
    }
];


// Kedalaman tumpang-tindih chef dengan furnitur (0 = bebas). Dipakai agar chef
// yang tersangkut tipis di tepi meja tetap bisa melangkah keluar.
function overlapDepth(x, z) {
    const radius = 0.35;
    let depth = 0;
    for (const o of obstacles) {
        if (
            x + radius > o.minX && x - radius < o.maxX &&
            z + radius > o.minZ && z - radius < o.maxZ
        ) {
            const d = Math.min(
                x + radius - o.minX, o.maxX - (x - radius),
                z + radius - o.minZ, o.maxZ - (z - radius)
            );
            depth = Math.max(depth, d);
        }
    }
    return depth;
}

function canStep(fromX, fromZ, toX, toZ) {
    if (!isPositionBlocked(toX, toZ)) return true;
    // Sedang menempel di furnitur: boleh melangkah asal tidak makin dalam.
    return overlapDepth(toX, toZ) <= overlapDepth(fromX, fromZ);
}

function isPositionBlocked(x, z) {
    const radius = 0.35;

    return obstacles.some(obstacle => (
        x + radius > obstacle.minX &&
        x - radius < obstacle.maxX &&
        z + radius > obstacle.minZ &&
        z - radius < obstacle.maxZ
    ));
}

// ============================================
// FOODIE DASH - CORE COOKING GAMEPLAY
// ============================================


const stationPoints = [
    // Meja persiapan: sisi depan meja island, dekat talenan dan bahan makanan.
    { id: 'prep', name: 'MEJA PERSIAPAN', action: 'E · POTONG BAHAN', x: -1.25, z: 2.15, stage: 0, color: '#e7b76a' },
    // Kompor: di depan kompor yang berada pada dinding belakang dapur.
    { id: 'cook', name: 'KOMPOR', action: 'E · MASAK PESANAN', x: 0.0, z: -2.55, stage: 1, color: '#d77d61' },
    // Area penyajian: ujung kanan island, di luar sisi meja agar dapat didekati.
    { id: 'serve', name: 'AREA PENYAJIAN', action: 'E · SAJIKAN', x: 2.65, z: 0.45, stage: 2, color: '#91a783' }
];

const gameplayStyle = document.createElement('style');
gameplayStyle.textContent = `
    #fd-hud { position:fixed; inset:0; z-index:20; pointer-events:none; font-family:Inter,system-ui,sans-serif; color:#45372c; }
    #fd-celebration { position:fixed; inset:0; z-index:999; pointer-events:none; overflow:hidden; }
    .fd-confetti { position:absolute; top:-24px; width:10px; height:16px; border-radius:3px; animation:fd-confetti-fall 2.4s ease-in forwards; }
    @keyframes fd-confetti-fall { 0% { transform:translateY(-5vh) rotate(0deg); opacity:1; } 100% { transform:translateY(110vh) rotate(760deg); opacity:0; } }
    #fd-celebration-text { position:absolute; top:38%; left:50%; transform:translate(-50%,-50%) scale(.6); color:#fffaf0; background:rgba(82,111,73,.96); border:3px solid #f5d98b; border-radius:22px; padding:18px 26px; text-align:center; font-size:clamp(20px,4vw,34px); font-weight:1000; text-shadow:0 2px 4px #0003; box-shadow:0 12px 35px #0004; white-space:nowrap; animation:fd-pop .55s cubic-bezier(.2,1.5,.5,1) forwards; }
    @keyframes fd-pop { to { transform:translate(-50%,-50%) scale(1); } }
    #fd-topbar { position:absolute; top:16px; left:50%; transform:translateX(-50%); display:flex; gap:10px; align-items:center; padding:10px 14px; border:1px solid rgba(110,79,53,.16); border-radius:18px; background:rgba(255,249,237,.92); box-shadow:0 8px 28px #503c2a20; backdrop-filter:blur(12px); }
    .fd-stat { min-width:76px; text-align:center; } .fd-stat small { display:block; font-size:10px; letter-spacing:1.2px; font-weight:800; color:#94785d; } .fd-stat strong { font-size:19px; font-weight:900; }
    .fd-sep { width:1px; height:32px; background:#ddcfb9; }
    #fd-order { position:absolute; top:92px; left:18px; width:min(300px,calc(100vw - 36px)); padding:15px 17px; border-radius:18px; background:rgba(255,249,237,.94); box-shadow:0 8px 28px #503c2a20; border:1px solid rgba(110,79,53,.14); }
    #fd-order .eyebrow { font-size:10px; letter-spacing:1.5px; font-weight:900; color:#9b7854; }
    #fd-order-title { font-size:20px; font-weight:900; margin:4px 0 2px; }
    #fd-order-desc { font-size:12px; line-height:1.45; color:#806c59; }
    #fd-progress { height:7px; border-radius:10px; background:#e8dece; overflow:hidden; margin-top:11px; } #fd-progress-fill { height:100%; width:0%; background:linear-gradient(90deg,#91a783,#c6a36e); transition:width .25s; }
    #fd-stage { margin-top:8px; font-size:11px; font-weight:800; color:#718365; }
    #fd-ingredients { margin-top:7px; font-size:11px; font-weight:900; color:#8a6846; }
    #fd-fridge-ingredients { display:flex; flex-wrap:wrap; gap:5px; margin-top:8px; }
    .fd-fridge-item { padding:5px 7px; border-radius:8px; background:#eee4d3; color:#745d45; font-size:10px; font-weight:800; }
    .fd-fridge-item.collected { background:#dce8d4; color:#55714c; text-decoration:line-through; }
    #fd-hint { position:absolute; bottom:28px; left:50%; transform:translateX(-50%); padding:11px 18px; border-radius:14px; background:rgba(55,45,36,.88); color:#fff8e9; font-size:13px; font-weight:800; letter-spacing:.3px; box-shadow:0 6px 20px #0003; white-space:nowrap; }
    #fd-toast { position:absolute; top:23%; left:50%; transform:translate(-50%,-10px); opacity:0; padding:12px 20px; border-radius:14px; color:#fffaf0; background:#4f6b4a; font-weight:850; box-shadow:0 8px 24px #0002; transition:all .2s; }
    #fd-toast.show { opacity:1; transform:translate(-50%,0); }
    #fd-help { position:absolute; right:18px; bottom:20px; padding:10px 13px; border-radius:12px; background:rgba(255,249,237,.88); color:#79644e; font-size:11px; line-height:1.6; text-align:right; }
    #fd-station-label { position:absolute; left:50%; top:55%; transform:translate(-50%,-50%); padding:7px 11px; border-radius:9px; background:#fff8e9e8; color:#5d4a39; font-size:10px; font-weight:900; letter-spacing:.8px; display:none; }
    #fd-screen { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:auto; background:linear-gradient(135deg,rgba(39,34,28,.58),rgba(39,34,28,.28)); backdrop-filter:blur(5px); }
    #fd-screen-card { width:min(440px,calc(100vw - 32px)); padding:30px; border-radius:26px; text-align:center; background:linear-gradient(145deg,#fffaf0,#f1e4d0); box-shadow:0 24px 80px #24190f55; border:1px solid #fff9; }
    #fd-screen-kicker { color:#9c7651; font-size:10px; font-weight:950; letter-spacing:2.5px; }
    #fd-screen-title { color:#4b3829; font-size:clamp(30px,6vw,46px); font-weight:1000; line-height:1; margin:10px 0; }
    #fd-screen-copy { color:#806d59; font-size:13px; line-height:1.6; margin:0 auto 18px; max-width:330px; }
    .fd-btn { border:0; border-radius:13px; padding:12px 20px; margin:4px; background:#6f865e; color:#fffaf0; font-weight:900; cursor:pointer; box-shadow:0 5px 0 #4e6442; }
    .fd-btn.secondary { background:#b77b5b; box-shadow:0 5px 0 #87553e; }
    .fd-btn.ghost { background:#e9ddc9; color:#6a523d; box-shadow:none; }
    #fd-quiz { position:absolute; inset:0; display:none; align-items:center; justify-content:center; pointer-events:auto; background:rgba(35,30,25,.58); backdrop-filter:blur(5px); }
    #fd-quiz-card { width:min(500px,calc(100vw - 28px)); padding:24px; border-radius:22px; background:linear-gradient(145deg,#fffaf0,#f0e3ce); color:#4b3829; box-shadow:0 24px 80px #24190f66; }
    #fd-quiz-kicker { font-size:10px; font-weight:950; letter-spacing:2px; color:#9c7651; }
    #fd-quiz-question { font-size:clamp(18px,3vw,24px); font-weight:950; line-height:1.3; margin:10px 0 16px; }
    .fd-quiz-option { display:block; width:100%; text-align:left; margin:8px 0; padding:12px 14px; border:1px solid #dfcfb8; border-radius:12px; background:#fffdf8; color:#594735; font-size:13px; font-weight:750; cursor:pointer; }
    .fd-quiz-option:hover { background:#e9efdf; border-color:#8da17a; }
    #fd-quiz-feedback { min-height:22px; margin-top:10px; font-size:12px; font-weight:850; color:#9b624c; }
    #fd-action { position:absolute; left:50%; top:64%; transform:translate(-50%,-50%); width:min(250px,70vw); padding:10px 14px; display:none; border-radius:13px; background:#fff8e9ee; color:#554332; box-shadow:0 8px 24px #0002; text-align:center; font-size:12px; font-weight:900; }
    #fd-action-track { height:7px; margin-top:8px; background:#e6d9c6; border-radius:10px; overflow:hidden; }
    #fd-action-fill { height:100%; width:0%; background:linear-gradient(90deg,#8ea47c,#d7a65e); transition:width .08s linear; }
    #fd-order-desc { min-height:34px; }
    #fd-stove { position:absolute; right:18px; top:92px; width:min(230px,calc(100vw - 36px)); padding:11px 14px; display:none; border-radius:16px; background:rgba(255,249,237,.95); box-shadow:0 8px 28px #503c2a20; border:2px solid #e3d3b8; }
    #fd-stove-title { font-size:12px; font-weight:950; letter-spacing:.6px; color:#554332; }
    #fd-stove-track { height:8px; margin-top:7px; border-radius:10px; background:#e6d9c6; overflow:hidden; }
    #fd-stove-fill { height:100%; width:0%; border-radius:10px; background:#d7a65e; }
    #fd-stove-note { margin-top:6px; font-size:11px; font-weight:800; color:#8c7660; }
    #fd-stove.ready { border-color:#6f9a52; }
    #fd-stove.ready #fd-stove-fill { background:#6f9a52; }
    #fd-stove.danger { border-color:#c8402a; animation:fd-pulse .5s infinite alternate; }
    #fd-stove.danger #fd-stove-fill { background:#c8402a; }
    @media(max-width:650px){ #fd-topbar{top:8px;gap:6px;padding:7px 9px}.fd-stat{min-width:54px}.fd-stat strong{font-size:15px}#fd-order{top:75px;left:8px;width:210px;padding:11px}#fd-order-title{font-size:16px}#fd-help{display:none}#fd-order{max-height:60vh}#fd-hint{bottom:12px;font-size:11px}#fd-screen-card{padding:23px 18px} }
`;
document.head.appendChild(gameplayStyle);

const hud = document.createElement('div');
hud.id = 'fd-hud';
hud.innerHTML = `
  <div id="fd-topbar">
    <div class="fd-stat"><small>SKOR</small><strong id="fd-score">0</strong></div><div class="fd-sep"></div>
    <div class="fd-stat"><small>KOIN</small><strong id="fd-coins">0</strong></div><div class="fd-sep"></div>
    <div class="fd-stat"><small>WAKTU</small><strong id="fd-time">02:00</strong></div><div class="fd-sep"></div>
    <div class="fd-stat"><small>PESANAN</small><strong id="fd-orders">0</strong></div>
    <button id="fd-top-toggle" class="fd-toggle" type="button" aria-controls="fd-topbar">^</button>
  </div>
  <div id="fd-order">
    <button id="fd-order-toggle" class="fd-toggle" type="button" aria-controls="fd-order">‹</button>
    <div class="eyebrow">PESANAN MASUK · DAPUR 01</div>
    <div id="fd-order-title">Menyiapkan pesanan…</div>
    <div id="fd-order-desc">Ikuti tiga tahap untuk menyelesaikan pesanan.</div>
    <div id="fd-progress"><div id="fd-progress-fill"></div></div>
    <div id="fd-stage">1/3 · PERSIAPAN BAHAN</div>
    <div id="fd-ingredients">BAHAN RESEP: 0/3</div>
    <div id="fd-fridge-ingredients"></div>
  </div>
  <div id="fd-stove"><div id="fd-stove-title"></div><div id="fd-stove-track"><div id="fd-stove-fill"></div></div><div id="fd-stove-note"></div></div>
  <div id="fd-hint">Dekati meja persiapan lalu tekan E</div>
  <div id="fd-toast"></div>
  <div id="fd-help" hidden>WASD · Bergerak<br>Mouse · Putar kamera<br>V · Ganti POV<br>E · Interaksi / potong<br>B · Buku menu<br>M · Suara nyala/mati<br>ESC · Jeda</div>
  <button id="fd-help-btn" type="button" title="Petunjuk tombol (H)">?<small>H</small></button>
  <div id="fd-station-label"></div>
  <div id="fd-quiz">
    <div id="fd-quiz-card">
      <div id="fd-quiz-kicker">KUIS DAPUR · WAKTU DIJEDA · JAWAB UNTUK LANJUT</div>
      <div id="fd-quiz-question">Pertanyaan akan muncul di sini</div>
      <div id="fd-quiz-options"></div>
      <div id="fd-quiz-feedback">Pilih satu jawaban yang paling tepat.</div>
    </div>
  </div>
  <div id="fd-action">
    <div id="fd-action-title">Memproses pesanan...</div>
    <div id="fd-action-track"><div id="fd-action-fill"></div></div>
  </div>
  <div id="fd-screen" style="display:none">
    <div id="fd-screen-card"></div>
  </div>
`;
document.body.appendChild(hud);

const $fd = (id) => document.getElementById(id);
const toggleHelp = () => { $fd('fd-help').hidden = !$fd('fd-help').hidden; };
$fd('fd-help-btn').addEventListener('click', (e) => { e.currentTarget.blur(); toggleHelp(); });
window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyH' && !e.repeat && !document.body.classList.contains('fd-in-menu')) toggleHelp();
});
initLevelHUD();
initHudToggle();
const prepGame = createPrepMinigame({
    playTone: (f, d, t) => playTone(f, d, t),
    playChop: () => playChop(),
    getZoneScale: () => effects.zoneScale()
});
const cookGame = createCookMinigame({
    playTone: (f, d, t) => playTone(f, d, t),
    playChop: () => playChop()
});
// Lepas tombol tahan (ulek / tuang) bila jendela kehilangan fokus.
window.addEventListener('blur', () => cookGame.release());

// Kejadian acak di kafe (level 2+): efeknya dibaca lewat events.patienceRate() dsb.
const events = createEvents({
    onStart: (def) => onCafeEventStart(def),
    onEnd: (def) => showGameMessage(`${def.icon} ${def.name} berakhir.`, true)
});
const currentLevel = () => getLevel(gameState.level);

// ============================================
// SISTEM ANIMASI PELANGGAN & PENGANTARAN OTOMATIS
// ============================================

const deliveryState = {
    active: false,
    phase: 'idle',
    route: [],
    waypointIndex: 0,
    customer: null,
    customerIndex: 0,
    receiveTimer: 0,
    speed: 3.4
};

// Kompor pasif (satu slot) & pesanan yang "diparkir" selama chef mengantar.
const stove = createStove();
let parkedState = null;

let currentCustomerIndex = 0;
let orderGestureTimer = 0;
let orderGestureCustomer = null;

function createChefDeliveryTray() {
    const tray = new THREE.Group();
    tray.name = 'Chef Delivery Tray';

    const trayMaterial = new THREE.MeshStandardMaterial({
        color: '#8a5738', roughness: 0.72
    });

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.055, 0.48),
        trayMaterial
    );
    tray.add(base);

    // Makanan di nampan mengikuti menu yang sedang diantar (lihat setTrayFood).
    const foodSlot = new THREE.Group();
    foodSlot.name = 'Tray Food Slot';
    foodSlot.position.y = 0.0275 + 0.035;
    tray.add(foodSlot);
    tray.userData.foodSlot = foodSlot;

    tray.traverse(object => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;
        }
    });

    // Nampan di depan perut, ditopang kedua tangan dari bawah.
    tray.position.set(0, 1.1, 0.8);
    tray.visible = false;
    chef.add(tray);
    return tray;
}

const chefDeliveryTray = createChefDeliveryTray();

// Ganti makanan di nampan sesuai menu yang sedang diantar.
let trayFoodModel = null;
function setTrayFood(recipeName, drink = null) {
    const slot = chefDeliveryTray.userData.foodSlot;
    if (trayFoodModel) {
        slot.remove(trayFoodModel);
        disposeFoodModel(trayFoodModel);
        trayFoodModel = null;
    }
    if (!recipeName) return;
    // Pesanan kombo: piring digeser ke kiri, gelas minuman di sisi kanan nampan.
    trayFoodModel = new THREE.Group();
    const dish = createFoodModel(recipeName);
    trayFoodModel.add(dish);
    if (drink) {
        dish.position.x = -0.1;
        const glass = createDrinkModel(drink.name);
        glass.position.set(0.24, 0, 0.03);
        trayFoodModel.add(glass);
    }
    slot.add(trayFoodModel);
}

// Pose membawa nampan: kedua lengan terjulur ke depan dan telapak tangan
// berada tepat di bawah sisi kiri-kanan nampan.
const carryParts = ['Left', 'Right'].map((side, i) => {
    const sign = i === 0 ? -1 : 1;
    const arm = chef.getObjectByName(`${side} Arm`);
    const hand = chef.getObjectByName(`${side} Hand`);
    const shoulder = new THREE.Vector3(sign * 0.37, 1.04, 0.06);
    const grip = new THREE.Vector3(sign * 0.35, 0.99, 0.66);
    const reach = grip.clone().sub(shoulder);
    return {
        arm, hand, grip,
        center: shoulder.clone().addScaledVector(reach, 0.5),
        rotation: new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0), reach.clone().normalize()),
        scale: new THREE.Vector3(0.12, reach.length() * 0.58, 0.12),
        rest: [arm, hand].map(o => ({
            o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone()
        }))
    };
});
let isCarryingTray = false;

function updateChefCarryPose() {
    if (chefDeliveryTray.visible) {
        carryParts.forEach(c => {
            c.arm.position.copy(c.center);
            c.arm.quaternion.copy(c.rotation);
            c.arm.scale.copy(c.scale);
            c.hand.position.copy(c.grip);
            c.hand.scale.set(0.13, 0.095, 0.14);
        });
        isCarryingTray = true;
    } else if (isCarryingTray) {
        carryParts.forEach(c => c.rest.forEach(({ o, p, q, s }) => {
            o.position.copy(p);
            o.quaternion.copy(q);
            o.scale.copy(s);
        }));
        isCarryingTray = false;
    }
}

function getCustomerArms(customer) {
    if (!customer) return [];

    return ['Left Arm', 'Right Arm', 'Left Hand', 'Right Hand']
        .map(name => customer.getObjectByName(name))
        .filter(Boolean)
        .map(object => {
            if (object.userData.deliveryBaseY === undefined) {
                object.userData.deliveryBaseY = object.position.y;
            }
            return object;
        });
}

function setCustomerArmLift(customer, lift) {
    getCustomerArms(customer).forEach(part => {
        const handOffset = part.name.includes('Hand') ? 0.025 : 0;
        part.position.y = part.userData.deliveryBaseY + lift + handOffset;
    });
}

const orderBubble = createOrderBubble(scene);
const stoveBubble = createOrderBubble(scene);

// Pilih pelanggan yang memesan: utamakan urutan, tetapi hanya yang SUDAH duduk
// dan belum sedang makan (agar chef tidak menunggu pelanggan yang belum duduk).
function pickOrderCustomer(count) {
    // Pelanggan yang pesanannya sedang di kompor / diparkir tidak boleh dipilih lagi.
    const reserved = [stove.snapshot?.customerIndex, parkedState?.order ? parkedState.customerIndex : undefined]
        .filter(i => i !== undefined);
    const preferred = gameState.levelOrders % count;
    for (let k = 0; k < count; k++) {
        const i = (preferred + k) % count;
        const busy = meals.some(m => m.customerIndex === i) || reserved.includes(i);
        if (!busy && cafeCharacters.isDinerSeated?.(i)) return i;
    }
    for (let k = 0; k < count; k++) {
        const i = (preferred + k) % count;
        if (!reserved.includes(i)) return i;
    }
    return preferred;
}

function triggerCustomerOrderGesture() {
    const customers = cafeCharacters.customers || [];
    if (!customers.length) return;

    currentCustomerIndex = pickOrderCustomer(customers.length);

    orderGestureCustomer = customers[currentCustomerIndex];
    orderGestureTimer = 1.5;

    // Animasi pemesanan: gelembung pesanan muncul di atas pelanggan.
    if (gameState.started && gameState.currentOrder) {
        orderBubble.show(orderGestureCustomer, gameState.currentOrder, 1);
    }
}

function updateCustomerOrderGesture(delta) {
    if (orderGestureTimer <= 0 || !orderGestureCustomer) return;

    orderGestureTimer = Math.max(0, orderGestureTimer - delta);
    const progress = 1 - orderGestureTimer / 1.5;
    setCustomerArmLift(
        orderGestureCustomer,
        Math.sin(progress * Math.PI) * 0.22
    );

    if (orderGestureTimer <= 0) {
        setCustomerArmLift(orderGestureCustomer, 0);
        orderGestureCustomer = null;
    }
}

// Jalur keluar dapur melalui pintu penghubung menuju meja pelanggan.
   
function buildDeliveryRoute(customerIndex) {
    // Keluar lewat tengah pintu ayun, lalu menyusuri lorong yang bebas kursi.
    // Jarak ke kursi dijaga minimal selebar badan chef (kepala + tangan).
    const base = [
        [-4.0, -2.55],
        [-7.2, 1.0],
        [-8.0, 5.6],
        [-10.2, 5.6],
        [-11.0, 6.2]
    ];

    // Titik berhenti di dekat tiap pelanggan.
    const tails = {
        // 0: pelanggan laki-laki (meja 1)
        0: [[-13.1, 6.2], [-13.1, -0.6], [-13.85, -0.6]],
        // 1: pelanggan perempuan (meja 4)
        1: [[-13.7, 6.2], [-14.6, 6.4], [-19.2, 6.4], [-19.2, 5.0]],
        // 2: pelanggan utama yang datang lewat pintu depan (kursi samping meja 1)
        2: [[-13.1, 6.2], [-13.1, -0.9]],
        // 3: pelanggan laki-laki (meja 2), lewat lorong di antara dua baris meja
        3: [[-13.1, 6.2], [-13.1, 1.2], [-19.2, 1.2], [-19.2, -0.6]],
        // 4: pelanggan perempuan (meja 3)
        4: [[-13.3, 6.2], [-13.85, 5.05]]
    };

    return [...base, ...(tails[customerIndex] || tails[0])]
        .map(([x, z]) => new THREE.Vector3(x, 0, z));
}



function startAutomaticDelivery() {
    const customers = cafeCharacters.customers || [];

    if (!customers.length) {
        showGameMessage('Pelanggan tidak ditemukan. Periksa cafeCharacters.js.', false);
        return;
    }

    // Pakai pelanggan yang tadi memesan; jika ia belum/tidak duduk, pilih ulang.
    const stillOk =
        cafeCharacters.isDinerSeated?.(currentCustomerIndex) &&
        !meals.some(m => m.customerIndex === currentCustomerIndex);
    if (!stillOk) currentCustomerIndex = pickOrderCustomer(customers.length);
    orderBubble.hide();

    deliveryState.active = true;
    deliveryState.phase = 'walk';
    deliveryState.customerIndex = currentCustomerIndex;
    deliveryState.customer = customers[currentCustomerIndex];
    deliveryState.route = buildDeliveryRoute(currentCustomerIndex);
    deliveryState.waypointIndex = 0;
    deliveryState.receiveTimer = 0;

    setTrayFood(gameState.currentOrder.name, gameState.currentOrder.drink);
    chefDeliveryTray.visible = true;
    $fd('fd-hint').style.display = 'block';
    $fd('fd-hint').textContent =
        '🍽️ CHEF SEDANG MENGANTAR PESANAN...';
    $fd('fd-station-label').style.display = 'none';

    showGameMessage(
        `Pesanan ${gameState.currentOrder.name} siap! Chef sedang mengantar.`
    );
    playGameTone(620, 0.12);
}

// ============================================
// ALUR PELANGGAN: DUDUK → PESAN → MAKAN → KASIR → BAYAR → PULANG
// Chef selesai mengantar → pelanggan makan di mejanya →
// berdiri & berjalan ke kasir → animasi pembayaran → pulang.
// Selama pelanggan makan, chef sudah bisa memasak pesanan berikutnya.
// ============================================

const EAT_DURATION = 5.5;          // detik pelanggan makan sebelum ke kasir
const meals = [];                  // pelanggan yang sedang makan / membayar
let allOrdersDelivered = false;

// Posisi piring di meja untuk tiap pelanggan (laki-laki, perempuan, utama).
const PLATE_SPOTS = [
    new THREE.Vector3(-15.6, 1.19, -1.55),
    new THREE.Vector3(-20.8, 1.19, 4.25),
    new THREE.Vector3(-15.05, 1.19, -2.2),
    new THREE.Vector3(-20.8, 1.19, -1.55),
    new THREE.Vector3(-15.6, 1.19, 4.25)
];

function createMealPlate(order) {
    const plate = createFoodModel(order.name);
    plate.name = 'Customer Meal Plate';
    plate.scale.setScalar(1.15);
    if (order.drink) {
        // Gelas minuman di samping piring (ikut hilang bersama piring; isinya berkurang saat makan).
        const glass = createDrinkModel(order.drink.name);
        glass.position.set(0.34, -0.03, 0.1);
        plate.add(glass);
        plate.userData.drinkLiquid = glass.userData.liquid;
    }
    return plate;
}

function stopEating(meal) {
    meal.eating?.dispose();
    meal.eating = null;
}

function removeMealPlate(meal) {
    if (!meal.plate) return;
    scene.remove(meal.plate);
    disposeFoodModel(meal.plate);
    meal.plate = null;
}

function finishAutomaticDelivery() {
    const order = gameState.currentOrder;
    const customerIndex = deliveryState.customerIndex;
    const customer = deliveryState.customer;

    deliveryState.active = false;
    deliveryState.phase = 'idle';
    deliveryState.route = [];
    deliveryState.customer = null;
    chefDeliveryTray.visible = false;

    const lv = currentLevel();
    const patienceRatio = gameState.patienceMax ? gameState.patienceLeft / gameState.patienceMax : 1;
    const stars = gameState.orderAngry ? 1 : patienceRatio > 0.5 ? 3 : patienceRatio > 0.2 ? 2 : 1;
    if (!gameState.orderAngry && gameState.orderElapsed <= lv.fastTime) gameState.levelStats.fast++;
    const bonus = Math.min(gameState.combo * 10, 100);
    const reqInfo = requestInfo(order);
    const reqMet = reqInfo ? isRequestMet(order, { angry: gameState.orderAngry }) : false;
    if (reqInfo) {
        gameState.levelStats.reqTotal++;
        if (reqMet) gameState.levelStats.reqMet++;
    }
    // Jam Bahagia (kejadian acak) melipatgandakan pendapatan pesanan.
    const earned = Math.round((order.reward + bonus + (stars - 1) * 25 + (reqMet ? reqInfo.bonus : 0)) * events.rewardScale());
    const profile = CUSTOMER_PROFILES[customerIndex] || CUSTOMER_PROFILES[0];

    // Pelanggan mulai makan; pembayaran (koin & pendapatan) menyusul di kasir.
    const meal = {
        customerIndex,
        customer,
        order,
        profile,
        tip: Math.min(gameState.combo, 5) * 1000 + (stars - 1) * 1000,
        coinsEarned: Math.max(5, Math.round(earned / 10)),
        orderNumber: gameState.ordersCompleted + 1,
        phase: 'eat',
        timer: EAT_DURATION,
        plate: createMealPlate(order),
        eating: createEating(customer)
    };
    setCustomerArmLift(customer, 0);
    meal.plate.position.copy(PLATE_SPOTS[customerIndex] || PLATE_SPOTS[0]);
    scene.add(meal.plate);
    meals.push(meal);

    gameState.score += earned;
    gameState.combo++;
    gameState.ordersCompleted++;
    gameState.levelOrders++;
    gameState.completedRecipes.push(order.name);
    gameState.timeLeft = Math.min(lv.time, gameState.timeLeft + lv.timeBonus + effects.timeBonusExtra());

    const reqNote = reqInfo ? (reqMet ? ` ${reqInfo.icon} Permintaan terpenuhi +${reqInfo.bonus}!` : ` (permintaan “${reqInfo.label}” belum terpenuhi)`) : '';
    showGameMessage(`🎉 Pesanan diantar! ${profile.label.split('· ')[1] || 'Pelanggan'} mulai makan. ${'⭐'.repeat(stars)} +${earned} skor${reqNote}`, !reqInfo || reqMet);
    celebrateOrder();
    playGameTone(880, 0.22);
    resetIngredients();

    if (gameState.levelOrders >= lv.orders) {
        // Semua pesanan sudah diantar; tunggu pelanggan terakhir membayar.
        allOrdersDelivered = true;
        parkedState = null;
        gameState.currentOrder = null;
        gameState.stage = 3;
        $fd('fd-hint').style.display = 'none';
        $fd('fd-station-label').style.display = 'none';
    } else {
        restoreAfterDelivery();
    }

    updateGameHUD();
}

// Menabung koin permainan ini ke dompet (idempoten: tidak menghitung dua kali).
function bankRunCoins() {
    const gained = gameState.coins - gameState.bankedCoins;
    if (gained > 0) {
        addToWallet(gained);
        gameState.bankedCoins = gameState.coins;
    }
}

function levelSummary(lv, timeBonus, challengeOk, challengeBonus, stars = 1) {
    return `Pesanan level ini: <b>${gameState.levelOrders}/${lv.orders}</b><br>
        Bonus sisa waktu: <b>+${timeBonus}</b><br>
        🎯 ${lv.challenge.text}: ${challengeOk ? `<b>BERHASIL +${challengeBonus}</b>` : '<b>belum berhasil</b>'}<br>
        ${gameState.levelStats.reqTotal ? `Permintaan khusus: <b>${gameState.levelStats.reqMet}/${gameState.levelStats.reqTotal} terpenuhi</b><br>` : ''}
        Bintang: <b>${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</b><br>
        Skor: <b>${gameState.score.toLocaleString('id-ID')}</b><br>
        Dompet koin: <b>🪙 ${getWallet().toLocaleString('id-ID')}</b>`;
}

// Dipanggil setelah pelanggan terakhir di level ini selesai membayar.
function finishLevel() {
    const lv = currentLevel();
    gameState.active = false;
    gameState.actionTimer = 0;
    events.clear();
    $fd('fd-action').style.display = 'none';
    orderBubble.clear();
    stoveBubble.clear();

    const timeBonus = Math.round(gameState.timeLeft) * 2;
    const challengeOk = lv.challenge.check(gameState.levelStats);
    const challengeBonus = challengeOk ? lv.challenge.reward : 0;
    // Bintang: 1 selesai, +1 tantangan level, +1 tanpa pelanggan marah.
    const stars = 1 + (challengeOk ? 1 : 0) + (gameState.levelStats.angry === 0 ? 1 : 0);
    if (gameState.level <= LEVELS.length) saveStars(gameState.level, stars);
    gameState.score += timeBonus + challengeBonus;
    bankRunCoins();
    updateGameHUD();
    playGameTone(1046, 0.2);
    unlockLevel(gameState.level + 1);

    const summary = levelSummary(lv, timeBonus, challengeOk, challengeBonus, stars);

    if (gameState.level >= LEVELS.length && !gameState.endless) {
        showVictoryScreen(summary);
        return;
    }

    const next = getLevel(gameState.level + 1);
    celebrateOrder();
    setGameScreen(
        `LEVEL ${gameState.level} SELESAI! ⭐`,
        `${summary}<br><br>Berikutnya: <b>${next.name}</b> — ${next.orders} pesanan, pelanggan lebih tidak sabar.`,
        [
            { label: `LEVEL ${gameState.level + 1} ▶`, onClick: startNextLevel },
            { label: 'TOKO UPGRADE', secondary: true, onClick: () => shop.open() },
            { label: 'MENU UTAMA', ghost: true, onClick: showMainMenu }
        ]
    );
}

function showVictoryScreen(summary = '') {
    gameState.active = false;
    gameState.started = false;
    orderBubble.clear();
    stoveBubble.clear();
    bankRunCoins();

    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('foodieDashHighScore', String(gameState.highScore));
    }

    setGameScreen(
        'SELAMAT! 🎉',
        `Kamu menamatkan semua ${LEVELS.length} level!<br>${summary}<br>
        Koin terkumpul: <b>${gameState.coins}</b><br>
        Pendapatan cafe: <b>${formatRupiah(gameState.revenue)}</b><br>
        Rekor terbaik: <b>${gameState.highScore.toLocaleString('id-ID')}</b>`,
        [
            { label: 'MAIN LAGI', onClick: startGame },
            { label: 'TOKO UPGRADE', secondary: true, onClick: () => shop.open() },
            { label: 'MENU UTAMA', ghost: true, onClick: showMainMenu }
        ]
    );
}

// Dipanggil tiap frame: pelanggan makan, lalu dikirim ke kasir.
function updateMeals(delta) {
    for (const meal of meals) {
        if (meal.phase !== 'eat') continue;

        meal.timer -= delta;
        const elapsed = EAT_DURATION - meal.timer;

        // Menyuap dengan sendok.
        if (!gameState.paused) meal.eating?.update(elapsed);

        // Makanan di piring perlahan berkurang.
        const food = meal.plate?.userData.food;
        if (food) food.scale.setScalar(Math.max(0.05, 1 - elapsed / EAT_DURATION));
        const liquid = meal.plate?.userData.drinkLiquid;
        if (liquid) liquid.scale.y = Math.max(0.05, 1 - elapsed / EAT_DURATION);

        if (meal.timer <= 0) {
            stopEating(meal);
            removeMealPlate(meal);
            meal.phase = 'toCashier';
            showGameMessage(`${meal.profile.label.split('· ')[1] || 'Pelanggan'} selesai makan dan menuju kasir.`);
            cafeCharacters.sendDinerToCashier(meal.customerIndex);
        }
    }
}

// Pelanggan tiba di kasir → animasi struk / QRIS seperti sebelumnya.
function beginMealPayment(index) {
    const meal = meals.find(m => m.customerIndex === index && m.phase === 'toCashier');
    if (!meal) {
        // Permainan sudah diulang / dihentikan: suruh pelanggan pulang saja.
        cafeCharacters.finishDinerPayment(index);
        return;
    }
    meal.phase = 'pay';
    gameState.paymentActive = true;

    const { order, tip, coinsEarned, profile, customer } = meal;
    pulsePOS();

    const startCoins = gameState.coins;
    playPaymentAnimation({
        order,
        price: order.price,
        tip,
        coinsEarned,
        orderNumber: meal.orderNumber,
        customerLabel: profile.label,
        customerEmoji: profile.emoji,
        playTone: playGameTone,
        onSuccess: (total) => {
            // Efek 3D: koin meloncat dari pelanggan + nominal melayang
            const at = new THREE.Vector3();
            customer.getWorldPosition(at);
            at.y += 2.6;
            spawnCoinBurst(at, 14, `+${formatRupiah(total)}`);
            pulsePOS();
        },
        onCoinArrive: (i, total) => {
            // Koin di HUD bertambah sedikit demi sedikit saat koin tiba.
            gameState.coins = startCoins + Math.round(coinsEarned * (i + 1) / total);
            $fd('fd-coins').textContent = gameState.coins.toLocaleString('id-ID');
        }
    }).then(() => {
        // Abaikan jika permainan sudah diulang saat animasi berjalan.
        if (!meals.includes(meal)) return;
        gameState.coins = startCoins + coinsEarned;
        gameState.revenue += order.price + (order.drink?.price || 0) + tip;
        gameState.paymentActive = false;
        meals.splice(meals.indexOf(meal), 1);
        cafeCharacters.finishDinerPayment(meal.customerIndex);
        playGameTone(1046, 0.08);
        updateGameHUD();

        if (allOrdersDelivered && meals.length === 0) finishLevel();
    });
}

// Membersihkan semua pelanggan yang sedang makan / membayar.
function clearMeals() {
    meals.forEach(stopEating);
    meals.forEach(removeMealPlate);
    meals.length = 0;
    allOrdersDelivered = false;
    document.getElementById('fd-pay-layer')?.remove();
}

function updateAutomaticDelivery(delta) {
    if (!deliveryState.active) return;

    if (deliveryState.phase === 'walk') {
        const target = deliveryState.route[deliveryState.waypointIndex];

        if (!target) {
            deliveryState.phase = 'receive';
            deliveryState.receiveTimer = 1.0;
            return;
        }

        const dx = target.x - chef.position.x;
        const dz = target.z - chef.position.z;
        const distance = Math.hypot(dx, dz);

        if (distance < 0.12) {
            deliveryState.waypointIndex++;

            if (deliveryState.waypointIndex >= deliveryState.route.length) {
    deliveryState.phase = 'receive';
    deliveryState.receiveTimer = 1.0;

    // Chef berbalik menghadap pelanggan yang dilayani.
    const seat = deliveryState.customer.position;
    chef.rotation.y = Math.atan2(seat.x - chef.position.x, seat.z - chef.position.z);

    setCustomerArmLift(deliveryState.customer, 0.18);
}
            return;
        }

        const step = Math.min(deliveryState.speed * delta, distance);
        const moveX = (dx / distance) * step;
        const moveZ = (dz / distance) * step;

        chef.position.x += moveX;
        chef.position.z += moveZ;
        chef.position.y = chefBaseY;
        chef.rotation.y = Math.atan2(moveX, moveZ);

    } else if (deliveryState.phase === 'receive') {
        // Tunggu sampai pelanggan sudah duduk di kursinya.
        if (!cafeCharacters.isDinerSeated?.(deliveryState.customerIndex)) return;
        deliveryState.receiveTimer -= delta;

        const lift =
            0.18 + Math.sin((1 - deliveryState.receiveTimer) * 9) * 0.035;
        setCustomerArmLift(deliveryState.customer, lift);

        if (deliveryState.receiveTimer <= 0) {
            setCustomerArmLift(deliveryState.customer, 0);
            finishAutomaticDelivery();
        }
    }
}

// ============================================
// ANIMASI PEMBAYARAN
// ============================================

const CUSTOMER_PROFILES = [
    { label: 'Meja 1 · Pak Raka', emoji: '👨' },
    { label: 'Meja 4 · Bu Sinta', emoji: '👩' },
    { label: 'Meja 1 · Kak Dimas', emoji: '🧑' },
    { label: 'Meja 2 · Pak Budi', emoji: '🧔' },
    { label: 'Meja 3 · Mbak Ayu', emoji: '👩‍🦰' }
];

// ---------- Efek koin 3D ----------
const coinFx = [];
const coinGeometry = new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20);
const coinMaterial = new THREE.MeshStandardMaterial({
    color: '#f2c14e', metalness: 0.7, roughness: 0.25,
    emissive: '#8a5a12', emissiveIntensity: 0.35, transparent: true
});

function makeTextSprite(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.font = '900 64px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#5a3d29';
    ctx.strokeText(text, 256, 64);
    ctx.fillStyle = '#ffe08a';
    ctx.fillText(text, 256, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texture, transparent: true, depthTest: false
    }));
    sprite.scale.set(2.4, 0.6, 1);
    sprite.renderOrder = 10;
    sprite.raycast = () => {}; // abaikan pada raycast kamera
    return sprite;
}

function spawnCoinBurst(position, count = 12, label = '') {
    for (let i = 0; i < count; i++) {
        const coin = new THREE.Mesh(coinGeometry, coinMaterial.clone());
        coin.position.copy(position);
        coin.rotation.x = Math.PI / 2;
        coin.raycast = () => {}; // koin tidak menghalangi kamera
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 1.2 + Math.random() * 1.2;
        scene.add(coin);
        coinFx.push({
            object: coin,
            velocity: new THREE.Vector3(Math.cos(angle) * speed, 3.2 + Math.random() * 1.8, Math.sin(angle) * speed),
            spin: 8 + Math.random() * 8,
            life: 1.4 + Math.random() * 0.3,
            age: 0,
            floorY: Math.max(0.05, position.y - 2.4)
        });
    }
    if (label) {
        const sprite = makeTextSprite(label);
        sprite.position.copy(position);
        scene.add(sprite);
        coinFx.push({ object: sprite, sprite: true, life: 2.0, age: 0 });
    }
}

function updateCoinFx(delta) {
    for (let i = coinFx.length - 1; i >= 0; i--) {
        const fx = coinFx[i];
        fx.age += delta;
        const t = fx.age / fx.life;
        if (fx.sprite) {
            fx.object.position.y += delta * 0.8;
            const pop = Math.min(1, fx.age * 6);
            fx.object.scale.set(2.4 * pop, 0.6 * pop, 1);
            fx.object.material.opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        } else {
            fx.velocity.y -= 9.8 * delta;
            fx.object.position.addScaledVector(fx.velocity, delta);
            if (fx.object.position.y < fx.floorY) {
                fx.object.position.y = fx.floorY;
                fx.velocity.y = Math.abs(fx.velocity.y) * 0.45;
                fx.velocity.x *= 0.6;
                fx.velocity.z *= 0.6;
            }
            fx.object.rotation.z += fx.spin * delta;
            fx.object.material.opacity = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.25);
        }
        if (fx.age >= fx.life) {
            scene.remove(fx.object);
            fx.object.material.map?.dispose();
            fx.object.material.dispose();
            coinFx.splice(i, 1);
        }
    }
}

// ---------- Mesin kasir menyala + struk keluar ----------
const posScreenMesh = scene.getObjectByName('POS Touchscreen');
const posCardScreenMesh = scene.getObjectByName('POS Card Reader Screen');
const posReceiptMesh = scene.getObjectByName('POS Receipt Paper');
if (posScreenMesh) posScreenMesh.material = posScreenMesh.material.clone();
if (posCardScreenMesh) posCardScreenMesh.material = posCardScreenMesh.material.clone();
const posReceiptBaseY = posReceiptMesh ? posReceiptMesh.position.y : 0;
let posPulseTime = 99;

function pulsePOS() {
    posPulseTime = 0;
}

function updatePOS(delta) {
    posPulseTime += delta;
    const active = posPulseTime < 2.4;
    const glow = active ? 0.25 + Math.abs(Math.sin(posPulseTime * 9)) * 1.4 : 0.25;
    if (posScreenMesh) {
        posScreenMesh.material.emissiveIntensity = glow;
        posScreenMesh.material.emissive.set(active ? '#7fe0a8' : '#456c61');
    }
    if (posCardScreenMesh) {
        posCardScreenMesh.material.emissiveIntensity = glow;
        posCardScreenMesh.material.emissive.set(active ? '#7fe0a8' : '#456c61');
    }
    if (posReceiptMesh) {
        // Struk memanjang keluar dari printer lalu kembali.
        const k = active ? Math.min(1, posPulseTime / 0.8) : Math.max(0, 1 - (posPulseTime - 2.4) / 0.4);
        posReceiptMesh.scale.y = 1 + k * 3;
        posReceiptMesh.position.y = posReceiptBaseY + k * 0.12;
    }
}

let nearbyStation = null;

function showGameMessage(message, good = true) {
    renderGameMessage(message, good, gameState, $fd);
}

function celebrateOrder() {
    renderCelebrateOrder(playGameTone);
}

function chooseNextOrder() {
    const lv = currentLevel();
    const taken = new Set(gameState.completedRecipes);
    if (stove.snapshot?.order) taken.add(stove.snapshot.order.name);
    if (parkedState?.order) taken.add(parkedState.order.name);

    const pool = lv.pool || recipes.map(r => r.name);
    let availableRecipes = recipes.filter(r => pool.includes(r.name) && !taken.has(r.name));
    if (availableRecipes.length === 0) availableRecipes = recipes.filter(r => !taken.has(r.name));

    if (availableRecipes.length === 0) {
        gameState.currentOrder = null;
        updateGameHUD();
        return;
    }

    const recipe = availableRecipes[Math.floor(Math.random() * availableRecipes.length)];
    gameState.currentOrder = applyOrderMods({ ...recipe }, gameState.level);
    const order = gameState.currentOrder;
    gameState.stage = 0;
    // Pesanan kombo: minuman jadi bahan tambahan di kulkas.
    currentRecipeIngredients = [
        ...(recipeIngredients[recipe.name] || []),
        ...(order.drink ? [drinkIngredient(order.drink)] : [])
    ];
    refreshFridgeDisplay();
    gameState.ingredientTarget = currentRecipeIngredients.length || 3;
    gameState.ingredients = 0;
    gameState.patienceMax = Math.round(lv.patience * effects.patienceScale() * patienceScaleFor(order));
    gameState.patienceLeft = gameState.patienceMax;
    gameState.orderAngry = false;
    gameState.orderElapsed = 0;
    updateGameHUD();
    playTicketAnimation();
    if (gameState.started && order.drink) showGameMessage(`${order.drink.icon} Pesanan kombo: ${order.name} + ${order.drink.name}!`);
    else if (gameState.started && requestInfo(order)) showGameMessage(`${requestInfo(order).icon} Permintaan khusus: ${requestInfo(order).label}`);
    triggerCustomerOrderGesture();
    if (gameState.started) playOrderBell();
}

// ============================================
// KOMPOR PASIF & PESANAN PARALEL
// Setelah dimasukkan ke kompor, masakan matang sendiri. Chef bebas mengerjakan
// pesanan berikutnya, lalu kembali mengangkat masakan sebelum gosong.
// Saat chef mengantar, pesanan yang sedang dikerjakan "diparkir" lalu dipulihkan.
// ============================================
function inflightCount() {
    return (gameState.currentOrder ? 1 : 0) + (stove.busy ? 1 : 0) + (parkedState?.order ? 1 : 0);
}

function canStartAnotherOrder() {
    return gameState.levelOrders + inflightCount() < currentLevel().orders;
}

function captureOrderState() {
    return {
        order: gameState.currentOrder,
        stage: gameState.stage,
        ingredients: gameState.ingredients,
        ingredientTarget: gameState.ingredientTarget,
        recipeIngredients: currentRecipeIngredients,
        patienceMax: gameState.patienceMax,
        patienceLeft: gameState.patienceLeft,
        orderAngry: gameState.orderAngry,
        orderElapsed: gameState.orderElapsed,
        customerIndex: currentCustomerIndex
    };
}

function applyOrderState(st) {
    gameState.currentOrder = st.order;
    gameState.stage = st.stage;
    gameState.ingredients = st.ingredients;
    gameState.ingredientTarget = st.ingredientTarget;
    currentRecipeIngredients = st.recipeIngredients || [];
    gameState.patienceMax = st.patienceMax;
    gameState.patienceLeft = st.patienceLeft;
    gameState.orderAngry = st.orderAngry;
    gameState.orderElapsed = st.orderElapsed;
    currentCustomerIndex = st.customerIndex;
    refreshFridgeDisplay();
    fridgeInteriorItems.forEach(obj => {
        if (obj.userData?.ingredientIndex < gameState.ingredients) obj.visible = false;
    });
    updateGameHUD();
}

const patienceRatioOf = (holder) => (holder.patienceMax ? holder.patienceLeft / holder.patienceMax : 1);

// Label 3D di atas kompor: progres masak / hitung mundur gosong.
const stoveLabel = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
    sprite.scale.set(2.3, 0.67, 1);
    sprite.position.set(0, 3.1, -3.4);
    sprite.renderOrder = 10;
    sprite.visible = false;
    sprite.raycast = () => {};
    scene.add(sprite);
    let last = '';
    return {
        show(text, color) {
            sprite.visible = true;
            const key = text + color;
            if (key === last) return;
            last = key;
            ctx.clearRect(0, 0, 384, 112);
            ctx.font = '900 54px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 12;
            ctx.strokeStyle = '#3d2a1b';
            ctx.strokeText(text, 192, 56);
            ctx.fillStyle = color;
            ctx.fillText(text, 192, 56);
            texture.needsUpdate = true;
        },
        hide() {
            sprite.visible = false;
            last = '';
        }
    };
})();

let stoveHudKey = '';

function updateStoveHUD() {
    const el = $fd('fd-stove');
    if (!el) return;
    if (!stove.busy || !gameState.started) {
        if (stoveHudKey !== 'off') {
            stoveHudKey = 'off';
            el.style.display = 'none';
            stoveLabel.hide();
        }
        return;
    }
    const order = stove.snapshot?.order;
    let pct, note, cls, label, color;
    if (stove.phase === 'cooking') {
        pct = Math.round(stove.progress * 100);
        note = '🍳 Dimasak… ambil bahan pesanan berikutnya!';
        cls = '';
        label = `🍳 ${pct}%`;
        color = '#ffe08a';
    } else {
        const danger = stove.graceLeft <= 3;
        pct = Math.round(stove.graceRatio * 100);
        note = danger ? '🔥 Segera angkat sebelum gosong!' : '🔔 Matang! Dekati kompor lalu tekan E';
        cls = danger ? 'ready danger' : 'ready';
        label = danger ? `🔥 ${Math.ceil(stove.graceLeft)}` : '🔔 SIAP!';
        color = danger ? '#ff8a7a' : '#b8f0a0';
    }
    const key = `${stove.phase}|${pct}|${cls}|${order?.name}`;
    if (key === stoveHudKey) return;
    stoveHudKey = key;
    el.style.display = 'block';
    el.className = cls;
    $fd('fd-stove-title').textContent = `${order?.icon || '🍳'} KOMPOR · ${order?.name || ''}`;
    $fd('fd-stove-fill').style.width = `${pct}%`;
    $fd('fd-stove-note').textContent = note;
    stoveLabel.show(label, color);
}

// Memasukkan pesanan yang sudah dipotong ke kompor, lalu lanjut ke pesanan berikutnya.
function loadStove() {
    const lv = currentLevel();
    const snap = captureOrderState();
    snap.stage = 2;
    stove.start(snap, lv.cookTime * effects.cookScale() * events.cookScale(), lv.burnGrace);

    const customer = (cafeCharacters.customers || [])[snap.customerIndex];
    orderBubble.clear();
    if (customer) stoveBubble.show(customer, snap.order, patienceRatioOf(snap));

    gameState.currentOrder = null;
    gameState.stage = 3;
    gameState.ingredients = 0;
    currentRecipeIngredients = [];
    refreshFridgeDisplay();

    if (canStartAnotherOrder()) {
        chooseNextOrder();
        showGameMessage(`${snap.order.name} sedang dimasak${lastCookBonus ? ` (+${lastCookBonus} skor)` : ''}. Ambil bahan pesanan berikutnya!`);
    } else {
        showGameMessage(`${snap.order.name} sedang dimasak${lastCookBonus ? ` (+${lastCookBonus} skor)` : ''}. Tunggu matang lalu angkat!`);
    }
    playGameTone(740, 0.15);
    updateGameHUD();
}

// Mengangkat masakan matang dan langsung mengantarnya.
function collectFromStove() {
    const delay = stove.graceUsed; // detik sejak matang (untuk permintaan "angkat cepat")
    const snap = stove.collect();
    if (!snap) return;
    if (snap.order?.track) snap.order.track.collectDelay = delay;
    parkedState = captureOrderState();
    applyOrderState(snap);
    stoveBubble.clear();
    showGameMessage(`${snap.order.name} diangkat dari kompor!`);
    startAutomaticDelivery();
}

// Setelah selesai mengantar: kembali ke pesanan yang tadi diparkir (atau mulai yang baru).
function restoreAfterDelivery() {
    const saved = parkedState;
    parkedState = null;
    if (saved && saved.order) {
        applyOrderState(saved);
        const customer = (cafeCharacters.customers || [])[saved.customerIndex];
        if (customer) orderBubble.show(customer, saved.order, patienceRatioOf(saved));
        return;
    }
    gameState.currentOrder = null;
    gameState.stage = 3;
    gameState.ingredients = 0;
    currentRecipeIngredients = [];
    refreshFridgeDisplay();
    if (canStartAnotherOrder()) chooseNextOrder();
}

function burnStoveDish() {
    stove.clear();
    stoveBubble.hide();
    gameState.levelStats.burned++;
    gameState.combo = 0;
    gameState.score = Math.max(0, gameState.score - 40);
    gameState.timeLeft = Math.max(0, gameState.timeLeft - 8);
    showGameMessage('🔥 Masakan gosong! −40 skor, −8 detik. Pesanan diganti.', false);
    playGameTone(180, 0.35, 'sawtooth');
    if (!gameState.currentOrder && !deliveryState.active && canStartAnotherOrder()) chooseNextOrder();
    updateGameHUD();
}

function updateStove(delta) {
    if (!gameState.active || !gameState.started || gameState.bookOpen || gameState.paymentActive || gameState.quizOpen) return;
    const event = stove.update(delta);
    if (event === 'ready') {
        showGameMessage('🔔 Masakan matang! Angkat dari kompor sebelum gosong.');
        playOrderBell();
    } else if (event === 'warn') {
        showGameMessage('⚠️ Masakan hampir gosong!', false);
        playGameTone(300, 0.2, 'triangle');
    } else if (event === 'burned') {
        burnStoveDish();
    }
}

function resetKitchenState() {
    stove.clear();
    stoveBubble.clear();
    parkedState = null;
    prepGame.cancel();
    cookGame.cancel();
    events.clear();
    lastCookBonus = 0;
    gameState.quizOpen = false;
    stoveHudKey = '';
    lastHudSecond = -1;
}

function updateGameHUD() {
    renderGameHUD(gameState, $fd);
    renderFridgeIngredientList();
    // Tidak ada pesanan di tangan chef: tampilkan status yang sesuai.
    if (!gameState.currentOrder && gameState.started) {
        const waiting = stove.busy || deliveryState.active || allOrdersDelivered;
        $fd('fd-order-title').textContent = allOrdersDelivered ? 'Semua pesanan diantar' : stove.busy ? 'Menunggu masakan' : '…';
        $fd('fd-order-desc').textContent = allOrdersDelivered
            ? 'Tunggu pelanggan terakhir membayar.'
            : waiting ? 'Angkat masakan dari kompor saat matang.' : '';
        $fd('fd-stage').textContent = '';
        $fd('fd-progress-fill').style.width = '100%';
    }
}

// Bahan yang tersedia disesuaikan dengan lima resep dalam orders.js.
const recipeIngredients = {
    'Nasi Goreng': [
        { name: 'Nasi', icon: '🍚', color: '#eee4ca' },
        { name: 'Bumbu', icon: '🧄', color: '#d9c4a0' },
        { name: 'Telur', icon: '🥚', color: '#e7d8b6' }
    ],
    'Mie Goreng': [
        { name: 'Mie', icon: '🍜', color: '#e5bd69' },
        { name: 'Sayuran', icon: '🥬', color: '#76a66c' },
        { name: 'Bumbu', icon: '🧄', color: '#d9c4a0' }
    ],
    'Sup Sayur': [
        { name: 'Wortel', icon: '🥕', color: '#e99b42' },
        { name: 'Sayuran', icon: '🥬', color: '#76a66c' },
        { name: 'Kaldu', icon: '🥣', color: '#c8a36b' }
    ],
    'Sate Ayam': [
        { name: 'Ayam', icon: '🍗', color: '#d9a47d' },
        { name: 'Bumbu sate', icon: '🧄', color: '#b98553' },
        { name: 'Tusuk sate', icon: '🍢', color: '#a8794e' }
    ],
    'Salad Buah': [
        { name: 'Apel', icon: '🍎', color: '#c94f4b' },
        { name: 'Pisang', icon: '🍌', color: '#e5c65b' },
        { name: 'Saus salad', icon: '🥫', color: '#b66c43' }
    ],
    'Soto Ayam': [
        { name: 'Ayam', icon: '🍗', color: '#d9a47d' },
        { name: 'Bumbu kuning', icon: '🧄', color: '#e3b64f' },
        { name: 'Soun', icon: '🍜', color: '#efe9d4' }
    ],
    'Gado-Gado': [
        { name: 'Sayuran', icon: '🥬', color: '#76a66c' },
        { name: 'Kentang', icon: '🥔', color: '#ecd698' },
        { name: 'Bumbu kacang', icon: '🥜', color: '#9a6532' }
    ],
    'Pisang Epe': [
        { name: 'Pisang', icon: '🍌', color: '#e5c65b' },
        { name: 'Gula merah', icon: '🍯', color: '#7b4318' },
        { name: 'Santan', icon: '🥥', color: '#f0eadc' }
    ],
    'Coto Makassar': [
        { name: 'Daging sapi', icon: '🥩', color: '#a8443a' },
        { name: 'Rempah coto', icon: '🌶️', color: '#b9773d' },
        { name: 'Kacang tanah', icon: '🥜', color: '#c79a5e' }
    ],
    'Rendang': [
        { name: 'Daging sapi', icon: '🥩', color: '#a8443a' },
        { name: 'Santan', icon: '🥥', color: '#f0eadc' },
        { name: 'Bumbu rendang', icon: '🌶️', color: '#b9532f' }
    ]
};

let currentRecipeIngredients = [];
let fridgeNearby = false;
let fridgeDoorMesh = scene.getObjectByName('Fridge Door') || null;
let fridgeHandleMesh = scene.getObjectByName('Fridge Handle') || null;
let fridgeDoorPivot = null;
let fridgeDoorTarget = 0;
let fridgeDoorAngle = 0;
const fridgeInteriorItems = [];

// Re-parent daun pintu ke engsel sisi kanan supaya pintu berayun,
// bukan berputar pada tengah panel seperti sebelumnya.

// ==========================================
// FIX PINTU KULKAS - ENGSEL KIRI
// ==========================================

const FRIDGE_OPEN_ANGLE = -Math.PI / 3;

if (fridgeDoorMesh) {
    // Engsel dihitung dari posisi pintu sebenarnya (sisi kiri pintu),
    // jadi tetap benar walau ukuran/posisi pintu di cafeInterior.js diubah.
    const doorHalfWidth = fridgeDoorMesh.geometry.parameters.width / 2;
    const doorWorld = fridgeDoorMesh.position.clone();
    const hinge = new THREE.Vector3(doorWorld.x - doorHalfWidth, doorWorld.y, doorWorld.z);

    scene.remove(fridgeDoorMesh);

    fridgeDoorPivot = new THREE.Group();
    fridgeDoorPivot.name = 'Fridge Door Hinge Pivot';
    fridgeDoorPivot.position.copy(hinge);
    scene.add(fridgeDoorPivot);

    // Pintu berada di kanan engsel
    fridgeDoorMesh.position.set(doorHalfWidth, 0, 0);
    fridgeDoorMesh.rotation.set(0, 0, 0);
    fridgeDoorPivot.add(fridgeDoorMesh);

    // Gagang ikut bergerak bersama pintu
    if (fridgeHandleMesh) {
        const handleWorld = fridgeHandleMesh.position.clone();
        scene.remove(fridgeHandleMesh);
        fridgeHandleMesh.position.copy(handleWorld.sub(hinge));
        fridgeHandleMesh.rotation.set(0, 0, 0);
        fridgeDoorPivot.add(fridgeHandleMesh);
    }

    fridgeDoorPivot.rotation.set(0, 0, 0);
    fridgeDoorAngle = 0;
    fridgeDoorTarget = 0;
}

// Lampu dalam kulkas: redup saat tertutup, terang saat pintu terbuka.
const fridgeLampMesh = scene.getObjectByName('Fridge Interior Lamp');
const fridgeLight = new THREE.PointLight('#fff1d0', 0, 3.2, 2);
fridgeLight.position.set(5, 1.6, -4.2);
scene.add(fridgeLight);

function addFridgePrimitive(geometry, material, x, y, z, sx=1, sy=1, sz=1) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    fridgeInteriorItems.push(mesh);
    return mesh;
}

// Miniatur bahan 3D ditempatkan di bagian depan rongga kulkas agar terlihat
// ketika pintu terbuka. Bentuk dibuat berdasarkan jenis bahan, bukan ikon buah.
function makeFridgeMiniature(item, index) {
    // Barisan rak kaca: tengah dulu, lalu bawah, lalu atas.
    const shelfTops = [0.915, 0.315, 1.515];
    const x = 4.55 + (index % 3) * 0.45;
    const y = shelfTops[Math.floor(index / 3) % shelfTops.length];
    const z = -4.0;
    const color = item.color || '#d7bd91';
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.62 });
    const green = new THREE.MeshStandardMaterial({ color: '#668b55', roughness: 0.75 });
    const white = new THREE.MeshStandardMaterial({ color: '#f0eadc', roughness: 0.55 });
    const type = item.name.toLowerCase();
    const group = new THREE.Group();
    group.position.set(x, y, z);
    scene.add(group);
    fridgeInteriorItems.push(group);
    const add = (geo, mat, px, py, pz, scale=[1,1,1]) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(px, py, pz);
        m.scale.set(...scale);
        m.castShadow = true;
        m.receiveShadow = true;
        group.add(m);
        return m;
    };
    if (item.drink) {
        // Minuman kombo: gelas bening berisi minuman + sedotan.
        add(new THREE.CylinderGeometry(.07,.055,.24,16),new THREE.MeshStandardMaterial({color:'#dff1f5',transparent:true,opacity:.45,roughness:.15}),0,.12,0);
        add(new THREE.CylinderGeometry(.06,.05,.17,16),material,0,.09,0);
        add(new THREE.CylinderGeometry(.007,.007,.3,6),new THREE.MeshStandardMaterial({color:'#e05a4a'}),.02,.2,0);
    } else if (type.includes('wortel')) {
        const m=add(new THREE.ConeGeometry(.085,.34,10),material,0,.17,0); m.rotation.z=Math.PI;
        add(new THREE.ConeGeometry(.055,.12,8),green,0,.38,0);
    } else if (type.includes('sayur')) {
        add(new THREE.SphereGeometry(.13,16,12),green,-.07,.13,0,[.8,1.3,.65]);
        add(new THREE.SphereGeometry(.13,16,12),material,.07,.13,0,[.8,1.3,.65]);
        add(new THREE.CylinderGeometry(.025,.035,.12,8),green,0,.04,0);
    } else if (type.includes('telur')) {
        add(new THREE.SphereGeometry(.12,18,14),white,0,.12,0,[.78,1.18,.78]);
    } else if (type.includes('nasi')) {
        add(new THREE.CylinderGeometry(.13,.15,.11,16),white,0,.07,0);
        add(new THREE.SphereGeometry(.12,16,12),white,0,.13,0,[1,.5,1]);
    } else if (type.includes('mie')) {
        add(new THREE.TorusKnotGeometry(.085,.025,40,8),material,0,.13,0,[1,1,.7]);
    } else if (type.includes('ayam')) {
        add(new THREE.SphereGeometry(.13,16,12),material,0,.13,0,[1.25,.8,.85]);
        add(new THREE.CylinderGeometry(.025,.035,.19,8),white,.13,.12,.02);
    } else if (type.includes('tusuk')) {
        add(new THREE.CylinderGeometry(.012,.012,.34,8),new THREE.MeshStandardMaterial({color:'#98734d'}),0,.17,0);
        for(let j=0;j<3;j++) add(new THREE.BoxGeometry(.07,.07,.07),material,-.03+j*.04,.15,.01);
    } else if (type.includes('kaldu') || type.includes('saus')) {
        add(new THREE.CylinderGeometry(.075,.09,.22,14),material,0,.13,0);
        add(new THREE.CylinderGeometry(.035,.035,.045,12),white,0,.265,0);
    } else if (type.includes('pisang')) {
        add(new THREE.TorusGeometry(.11,.045,8,18,Math.PI*1.25),material,0,.13,0);
    } else if (type.includes('bumbu')) {
        add(new THREE.SphereGeometry(.105,16,12),material,0,.12,0,[1,1,.85]);
        add(new THREE.ConeGeometry(.035,.08,8),green,0,.23,0);
    } else {
        add(new THREE.SphereGeometry(.11,16,12),material,0,.12,0,[.95,1.1,.9]);
    }
    return group;
}

function createFridgeIngredientDisplay() {
    // Rak dan rongga sudah dibuat di cafeInterior.js; di sini hanya bahan resep.
    currentRecipeIngredients.forEach((item, index) => {
        const miniature = makeFridgeMiniature(item, index);
        miniature.userData.ingredientIndex = index;
    });
}

function refreshFridgeDisplay() {
    for (const item of fridgeInteriorItems) {
        scene.remove(item);
        item.traverse?.(child => {
            if (child.geometry) child.geometry.dispose();
        });
    }
    fridgeInteriorItems.length = 0;
    createFridgeIngredientDisplay();
}


function setFridgeDoor(open) {
    if (!fridgeDoorPivot) return;

    fridgeDoorTarget = open ? FRIDGE_OPEN_ANGLE : 0;

    if (!open) {
        fridgeDoorAngle = 0;
        fridgeDoorPivot.rotation.y = 0;
    }
}


// Pastikan kulkas tertutup sejak halaman pertama kali dimuat,
// bukan hanya setelah tombol MULAI BERMAIN ditekan.
setFridgeDoor(false);

function updateFridgeDoorAnimation(delta) {
    if (!fridgeDoorPivot) return;
    fridgeDoorAngle += (fridgeDoorTarget - fridgeDoorAngle) * Math.min(1, delta * 9);
    fridgeDoorPivot.rotation.y = fridgeDoorAngle;

    // Lampu kulkas menyala sesuai seberapa lebar pintu terbuka.
    const openAmount = Math.min(1, Math.abs(fridgeDoorAngle) / Math.abs(FRIDGE_OPEN_ANGLE));
    fridgeLight.intensity = openAmount * 2.2;
    if (fridgeLampMesh) fridgeLampMesh.material.emissiveIntensity = 0.15 + openAmount * 1.6;
}

function renderFridgeIngredientList() {
    const holder = document.getElementById('fd-fridge-ingredients');
    if (!holder) return;
    holder.innerHTML = currentRecipeIngredients.map((item, index) => {
        const collected = index < gameState.ingredients;
        return `<span class="fd-fridge-item ${collected ? 'collected' : ''}">${collected ? '✓' : item.icon} ${item.name}</span>`;
    }).join('');
}

function updateFridgeProximity() {
    // Jarak dihitung dari muka pintu kulkas (bukan dari titik tengah badan),
    // jadi chef tidak perlu menempel ke kulkas — cukup berada di depannya.
    const FRIDGE_X = 5;
    const FRIDGE_HALF_WIDTH = 0.9;
    const FRIDGE_FRONT_Z = -3.7;
    const FRIDGE_REACH = 2.6;
    const dx = Math.max(0, Math.abs(chef.position.x - FRIDGE_X) - FRIDGE_HALF_WIDTH);
    const dz = Math.max(0, chef.position.z - FRIDGE_FRONT_Z);
    const distance = Math.hypot(dx, dz);

    fridgeNearby = gameState.active &&
        gameState.stage === 0 &&
        distance <= FRIDGE_REACH;

    const hint = $fd('fd-hint');
    const label = $fd('fd-station-label');

    if (fridgeNearby && gameState.ingredients < gameState.ingredientTarget) {
        hint.textContent = `🧊 AMBIL BAHAN DARI KULKAS · TEKAN E (${gameState.ingredients}/${gameState.ingredientTarget})`;
        hint.style.background = 'rgba(75,99,67,.94)';
        hint.style.display = 'block';
        label.textContent = 'KULKAS BAHAN RESEP';
        label.style.display = 'block';
    } else {
        hint.style.display = 'none';
        label.style.display = 'none';
    }
}
function collectRecipeIngredient() {
    if (!fridgeNearby || !gameState.active || gameState.stage !== 0) return false;
    if (gameState.ingredients >= gameState.ingredientTarget) {
        showGameMessage('Bahan resep sudah lengkap. Menuju meja persiapan!');
        return true;
    }
    const item = currentRecipeIngredients[gameState.ingredients];
    if (!item) return true;
    if (fridgeDoorPivot && Math.abs(fridgeDoorAngle - FRIDGE_OPEN_ANGLE) > 0.25) {
        setFridgeDoor(true);
        showGameMessage('Kulkas dibuka. Tekan E lagi untuk mengambil bahan.');
        return true;
    }
    const takenIndex = gameState.ingredients;
    const takenMiniature = fridgeInteriorItems.find(obj => obj.userData?.ingredientIndex === takenIndex);
    if (takenMiniature) takenMiniature.visible = false;
    gameState.ingredients++;
    gameState.score += 10;
    gameState.coins += 1;
    updateGameHUD();
    showGameMessage(`${item.icon} ${item.name} diambil dari kulkas! +10 skor`);
    playGameTone(720, 0.09);
    if (gameState.ingredients >= gameState.ingredientTarget) {
        showGameMessage('Semua bahan resep lengkap! Lanjut ke meja persiapan.');
        setFridgeDoor(false);
    }
    return true;
}

// ============================================
// SISTEM BAHAN DARI KULKAS - TANPA BAHAN BERSERAKAN / RINTANGAN
// ============================================
function resetIngredients() {
    gameState.ingredients = 0;
    updateGameHUD();
}

let activeQuizQuestion = null;
let quizAnswered = false;
let quizAttempts = 0;
let quizCloseTimer = null;

// Soal dikocok seperti kartu: tidak ada soal yang berulang sebelum semuanya keluar.
let quizDeck = [];

function shuffleArray(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function drawQuizQuestion() {
    if (quizDeck.length === 0) {
        const lastQuestion = activeQuizQuestion?.q;
        quizDeck = shuffleArray(kitchenQuizQuestions);
        // Hindari soal terakhir muncul lagi di awal putaran baru.
        if (quizDeck.length > 1 && quizDeck[quizDeck.length - 1].q === lastQuestion) {
            quizDeck.unshift(quizDeck.pop());
        }
    }
    const picked = quizDeck.pop();

    // Acak urutan pilihan jawaban agar posisi jawaban benar tidak mudah ditebak.
    const correctText = picked.options[picked.answer];
    const options = shuffleArray(picked.options);
    return { ...picked, options, answer: options.indexOf(correctText) };
}

function showKitchenQuiz() {
    activeQuizQuestion = drawQuizQuestion();
    quizAnswered = false;
    quizAttempts = 0;
    gameState.quizOpen = true;
    clearTimeout(quizCloseTimer);
    $fd('fd-quiz-question').textContent = activeQuizQuestion.q;
    $fd('fd-quiz-feedback').style.color = '#9b624c';
    $fd('fd-quiz-feedback').textContent = 'Pilih satu jawaban. Waktu permainan dijeda. Benar di percobaan pertama = bonus terbesar!';
    const options = $fd('fd-quiz-options');
    options.innerHTML = '';
    activeQuizQuestion.options.forEach((text, index) => {
        const button = document.createElement('button');
        button.className = 'fd-quiz-option';
        button.textContent = text;
        button.addEventListener('click', () => answerKitchenQuiz(index));
        options.appendChild(button);
    });
    $fd('fd-quiz').style.display = 'flex';
}

function closeKitchenQuiz() {
    if ($fd('fd-quiz').style.display === 'none') return;
    clearTimeout(quizCloseTimer);
    $fd('fd-quiz').style.display = 'none';
    $fd('fd-quiz-feedback').style.color = '#9b624c';
    gameState.quizOpen = false;
    showGameMessage('Jawaban benar! Sekarang masukkan ke kompor.');
    updateGameHUD();
}

// Ketuk umpan balik untuk menutup lebih cepat setelah menjawab benar.
$fd('fd-quiz-feedback').addEventListener('click', () => {
    if (quizAnswered) closeKitchenQuiz();
});

function answerKitchenQuiz(index) {
    if (quizAnswered || !gameState.active) return;
    const buttons = $fd('fd-quiz-options').querySelectorAll('button');
    if (index === activeQuizQuestion.answer) {
        quizAnswered = true;
        const bonus = quizAttempts === 0 ? 40 : quizAttempts === 1 ? 20 : 10;
        gameState.score += bonus;
        if (quizAttempts === 0) gameState.coins += 2;
        const fact = gameState.currentOrder?.fact;
        $fd('fd-quiz-feedback').style.color = '#58734f';
        $fd('fd-quiz-feedback').textContent =
            `${activeQuizQuestion.explain} +${bonus} skor${quizAttempts === 0 ? ' dan +2 koin' : ''}!` +
            (fact ? `\n💡 ${fact} (ketuk untuk lanjut)` : '');
        $fd('fd-quiz-feedback').style.whiteSpace = 'pre-line';
        playGameTone(780, 0.16);
        buttons.forEach(button => button.disabled = true);
        updateGameHUD();
        quizCloseTimer = setTimeout(closeKitchenQuiz, fact ? 4200 : 1200);
    } else {
        quizAttempts++;
        gameState.score = Math.max(0, gameState.score - 5);
        buttons[index].disabled = true;
        $fd('fd-quiz-feedback').textContent = 'Belum tepat (−5 skor). Coba pilih jawaban lain!';
        $fd('fd-quiz-feedback').style.color = '#b45e4c';
        playGameTone(230, 0.13, 'triangle');
        updateGameHUD();
    }
}

function playGameTone(frequency = 520, duration = 0.09, type = 'sine') {
    try {
        playTone(frequency, duration, type);
    } catch (error) {
        // Audio opsional; gameplay tetap berjalan jika browser menolak audio.
    }
}

function setGameScreen(title, copy, buttons) {
    renderGameScreen(title, copy, buttons);
}

let lastStartLevel = 1;
let lastEndless = false;

// level: nomor level dari menu; jika dipanggil dari tombol (event), ulangi level terakhir.
function startGame(level, opts) {
    if (Number.isInteger(level)) {
        lastStartLevel = level;
        lastEndless = opts?.endless === true;
    }
    gameState.endless = lastEndless;
    gameState.bankedCoins = 0;
    gameState.score = 0;
    gameState.coins = 0;
    gameState.combo = 0;
    gameState.ordersCompleted = 0;
    gameState.revenue = 0;
    gameState.level = lastStartLevel;
    beginLevel(true);
}

function startNextLevel() {
    gameState.level = gameState.endless ? gameState.level + 1 : Math.min(gameState.level + 1, LEVELS.length);
    beginLevel(false);
}

// Menyiapkan satu level (dipakai oleh startGame dan startNextLevel).
function beginLevel(isFirst) {
    const lv = currentLevel();
    gameState.timeLeft = lv.time;
    gameState.levelOrders = 0;
    gameState.levelTarget = lv.orders;
    gameState.levelStats = { fast: 0, angry: 0, perfect: 0, burned: 0, reqMet: 0, reqTotal: 0 };
    gameState.paymentActive = false;
    gameState.completedRecipes = [];
    resetKitchenState();
    events.reset(gameState.level);
    // Reset pengantaran & pelanggan yang berjalan masuk lewat pintu cafe
    deliveryState.active = false;
    deliveryState.phase = 'idle';
    chefDeliveryTray.visible = false;
    clearMeals();
    orderBubble.clear();
    cafeCharacters.resetNPC?.();
    if (isFirst) beginCameraTransition();
    gameState.stage = 0;
    gameState.actionTimer = 0;
    gameState.actionKind = null;
    setFridgeDoor(false);
    resetIngredients();
    gameState.started = true;
    gameState.paused = false;
    gameState.active = true;
    chef.position.set(0, chefBaseY, 4.5);
    chooseNextOrder();
    $fd('fd-screen').style.display = 'none';
    $fd('fd-action').style.display = 'none';
    $fd('fd-quiz').style.display = 'none';
    mainMenu.hide();
    window.focus();
    renderer.domElement.focus({ preventScroll: true });
    showLevelBanner(gameState.level, lv, gameState.endless ? '∞' : LEVELS.length);
    showGameMessage(isFirst ? 'Pesanan pertama masuk! Ayo mulai memasak.' : `Level ${gameState.level} dimulai!`);
    updateGameHUD();
}

function pauseGame() {
    if (!gameState.started || gameState.timeLeft <= 0 || gameState.paymentActive) return;
    gameState.paused = true;
    gameState.active = false;
    setGameScreen('JEDA', 'Permainan sedang dijeda. Siap kembali ke dapur?', [
        { label: 'LANJUTKAN', onClick: resumeGame },
        { label: 'ULANGI', secondary: true, onClick: startGame },
        { label: 'MENU UTAMA', ghost: true, onClick: showMainMenu }
    ]);
}

function resumeGame() {
    gameState.paused = false;
    gameState.active = true;
    $fd('fd-screen').style.display = 'none';
}

// Buku Menu interaktif (tombol / tekan B). Waktu berhenti selama terbuka.
createMenuBook({
    recipes,
    drinks: DRINKS,
    ingredients: recipeIngredients,
    playTone: playGameTone,
    onToggle: (isOpen) => { gameState.bookOpen = isOpen; }
});

const shop = createShop({
    playTone: playGameTone,
    onClose: () => mainMenu.refresh?.()
});

const mainMenu = createMainMenu({
    recipes,
    drinks: DRINKS,
    levels: LEVELS,
    getUnlocked: getUnlockedLevel,
    getStars,
    getWallet,
    isEndlessUnlocked,
    getHighScore: () => gameState.highScore,
    onStart: startGame,
    onShop: () => shop.open(),
    playTone: playGameTone
});

function showMainMenu() {
    gameState.active = false;
    gameState.started = false;
    gameState.paused = false;
    $fd('fd-action').style.display = 'none';
    $fd('fd-screen').style.display = 'none';
    $fd('fd-quiz').style.display = 'none';
    menuCameraTime = 0;
    orderBubble.clear();
    bankRunCoins();
    resetKitchenState();
    // Bersihkan pelanggan yang masih makan/membayar dari permainan sebelumnya.
    clearMeals();
    deliveryState.active = false;
    deliveryState.phase = 'idle';
    chefDeliveryTray.visible = false;
    gameState.paymentActive = false;
    cafeCharacters.resetNPC?.();
    mainMenu.show();
}

function showGameOver() {
    gameState.active = false;
    gameState.actionTimer = 0;
    prepGame.cancel();
    cookGame.cancel();
    events.clear();
    gameState.quizOpen = false;
    $fd('fd-quiz').style.display = 'none';
    $fd('fd-action').style.display = 'none';
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('foodieDashHighScore', String(gameState.highScore));
    }
    orderBubble.clear();
    stoveBubble.clear();
    bankRunCoins();
    const levelText = gameState.endless ? `${gameState.level} (Tanpa Batas)` : `${gameState.level}/${LEVELS.length}`;
    setGameScreen('WAKTU HABIS!', `Level dicapai: <b>${levelText}</b><br>Skor akhir: <b>${gameState.score.toLocaleString('id-ID')}</b><br>Pesanan selesai: <b>${gameState.ordersCompleted}</b><br>Koin terkumpul: <b>${gameState.coins}</b><br>Dompet koin: <b>🪙 ${getWallet().toLocaleString('id-ID')}</b><br>Pendapatan cafe: <b>${formatRupiah(gameState.revenue)}</b><br>Rekor terbaik: <b>${gameState.highScore.toLocaleString('id-ID')}</b>`, [
        { label: 'MAIN LAGI', onClick: startGame },
        { label: 'TOKO UPGRADE', secondary: true, onClick: () => shop.open() },
        { label: 'MENU UTAMA', ghost: true, onClick: showMainMenu }
    ]);
}

function startPrepGame() {
    gameState.actionKind = 'prep';
    gameState.actionDuration = 1;
    gameState.actionTimer = 1; // penanda "sibuk" selama mini-game berjalan
    $fd('fd-action').style.display = 'none';
    const speed = Math.min(1.9, 0.85 + (gameState.level - 1) * 0.1);
    showGameMessage('🔪 Potong tepat di zona hijau!');
    playGameTone(600, 0.12);
    prepGame.start({ cuts: 3, speed, onFinish: finishPrepGame });
}

let lastPrepBonus = 0;

function finishPrepGame(result) {
    lastPrepBonus = result.perfect * 15 + result.good * 8;
    gameState.score += lastPrepBonus;
    gameState.levelStats.perfect += result.perfect;
    if (gameState.currentOrder?.track) gameState.currentOrder.track.prepPerfect = result.perfect;
    gameState.actionTimer = 0;
    completeStationAction();
}

// ---------- Mini-game memasak (aduk / ulek / bolak-balik, + tuang minuman untuk kombo) ----------
let lastCookBonus = 0;

const gradeBonus = (r) => r.perfect * 15 + r.good * 8;

function startCookGame() {
    const order = gameState.currentOrder;
    if (!order) return;
    gameState.actionKind = 'cook';
    gameState.actionDuration = 1;
    gameState.actionTimer = 1; // penanda "sibuk" selama mini-game berjalan
    $fd('fd-action').style.display = 'none';
    const speed = Math.min(1.8, 0.9 + (gameState.level - 1) * 0.1);
    const kind = order.cookGame || 'stir';
    showGameMessage(kind === 'grind' ? '🥣 Tahan, lalu lepas di zona hijau!' : kind === 'flip' ? '🍢 Ketuk saat sate melewati garis!' : '🥄 Ketuk berulang agar sendok di zona hijau!');
    playGameTone(420, 0.12);
    cookGame.start(kind, {
        speed,
        onFinish: (dish) => {
            if (order.track) order.track.cookPerfect = dish.perfect;
            if (order.drink) {
                showGameMessage(`${order.drink.icon} Sekarang tuang ${order.drink.name}!`);
                cookGame.start('pour', { speed, onFinish: (pour) => finishCookGame(dish, pour) });
            } else {
                finishCookGame(dish, null);
            }
        }
    });
}

function finishCookGame(dish, pour) {
    lastCookBonus = gradeBonus(dish) + (pour ? gradeBonus(pour) : 0);
    gameState.score += lastCookBonus;
    gameState.actionTimer = 0;
    completeStationAction();
}

// Efek kejadian acak saat dimulai (efek berdurasi dibaca lewat getter events.*).
function onCafeEventStart(def) {
    if (def.id === 'help') {
        // Pelanggan dihibur: kesabaran semua pesanan pulih 40% dari maksimum.
        const heal = (h) => { if (h && h.patienceMax && !h.orderAngry) h.patienceLeft = Math.min(h.patienceMax, h.patienceLeft + h.patienceMax * 0.4); };
        if (gameState.currentOrder) heal(gameState);
        if (stove.snapshot) heal(stove.snapshot);
        if (parkedState?.order) heal(parkedState);
    }
    showGameMessage(`${def.icon} ${def.name} ${def.text}`, def.good);
    playGameTone(def.good ? 784 : 240, 0.2, def.good ? 'sine' : 'triangle');
}

function beginStationAction(station) {
    if (gameState.actionTimer > 0) return;
    gameState.actionKind = station.id;
    if (station.id === 'prep') {
        startPrepGame();
        return;
    }
    if (station.id === 'cook') {
        startCookGame();
        return;
    }
    gameState.actionDuration = station.id === 'cook' ? 1.3 : 1.7;
    gameState.actionTimer = gameState.actionDuration;
    const titles = {
        cook: '🍳 Memasukkan bahan ke wajan...',
        serve: '🍽️ Menyajikan pesanan untuk pelanggan...'
    };
    $fd('fd-action-title').textContent = titles[station.id];
    $fd('fd-action-fill').style.width = '0%';
    $fd('fd-action').style.display = 'block';
    showGameMessage(titles[station.id]);
    playGameTone(station.id === 'cook' ? 420 : 600, 0.12);
}

function completeStationAction() {
    const kind = gameState.actionKind;

    gameState.actionKind = null;
    $fd('fd-action').style.display = 'none';

    if (kind === 'prep') {
        showGameMessage(
            `Bahan ${gameState.currentOrder.name} selesai dipotong!${lastPrepBonus ? ` +${lastPrepBonus} skor` : ''}`
        );
        gameState.stage = 1;
        playGameTone(660, 0.13);
        showKitchenQuiz();

    } else if (kind === 'cook') {
        loadStove();
    }

    updateGameHUD();
}


function interactWithStation(station) {
    if (!gameState.active || !station || gameState.actionTimer > 0) return;
    if (station.id === 'collect') {
        collectFromStove();
        return;
    }
    if (!gameState.currentOrder) return;
    if (station.id === 'prep' && gameState.ingredients < gameState.ingredientTarget) {
        showGameMessage(`Kumpulkan ${gameState.ingredientTarget} bahan dulu! (${gameState.ingredients}/${gameState.ingredientTarget})`, false);
        return;
    }
    if (station.stage !== gameState.stage) {
        const needed = ['meja persiapan', 'kompor', 'area penyajian'][gameState.stage];
        showGameMessage(`Sekarang menuju ${needed}!`, false);
        return;
    }
    if (station.id === 'cook' && stove.busy) {
        showGameMessage('Kompor masih dipakai. Tunggu masakan matang lalu angkat!', false);
        return;
    }
    beginStationAction(station);
}

// BATAS AREA PERGERAKAN KARAKTER
const kitchenBounds = {
    minX: -23,
    maxX: 7.5,
    minZ: -6.5,
    maxZ: 7.5
};

window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && !event.repeat) {
        if (gameState.active) pauseGame();
        else if (gameState.paused) resumeGame();
    }
    if (event.code === 'Space' && !event.repeat && gameState.active) {
        if (prepGame.isActive()) prepGame.hit();
        else if (cookGame.isActive()) cookGame.press();
    }
    if (event.code === 'KeyE' && !event.repeat && (prepGame.isActive() || cookGame.isActive())) {
        if (gameState.active) (prepGame.isActive() ? prepGame.hit() : cookGame.press());
        return;
    }
    if (event.code === 'KeyE' && !event.repeat && $fd('fd-quiz').style.display !== 'flex') {
        if (deliveryState.active || gameState.bookOpen) return;
        if (collectRecipeIngredient()) return;
        if (nearbyStation) interactWithStation(nearbyStation);
        else if (gameState.active) showGameMessage('Dekati kulkas atau area kerja yang ditandai!', false);
    }
});

// Melepas E / Spasi = melepas tombol tahan pada mini-game ulek & tuang minuman.
window.addEventListener('keyup', (event) => {
    if (event.code === 'KeyE' || event.code === 'Space') cookGame.release();
});

$fd('fd-hint').style.display = 'none';
$fd('fd-station-label').style.display = 'none';

function updateNearbyStation() {
    updateFridgeProximity();
    const hint = $fd('fd-hint');
    const label = $fd('fd-station-label');
    const GREEN = 'rgba(75,99,67,.94)';
    const DARK = 'rgba(55,45,36,.88)';
    const showHint = (text, bg) => {
        hint.textContent = text;
        hint.style.background = bg;
        hint.style.display = 'block';
    };
    nearbyStation = null;

    if (!gameState.active || !gameState.started) return;

    if (deliveryState.active) {
        showHint('🍽️ CHEF SEDANG MENGANTAR PESANAN...', DARK);
        label.style.display = 'none';
        return;
    }
    if (prepGame.isActive() || cookGame.isActive() || gameState.quizOpen) {
        hint.style.display = 'none';
        label.style.display = 'none';
        return;
    }

    // 1) Masakan matang di kompor: prioritas untuk diangkat.
    if (stove.phase === 'ready') {
        const cook = stationPoints.find(st => st.id === 'cook');
        if (Math.hypot(chef.position.x - cook.x, chef.position.z - cook.z) <= 1.8) {
            nearbyStation = { id: 'collect', name: 'KOMPOR', action: 'E · ANGKAT MASAKAN', x: cook.x, z: cook.z, stage: -1 };
            showHint('🔔 MASAKAN MATANG · TEKAN E UNTUK MENGANGKAT', GREEN);
            label.textContent = 'KOMPOR';
            label.style.display = 'block';
            return;
        }
    }

    // 2) Dekat kulkas dan bahan belum lengkap: petunjuk ditangani updateFridgeProximity.
    if (fridgeNearby && gameState.ingredients < gameState.ingredientTarget) return;

    label.style.display = 'none';
    hint.style.display = 'none';

    if (!gameState.currentOrder) {
        if (stove.busy) {
            showHint(stove.phase === 'ready'
                ? '🔔 Masakan matang! Ke kompor lalu tekan E'
                : '⏳ Menunggu masakan matang di kompor…', DARK);
        }
        return;
    }

    const targetStation = stationPoints.find(station => station.stage === gameState.stage);
    if (!targetStation) return;

    const distance = Math.hypot(
        chef.position.x - targetStation.x,
        chef.position.z - targetStation.z
    );
    nearbyStation = distance <= 1.65 ? targetStation : null;

    if (gameState.stage === 0 && gameState.ingredients < gameState.ingredientTarget) {
        showHint(`🧊 Ambil bahan dari kulkas dulu (${gameState.ingredients}/${gameState.ingredientTarget})`, DARK);
        label.textContent = 'KULKAS BAHAN RESEP';
        label.style.display = 'block';
        return;
    }

    if (nearbyStation) {
        if (targetStation.id === 'cook' && stove.busy) {
            showHint('⏳ KOMPOR MASIH DIPAKAI · tunggu masakan matang', DARK);
        } else {
            showHint(`${targetStation.action}  ·  TEKAN E`, GREEN);
        }
        label.textContent = targetStation.name;
        label.style.display = 'block';
    } else {
        const targetDirections = [
            'Dekati meja persiapan lalu tekan E',
            stove.busy ? 'Pesanan siap dimasak — tunggu kompor kosong' : 'Dekati KOMPOR lalu tekan E',
            'Dekati area penyajian lalu tekan E'
        ];
        showHint(targetDirections[gameState.stage] || 'Dekati area kerja dapur', DARK);
    }
}

function onCustomerAngry() {
    gameState.levelStats.angry++;
    gameState.combo = 0;
    gameState.score = Math.max(0, gameState.score - 50);
    gameState.timeLeft = Math.max(0, gameState.timeLeft - 10);
    showGameMessage('😡 Pelanggan kehilangan kesabaran! -50 skor, -10 detik', false);
    playGameTone(200, 0.25, 'triangle');
}

// `holder` bisa gameState (pesanan di tangan chef) atau snapshot pesanan lain.
function tickCustomerPatience(holder, delta) {
    holder.orderElapsed += delta;
    if (holder.patienceLeft <= 0) return;
    holder.patienceLeft = Math.max(0, holder.patienceLeft - delta * events.patienceRate());
    if (holder.patienceLeft === 0 && !holder.orderAngry) {
        holder.orderAngry = true;
        onCustomerAngry();
    }
}

function updatePatience(delta) {
    if (
        !gameState.active || !gameState.started ||
        gameState.bookOpen || gameState.paymentActive || gameState.quizOpen
    ) return;

    // Pelanggan yang pesanannya di kompor / diparkir tetap kehilangan kesabaran.
    if (stove.snapshot) tickCustomerPatience(stove.snapshot, delta);
    if (parkedState?.order) tickCustomerPatience(parkedState, delta);

    if (!gameState.currentOrder || deliveryState.active) return;
    tickCustomerPatience(gameState, delta);
}

let lastHudSecond = -1;

function updateCookingTimer(delta) {
    if (!gameState.active) return;

    // Selama mini-game potong, penanda "sibuk" dijaga oleh mini-game itu sendiri.
    if (gameState.actionTimer > 0 && !prepGame.isActive() && !cookGame.isActive()) {
        gameState.actionTimer = Math.max(0, gameState.actionTimer - delta);
        const progress = 1 - gameState.actionTimer / gameState.actionDuration;
        $fd('fd-action-fill').style.width = `${Math.round(progress * 100)}%`;
        if (gameState.actionTimer <= 0) completeStationAction();
    }

    // Waktu berhenti selama animasi pembayaran, buku menu, atau kuis.
    if (!gameState.paymentActive && !gameState.bookOpen && !gameState.quizOpen) gameState.timeLeft -= delta;
    if (gameState.timeLeft <= 0) {
        gameState.timeLeft = 0;
        updateGameHUD();
        showGameOver();
        return;
    }
    // HUD hanya diperbarui saat detik berganti (bukan setiap frame).
    const sec = Math.ceil(gameState.timeLeft);
    if (sec !== lastHudSecond) {
        lastHudSecond = sec;
        updateGameHUD();
    }
}

chooseNextOrder();

// ============================================
// 23. ANIMASI PERGERAKAN
// ============================================

const clock = new THREE.Clock();

// ============================================
// KAMERA SINEMATIK MENU UTAMA
// Kamera perlahan menyapu ruang cafe & pintu masuk
// di belakang tampilan menu.
// ============================================
let menuCameraTime = 0;
const menuLookTarget = new THREE.Vector3();

function updateMenuCamera(delta) {
    menuCameraTime += delta;
    const t = menuCameraTime * 0.16;
    camera.position.set(
        -16.2 + Math.sin(t) * 2.4,
        5.1 + Math.sin(t * 0.7) * 0.3,
        7.3
    );
    menuLookTarget.set(-16.5 + Math.sin(t) * 0.9, 1.9, -5.2);
    camera.lookAt(menuLookTarget);
}

// Transisi halus dari kamera menu ke kamera permainan.
const cameraTransition = {
    t: 1,
    position: new THREE.Vector3(),
    quaternion: new THREE.Quaternion()
};

function beginCameraTransition() {
    cameraTransition.t = 0;
    cameraTransition.position.copy(camera.position);
    cameraTransition.quaternion.copy(camera.quaternion);
}

function applyCameraTransition(delta) {
    if (cameraTransition.t >= 1) return;
    cameraTransition.t = Math.min(1, cameraTransition.t + delta / 1.4);
    const e = 1 - Math.pow(1 - cameraTransition.t, 3);
    const targetPosition = camera.position.clone();
    const targetQuaternion = camera.quaternion.clone();
    camera.position.lerpVectors(cameraTransition.position, targetPosition, e);
    camera.quaternion.slerpQuaternions(cameraTransition.quaternion, targetQuaternion, e);
}

// Di menu utama, pelanggan terus berdatangan lewat pintu depan agar suasana hidup.
let menuNpcIdle = 0;
function updateMenuAmbience(delta) {
    if (gameState.started || gameState.paused) return;
    if (cafeCharacters.isNpcDone?.()) {
        menuNpcIdle += delta;
        if (menuNpcIdle > 5) {
            menuNpcIdle = 0;
            cafeCharacters.resetMainNPC();
        }
    }
}

const cookingFx = createCookingFx(scene, chef, { onChop: () => { if (!prepGame.isActive() && !cookGame.isActive()) playChop(); } });
setupSoundControls();

showMainMenu();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    cafeCharacters.update(delta, clock.elapsedTime);

updateCookingTimer(delta);
updatePatience(delta);
if (gameState.active && !gameState.paused) {
    prepGame.update(delta);
    cookGame.update(delta);
}
events.update(delta, gameState.active && gameState.started && !gameState.paused && !gameState.bookOpen && !gameState.paymentActive && !gameState.quizOpen && !allOrdersDelivered);
updateStove(delta);
updateStoveHUD();
updateLevelHUD(gameState, currentLevel());
orderBubble.update(
    delta,
    gameState.patienceMax ? gameState.patienceLeft / gameState.patienceMax : 1,
    gameState.orderAngry
);
stoveBubble.update(
    delta,
    stove.snapshot ? patienceRatioOf(stove.snapshot) : 1,
    stove.snapshot ? stove.snapshot.orderAngry : false
);
updateFridgeDoorAnimation(delta);
cafeDoors.update(
    delta,
    [chef, ...cafeCharacters.walkers.filter(w => w.visible)],
    clock.elapsedTime
);
updateMenuAmbience(delta);
updateCoinFx(delta);
updatePOS(delta);
updateCustomerOrderGesture(delta);
updateAutomaticDelivery(delta);
updateMeals(delta);
updateNearbyStation();

    let inputX = 0;
    let inputZ = 0;

    if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;

    if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

    const manualMoving =
    gameState.active &&
    !gameState.bookOpen &&
    gameState.actionTimer <= 0 &&
    !deliveryState.active &&
    $fd('fd-quiz').style.display !== 'flex' &&
    (inputX !== 0 || inputZ !== 0);

const autoWalking =
    deliveryState.active &&
    deliveryState.phase === 'walk';

const moving = manualMoving || autoWalking;
    if (
    !gameState.active ||
    gameState.actionTimer > 0 ||
    deliveryState.active ||
    $fd('fd-quiz').style.display === 'flex'
) {
    inputX = 0;
    inputZ = 0;
}

    // Gerakan mengikuti arah kamera
    if (manualMoving) {
        const length = Math.sqrt(
            inputX * inputX + inputZ * inputZ
        );

        inputX /= length;
        inputZ /= length;

        const cosYaw = Math.cos(cameraYaw);
        const sinYaw = Math.sin(cameraYaw);

        const moveX = inputX * cosYaw - inputZ * sinYaw;
        const moveZ = inputX * sinYaw + inputZ * cosYaw;

        // Periksa tabrakan arah X
        const nextX = chef.position.x + moveX * moveSpeed * delta;

        if (canStep(chef.position.x, chef.position.z, nextX, chef.position.z)) {
            chef.position.x = nextX;
        }

        // Periksa tabrakan arah Z
        const nextZ = chef.position.z + moveZ * moveSpeed * delta;

        if (canStep(chef.position.x, chef.position.z, chef.position.x, nextZ)) {
            chef.position.z = nextZ;
        }

        chef.rotation.y = Math.atan2(moveX, moveZ);
    }

    // Membatasi area pergerakan
    chef.position.x = THREE.MathUtils.clamp(
        chef.position.x,
        kitchenBounds.minX,
        kitchenBounds.maxX
    );

    chef.position.z = THREE.MathUtils.clamp(
        chef.position.z,
        kitchenBounds.minZ,
        kitchenBounds.maxZ
    );

    // Animasi melompat
    if (gameState.active && gameState.actionTimer <= 0 && isJumping) {
        jumpVelocity -= gravity * delta;
        chef.position.y += jumpVelocity * delta;

        if (chef.position.y <= chefBaseY) {
            chef.position.y = chefBaseY;
            jumpVelocity = 0;
            isJumping = false;
        }
    } else if (!isJumping) {
        chef.position.y = chefBaseY;
    }

    // Animasi kaki berjalan
    if (moving && !isJumping) {
        const walkCycle = Math.sin(clock.elapsedTime * 10);

        leftLegPivot.rotation.x = walkCycle * 0.55;
        rightLegPivot.rotation.x = -walkCycle * 0.55;
    } else {
        leftLegPivot.rotation.x = 0;
        rightLegPivot.rotation.x = 0;
    }

    // Ayunan tangan
    if (moving) {
        leftArm.rotation.z =
            -0.5 + Math.sin(clock.elapsedTime * 12) * 0.35;

        rightArm.rotation.z =
            0.5 - Math.sin(clock.elapsedTime * 12) * 0.35;
    } else {
        leftArm.rotation.z = -0.5;
        rightArm.rotation.z = 0.5;
    }

    if (gameState.active && gameState.actionTimer > 0) {
        const actionPulse = Math.sin(clock.elapsedTime * 10) * 0.12;
        if (gameState.actionKind === 'prep') {
            leftArm.rotation.z = -1.05 + actionPulse;
            rightArm.rotation.z = 1.05 - actionPulse;
        } else if (gameState.actionKind === 'cook') {
            leftArm.rotation.z = -0.9 + actionPulse;
            rightArm.rotation.z = 0.9 - actionPulse;
        } else if (gameState.actionKind === 'serve') {
            leftArm.rotation.z = -0.72;
            rightArm.rotation.z = 0.72;
        }
    }

    updateChefCarryPose();

    const action = gameState.started && gameState.actionTimer > 0 ? gameState.actionKind : null;
    if (action === 'prep' || action === 'cook') {
        isJumping = false;
        jumpVelocity = 0;
        chef.position.y = chefBaseY;
    }
    cookingFx.update(action, delta, gameState.paused);
    updateAudio(delta, {
        sizzling: action === 'cook' && !gameState.paused,
        quiet: gameState.paused || gameState.paymentActive
    });

    // ========================================
    // 24. PENGATURAN KAMERA POV
    // ========================================

    const forwardX = Math.sin(cameraYaw);
    const forwardZ = -Math.cos(cameraYaw);

if (!gameState.started && !gameState.paused) {
    updateMenuCamera(delta);
} else if (cameraMode === 3) {
    // KAMERA POV 3
    const cameraTargetPoint = new THREE.Vector3(
        chef.position.x,
        chef.position.y + 1.2,
        chef.position.z
    );

    const desiredCameraPosition = new THREE.Vector3(
        chef.position.x - forwardX * thirdPersonDistance,
        chef.position.y + 3.8 + Math.sin(cameraPitch) * 2,
        chef.position.z - forwardZ * thirdPersonDistance
    );

    // Cegah kamera melewati dinding dan furnitur
    const cameraDirection = new THREE.Vector3()
        .subVectors(desiredCameraPosition, cameraTargetPoint)
        .normalize();

    const cameraDistance = cameraTargetPoint.distanceTo(
        desiredCameraPosition
    );

    const cameraRay = new THREE.Raycaster(
        cameraTargetPoint,
        cameraDirection,
        0.2,
        cameraDistance
    );

    const cameraHits = cameraRay.intersectObjects(
        scene.children,
        true
    );

    const validHit = cameraHits.find(hit => {
        const object = hit.object;

        // Abaikan karakter sendiri
        if (chef.getObjectById(object.id)) return false;

        // Abaikan dekorasi tambahan (karpet, cahaya, debu, dll.)
        if (object.userData.noCamera) return false;

        // Abaikan lantai
        if (object.name.toLowerCase().includes('floor')) return false;

        return true;
    });

    if (validHit) {
        camera.position.copy(
            validHit.point.clone().addScaledVector(
                cameraDirection,
                -0.4
            )
        );
    } else {
        camera.position.copy(desiredCameraPosition);
    }

    camera.lookAt(cameraTargetPoint);

} else {
    // KAMERA POV 1
    camera.position.set(
        chef.position.x + forwardX * 0.68,
        chef.position.y + 1.72,
        chef.position.z + forwardZ * 0.68
    );

    camera.lookAt(
        camera.position.x + forwardX * 5,
        camera.position.y + Math.sin(cameraPitch) * 5,
        camera.position.z + forwardZ * 5
    );
}

    if (gameState.started) applyCameraTransition(delta);

    renderer.render(scene, camera);
}

// Menjalankan animasi
animate();

// ============================================
// 25. RESPONSIVE
// ============================================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// Tema tampilan dipasang terakhir agar menimpa gaya bawaan.
applyTheme();
