// ============================================
// LEVEL & TANTANGAN
// Ubah angka di sini untuk menyetel tingkat kesulitan.
//  orders    : jumlah pesanan yang harus diselesaikan (maks. 5 = jumlah pelanggan)
//  time      : waktu awal level (detik); juga batas atas waktu
//  timeBonus : tambahan waktu tiap pesanan diantar
//  patience  : kesabaran pelanggan per pesanan (detik)
//  fastTime  : pesanan dihitung "cepat" jika diantar sebelum detik ini
//  cookTime  : lama masakan di kompor sampai matang (detik)
//  burnGrace : sisa waktu setelah matang sebelum masakan gosong (detik)
//  pool      : daftar hidangan yang bisa dipesan di level ini
// Statistik untuk tantangan (s): fast, angry, perfect (potongan sempurna), burned
// ============================================
const BASIC = ['Nasi Goreng', 'Mie Goreng', 'Sup Sayur', 'Sate Ayam', 'Salad Buah'];
const MID = [...BASIC, 'Soto Ayam', 'Gado-Gado', 'Pisang Epe'];
const ALL = [...MID, 'Coto Makassar', 'Rendang'];

const fastChallenge = (count, seconds, reward) => ({
    text: `Antar ${count} pesanan dalam ${seconds} detik`,
    reward,
    check: (s) => s.fast >= count,
    progress: (s) => (count === 1
        ? (s.fast >= 1 ? '✅ Tercapai!' : `Belum (${s.fast}/1)`)
        : `${Math.min(s.fast, count)}/${count}${s.fast >= count ? ' ✅' : ''}`)
});

export const LEVELS = [
    {
        name: 'Warung Pemula',
        orders: 3, time: 150, timeBonus: 25, patience: 80, fastTime: 75,
        cookTime: 9, burnGrace: 14, pool: BASIC,
        challenge: fastChallenge(1, 75, 300)
    },
    {
        name: 'Kafe Ramai',
        orders: 4, time: 160, timeBonus: 25, patience: 65, fastTime: 65,
        cookTime: 10, burnGrace: 11, pool: MID,
        challenge: {
            text: 'Jangan buat pelanggan marah',
            reward: 500,
            check: (s) => s.angry === 0,
            progress: (s) => (s.angry === 0 ? '✅ Aman sejauh ini' : '❌ Gagal')
        }
    },
    {
        name: 'Jam Makan Siang',
        orders: 5, time: 170, timeBonus: 20, patience: 55, fastTime: 60,
        cookTime: 10, burnGrace: 9, pool: ALL,
        challenge: fastChallenge(2, 60, 800)
    },
    {
        name: 'Pasar Malam',
        orders: 5, time: 170, timeBonus: 20, patience: 50, fastTime: 55,
        cookTime: 11, burnGrace: 8, pool: ALL,
        challenge: {
            text: 'Tidak ada masakan yang gosong',
            reward: 900,
            check: (s) => s.burned === 0,
            progress: (s) => (s.burned === 0 ? '✅ Aman sejauh ini' : `❌ Gosong ${s.burned}×`)
        }
    },
    {
        name: 'Festival Kuliner',
        orders: 5, time: 175, timeBonus: 18, patience: 45, fastTime: 50,
        cookTime: 11, burnGrace: 7, pool: ALL,
        challenge: {
            text: 'Raih 6 potongan sempurna',
            reward: 1000,
            check: (s) => s.perfect >= 6,
            progress: (s) => `${Math.min(s.perfect, 6)}/6${s.perfect >= 6 ? ' ✅' : ''}`
        }
    },
    {
        name: 'Chef Nusantara',
        orders: 5, time: 180, timeBonus: 15, patience: 40, fastTime: 48,
        cookTime: 12, burnGrace: 6, pool: ALL,
        challenge: fastChallenge(3, 48, 1500)
    }
];

// Level di atas daftar LEVELS dibuat otomatis (Mode Tanpa Batas): makin lama makin sulit.
export function getLevel(n) {
    const level = Math.max(1, n);
    if (level <= LEVELS.length) return LEVELS[level - 1];
    const k = level - LEVELS.length;
    return {
        name: `Tanpa Batas ${level}`,
        orders: 5,
        time: 180,
        timeBonus: 15,
        patience: Math.max(26, 40 - k * 2),
        fastTime: Math.max(36, 48 - k),
        cookTime: 12,
        burnGrace: Math.max(4, 6 - Math.floor(k / 2)),
        pool: ALL,
        challenge: {
            text: 'Jangan buat pelanggan marah',
            reward: 1000 + k * 200,
            check: (s) => s.angry === 0,
            progress: (s) => (s.angry === 0 ? '✅ Aman sejauh ini' : '❌ Gagal')
        }
    };
}

// Setel true agar level harus dibuka berurutan (level berikutnya terbuka
// setelah level sebelumnya selesai). false = semua level langsung terbuka.
export const LOCK_LEVELS = true;
const UNLOCK_KEY = 'foodieDashUnlockedLevel';
const STARS_KEY = 'foodieDashStars';

export function getUnlockedLevel() {
    if (!LOCK_LEVELS) return LEVELS.length;
    const n = Number(localStorage.getItem(UNLOCK_KEY) || 1);
    return Math.max(1, Math.min(LEVELS.length, n));
}

export function unlockLevel(n) {
    if (n > getUnlockedLevel()) localStorage.setItem(UNLOCK_KEY, String(Math.min(n, LEVELS.length)));
}

// Mode Tanpa Batas terbuka setelah level terakhir terbuka.
export function isEndlessUnlocked() {
    return getUnlockedLevel() >= LEVELS.length;
}

function readStars() {
    try {
        return JSON.parse(localStorage.getItem(STARS_KEY) || '{}') || {};
    } catch {
        return {};
    }
}

export function getStars(n) {
    return Math.max(0, Math.min(3, Number(readStars()[n]) || 0));
}

// Menyimpan bintang terbaik (1–3) untuk sebuah level.
export function saveStars(n, stars) {
    const all = readStars();
    all[n] = Math.max(Number(all[n]) || 0, Math.min(3, stars));
    localStorage.setItem(STARS_KEY, JSON.stringify(all));
}
