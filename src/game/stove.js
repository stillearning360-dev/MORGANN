// ============================================
// KOMPOR PASIF
// Satu pesanan bisa dimasak di kompor sementara chef menyiapkan pesanan lain.
//   idle → cooking → ready → (diangkat) idle
//                      └─ lewat batas → burned → idle
// Menyimpan "snapshot" pesanan (objek bebas) milik pelanggan yang menunggu.
// ============================================
export function createStove() {
    let phase = 'idle';
    let snap = null;
    let elapsed = 0;
    let duration = 1;
    let graceLeft = 0;
    let graceMax = 1;
    let warned = false;

    function start(snapshot, cookSeconds, graceSeconds) {
        phase = 'cooking';
        snap = snapshot;
        elapsed = 0;
        duration = Math.max(1, cookSeconds);
        graceMax = Math.max(2, graceSeconds);
        graceLeft = graceMax;
        warned = false;
    }

    // Mengembalikan 'ready' | 'warn' | 'burned' | null pada frame terjadinya.
    function update(delta) {
        if (phase === 'cooking') {
            elapsed += delta;
            if (elapsed >= duration) {
                elapsed = duration;
                phase = 'ready';
                return 'ready';
            }
        } else if (phase === 'ready') {
            graceLeft -= delta;
            if (graceLeft <= 0) {
                graceLeft = 0;
                phase = 'burned';
                return 'burned';
            }
            if (!warned && graceLeft <= 3) {
                warned = true;
                return 'warn';
            }
        }
        return null;
    }

    // Mengangkat masakan yang sudah matang; mengembalikan snapshot atau null.
    function collect() {
        if (phase !== 'ready') return null;
        const out = snap;
        clear();
        return out;
    }

    // Mengosongkan kompor; mengembalikan snapshot yang tadinya ada.
    function clear() {
        const out = snap;
        phase = 'idle';
        snap = null;
        elapsed = 0;
        return out;
    }

    return {
        start, update, collect, clear,
        get phase() { return phase; },
        get snapshot() { return snap; },
        get busy() { return phase !== 'idle'; },
        get progress() { return phase === 'cooking' ? elapsed / duration : phase === 'idle' ? 0 : 1; },
        get graceRatio() { return phase === 'ready' ? graceLeft / graceMax : 1; },
        get graceLeft() { return graceLeft; },
        // Detik sejak masakan matang (dipakai permintaan "angkat cepat").
        get graceUsed() { return phase === 'ready' ? graceMax - graceLeft : 0; }
    };
}
