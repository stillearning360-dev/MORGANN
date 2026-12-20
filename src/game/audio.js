// =====================================================
// SUARA: semua dibuat langsung dengan Web Audio (tanpa file).
// Musik latar, bunyi potong, desis masakan, bel pesanan, tombol bisu.
// =====================================================

let ctx = null;
let master, musicBus, sizzleGain, noiseBuffer;
let muted = false;
let musicTimer = 0;
let step = 0;
let crackle = 0;

try { muted = localStorage.getItem('foodieDashMuted') === '1'; } catch { /* opsional */ }

function ensure() {
    if (ctx) {
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.7;
    musicBus.connect(master);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Desis wajan: noise berulang yang volumenya diatur saat memasak.
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3200;
    sizzleGain = ctx.createGain();
    sizzleGain.gain.value = 0;
    source.connect(filter).connect(sizzleGain).connect(master);
    source.start();
    return ctx;
}

function note(frequency, duration, volume, type = 'sine', delay = 0, bus = master) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + duration + 0.03);
}

function burst(frequency, duration, volume) {
    const t = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter).connect(gain).connect(master);
    source.start(t, Math.random());
    source.stop(t + duration);
}

export function playTone(frequency = 520, duration = 0.09, type = 'sine') {
    if (ensure()) note(frequency, duration, 0.055, type);
}

export function playChop() {
    if (!ctx) return;
    burst(1400, 0.07, 0.35);
    note(150, 0.08, 0.09, 'triangle');
}

export function playOrderBell() {
    if (!ctx) return;
    for (const delay of [0, 0.22]) {
        note(1568, 0.7, 0.07, 'sine', delay);
        note(3136, 0.35, 0.025, 'sine', delay);
    }
}

// Melodi santai 16 ketuk (nada pentatonik) dengan bas lembut.
const MELODY = [523, 0, 659, 784, 880, 0, 784, 659, 587, 0, 659, 523, 440, 0, 523, 0];
const BASS = [131, 110, 147, 98];

export function updateAudio(delta, { sizzling = false, quiet = false } = {}) {
    if (!ctx || ctx.state !== 'running') return;

    sizzleGain.gain.setTargetAtTime(sizzling ? 0.06 : 0, ctx.currentTime, 0.08);
    if (sizzling) {
        crackle -= delta;
        if (crackle <= 0) {
            burst(4000 + Math.random() * 3000, 0.03, 0.12);
            crackle = 0.04 + Math.random() * 0.14;
        }
    }

    musicBus.gain.setTargetAtTime(quiet ? 0.25 : 0.7, ctx.currentTime, 0.2);
    musicTimer -= delta;
    if (musicTimer <= 0) {
        musicTimer += 0.34;
        if (musicTimer < 0) musicTimer = 0.34;
        const i = step++ % MELODY.length;
        if (MELODY[i]) note(MELODY[i], 0.5, 0.022, 'triangle', 0, musicBus);
        if (i % 4 === 0) note(BASS[i / 4], 1.1, 0.04, 'sine', 0, musicBus);
    }
}

export function setupSoundControls() {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'fd-sound';
    const render = () => { button.textContent = muted ? 'Suara mati · M' : 'Suara nyala · M'; };
    const toggle = () => {
        muted = !muted;
        try { localStorage.setItem('foodieDashMuted', muted ? '1' : '0'); } catch { /* opsional */ }
        if (ensure()) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.03);
        render();
    };
    button.addEventListener('click', () => { toggle(); button.blur(); });
    window.addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat) toggle(); });
    // Browser baru mengizinkan suara setelah ada interaksi pemain.
    for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, ensure);
    render();
    document.body.appendChild(button);
}
