// ============================================
// DOMPET KOIN & UPGRADE DAPUR
// Koin dari tiap permainan ditabung ke dompet (localStorage), lalu dipakai
// membeli upgrade permanen di Toko. Efek upgrade dibaca lewat objek `effects`.
// ============================================
const WALLET_KEY = 'foodieDashWallet';
const UPGRADE_KEY = 'foodieDashUpgrades';

export const UPGRADES = [
    {
        id: 'knife', icon: '🔪', name: 'Pisau Tajam', max: 3, costs: [40, 90, 160],
        desc: 'Zona hijau saat memotong bahan jadi lebih lebar.',
        effect: (lv) => `Zona potong +${lv * 15}%`
    },
    {
        id: 'stove', icon: '🔥', name: 'Kompor Turbo', max: 3, costs: [50, 110, 190],
        desc: 'Masakan di kompor matang lebih cepat.',
        effect: (lv) => `Waktu masak −${lv * 12}%`
    },
    {
        id: 'patience', icon: '😊', name: 'Keramahan Chef', max: 3, costs: [45, 100, 170],
        desc: 'Pelanggan lebih sabar menunggu pesanan.',
        effect: (lv) => `Kesabaran +${lv * 10}%`
    },
    {
        id: 'timer', icon: '⏳', name: 'Jam Pasir', max: 3, costs: [60, 120, 200],
        desc: 'Setiap pesanan diantar memberi tambahan waktu.',
        effect: (lv) => `Bonus waktu +${lv * 3} dtk`
    }
];

function readJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

export function getWallet() {
    return Math.max(0, Number(localStorage.getItem(WALLET_KEY) || 0)) || 0;
}

export function addToWallet(amount) {
    if (!(amount > 0)) return getWallet();
    const total = getWallet() + Math.round(amount);
    localStorage.setItem(WALLET_KEY, String(total));
    return total;
}

export function getUpgradeLevel(id) {
    const def = UPGRADES.find(u => u.id === id);
    if (!def) return 0;
    const saved = readJSON(UPGRADE_KEY, {});
    return Math.max(0, Math.min(def.max, Number(saved[id]) || 0));
}

export function getUpgradeCost(id) {
    const def = UPGRADES.find(u => u.id === id);
    const lv = getUpgradeLevel(id);
    if (!def || lv >= def.max) return null;
    return def.costs[lv];
}

// Mengembalikan { ok, reason }.
export function buyUpgrade(id) {
    const cost = getUpgradeCost(id);
    if (cost === null) return { ok: false, reason: 'max' };
    const wallet = getWallet();
    if (wallet < cost) return { ok: false, reason: 'poor' };
    const saved = readJSON(UPGRADE_KEY, {});
    saved[id] = getUpgradeLevel(id) + 1;
    localStorage.setItem(UPGRADE_KEY, JSON.stringify(saved));
    localStorage.setItem(WALLET_KEY, String(wallet - cost));
    return { ok: true };
}

// Efek yang dipakai gameplay (dibaca setiap kali dibutuhkan, jadi langsung berlaku).
export const effects = {
    zoneScale: () => 1 + getUpgradeLevel('knife') * 0.15,
    cookScale: () => 1 - getUpgradeLevel('stove') * 0.12,
    patienceScale: () => 1 + getUpgradeLevel('patience') * 0.1,
    timeBonusExtra: () => getUpgradeLevel('timer') * 3
};
