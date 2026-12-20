// ============================================
// VARIASI PESANAN
//  1) Paket kombo     : hidangan + minuman (6 pilihan, lihat DRINKS). Minuman diambil dari kulkas sebagai
//                       bahan tambahan, lalu dituang lewat mini-game saat memasak.
//                       Bayarannya lebih besar.
//  2) Permintaan khusus: syarat tambahan dari pelanggan. Terpenuhi = bonus skor;
//                       tidak terpenuhi = tidak ada hukuman.
// Frekuensi dan jenis permintaan naik bertahap sesuai level (level 1 = pesanan biasa).
// ============================================

// Daftar minuman (menu kombo). `ingredients`, `prep`, `region`, `fact` dipakai di Buku Menu & menu utama.
export const DRINKS = [
    {
        name: 'Es Teh', icon: '🧋', price: 8000, color: '#c47a3a', region: 'Seluruh Indonesia',
        ingredients: ['Teh', 'Gula', 'Es batu'], prep: 'Seduh teh pekat, larutkan gula, tuang ke gelas berisi es',
        fact: 'Es teh manis adalah minuman andalan warung makan di hampir seluruh Indonesia.'
    },
    {
        name: 'Es Jeruk', icon: '🍊', price: 10000, color: '#f5a623', region: 'Seluruh Indonesia',
        ingredients: ['Jeruk', 'Gula', 'Es batu'], prep: 'Peras jeruk, tambah gula dan es batu',
        fact: 'Es jeruk dibuat dari perasan jeruk segar; rasa segar dan asamnya cocok mendampingi hidangan gurih.'
    },
    {
        name: 'Es Kelapa', icon: '🥥', price: 12000, color: '#eef3e4', region: 'Pesisir Nusantara',
        ingredients: ['Kelapa muda', 'Sirup', 'Es batu'], prep: 'Serut daging kelapa muda, tuang air kelapa dan sirup, beri es',
        fact: 'Kelapa tumbuh di pesisir hampir seluruh Nusantara, dan air serta daging kelapa mudanya populer sebagai minuman penyegar.'
    },
    {
        name: 'Kopi Susu', icon: '☕', price: 12000, color: '#5a3520', region: 'Seluruh Indonesia',
        ingredients: ['Kopi', 'Susu', 'Gula'], prep: 'Seduh kopi, campur susu dan gula, tuang ke gelas berisi es',
        fact: 'Indonesia dikenal sebagai penghasil kopi, dari Gayo, Jawa, Toraja, hingga Flores.'
    },
    {
        name: 'Es Cendol', icon: '🍧', price: 11000, color: '#6fae4f', region: 'Jawa Barat',
        ingredients: ['Cendol', 'Santan', 'Gula merah'], prep: 'Siapkan cendol hijau, santan, dan sirup gula merah',
        fact: 'Butiran cendol hijau dibuat dari tepung beras dan diberi warna dari daun pandan atau suji, disajikan dengan santan dan gula merah.'
    },
    {
        name: 'Wedang Jahe', icon: '🫖', price: 9000, color: '#d99a3a', region: 'Jawa',
        ingredients: ['Jahe', 'Gula merah', 'Air panas'], prep: 'Geprek jahe, rebus bersama gula merah, saring',
        fact: 'Wedang jahe adalah minuman hangat dari rebusan jahe dan gula, nikmat disantap saat udara dingin.'
    }
];

export const DRINK_REWARD = 60; // tambahan skor dasar untuk pesanan kombo

// short  : label pendek di gelembung pesanan
// bonus  : tambahan skor jika terpenuhi
// minLevel: level paling awal permintaan ini muncul
export const REQUESTS = {
    neat: {
        id: 'neat', icon: '✨', short: 'POTONGAN RAPI', label: 'Potongan rapi',
        desc: 'minimal 2 potongan sempurna', bonus: 80, minLevel: 2, color: '#e3a82a'
    },
    mix: {
        id: 'mix', icon: '🥄', short: 'RACIKAN PAS', label: 'Racikan pas',
        desc: 'minimal 2 hasil sempurna saat memasak', bonus: 80, minLevel: 2, color: '#c47a3a'
    },
    rush: {
        id: 'rush', icon: '⚡', short: 'BURU-BURU', label: 'Buru-buru',
        desc: 'sabar lebih singkat, jangan sampai marah', bonus: 100, minLevel: 3, color: '#d1503a',
        patienceScale: 0.7
    },
    timing: {
        id: 'timing', icon: '🔔', short: 'ANGKAT CEPAT', label: 'Angkat cepat',
        desc: 'angkat dari kompor ≤3 dtk setelah matang', bonus: 80, minLevel: 3, color: '#4f8a6a'
    }
};

const clamp01 = (n) => Math.max(0, Math.min(1, n));

// Peluang per level (level 1 sengaja polos agar mudah dipelajari).
export function variety(level) {
    const l = Math.max(1, level);
    return {
        comboChance: l < 2 ? 0 : clamp01(0.15 + (l - 2) * 0.05),
        requestChance: l < 2 ? 0 : clamp01(0.25 + (l - 2) * 0.07)
    };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Mengembalikan { drink, request } (masing-masing bisa null) untuk pesanan baru.
export function rollOrderMods(level, rng = Math.random) {
    const v = variety(level);
    const drink = rng() < v.comboChance ? pick(DRINKS) : null;
    let request = null;
    if (rng() < v.requestChance) {
        // Pesanan kombo sudah lebih berat: jangan digabung dengan "buru-buru".
        const pool = Object.values(REQUESTS).filter(r => r.minLevel <= level && !(drink && r.id === 'rush'));
        if (pool.length) request = pick(pool);
    }
    return { drink, request };
}

// Menempelkan variasi ke objek pesanan (salinan resep) dan mengembalikannya.
export function applyOrderMods(order, level) {
    const { drink, request } = rollOrderMods(level);
    order.drink = drink ? { ...drink } : null;
    order.request = request ? { id: request.id } : null;
    // Catatan kemajuan untuk memeriksa permintaan khusus.
    order.track = { prepPerfect: 0, cookPerfect: 0, collectDelay: 99 };
    if (drink) order.reward += DRINK_REWARD;
    return order;
}

export function requestInfo(order) {
    return order?.request ? REQUESTS[order.request.id] || null : null;
}

// Skala kesabaran pelanggan untuk pesanan ini (kombo +20%, "buru-buru" lebih singkat).
export function patienceScaleFor(order) {
    let scale = 1;
    if (order?.drink) scale *= 1.2;
    const info = requestInfo(order);
    if (info?.patienceScale) scale *= info.patienceScale;
    return scale;
}

// Apakah permintaan khusus terpenuhi saat pesanan diantar?
export function isRequestMet(order, { angry = false } = {}) {
    const info = requestInfo(order);
    if (!info) return false;
    const t = order.track || {};
    switch (info.id) {
        case 'neat': return (t.prepPerfect || 0) >= 2;
        case 'mix': return (t.cookPerfect || 0) >= 2;
        case 'rush': return !angry;
        case 'timing': return (t.collectDelay ?? 99) <= 3;
        default: return false;
    }
}

// Teks ringkas untuk kartu pesanan di HUD.
export function describeMods(order) {
    const parts = [];
    if (order?.drink) parts.push(`${order.drink.icon} Kombo + ${order.drink.name}`);
    const info = requestInfo(order);
    if (info) parts.push(`${info.icon} ${info.label}: ${info.desc} (+${info.bonus})`);
    return parts;
}

// Item "bahan" tambahan di kulkas untuk minuman kombo.
export function drinkIngredient(drink) {
    return { name: drink.name, icon: drink.icon, color: drink.color, drink: true };
}
