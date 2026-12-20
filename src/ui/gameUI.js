import { GAME_TITLE } from '../game/config.js';
import { COOK_GAME_INFO } from '../game/cookGames.js';
import { describeMods } from '../game/orderMods.js';


export function updateGameHUD(gameState, $fd) {
    const order = gameState.currentOrder;

    $fd('fd-score').textContent = gameState.score.toLocaleString('id-ID');
    $fd('fd-coins').textContent = gameState.coins.toLocaleString('id-ID');
    $fd('fd-orders').textContent = gameState.ordersCompleted;

    $fd('fd-ingredients').textContent =
        `BAHAN: ${gameState.ingredients}/${gameState.ingredientTarget}`;

    const seconds = Math.max(0, Math.ceil(gameState.timeLeft));

    $fd('fd-time').textContent =
        `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

    if (!order) return;

    $fd('fd-order-title').textContent = order.name;

    const cookInfo = COOK_GAME_INFO[order.cookGame] || COOK_GAME_INFO.stir;
    const stages = [
        'Langkah 1/3 · Ambil bahan & potong',
        `Langkah 2/3 · ${cookInfo.verb}${order.drink ? ' & tuang minuman' : ''} di kompor`,
        'Langkah 3/3 · Antar ke pelanggan'
    ];

    // Hanya kombo & permintaan khusus yang ditulis; petunjuk tahap cukup satu baris.
    $fd('fd-order-desc').innerHTML = describeMods(order).join('<br>');

    $fd('fd-stage').textContent =
        stages[gameState.stage] || stages[0];

    $fd('fd-progress-fill').style.width =
        `${(gameState.stage / 3) * 100}%`;
}


export function showGameMessage(message, good, gameState, $fd) {
    const toast = $fd('fd-toast');
    toast.textContent = message;
    toast.style.background = good ? '#58734f' : '#a85f4d';
    toast.classList.add('show');

    clearTimeout(gameState.messageTimeout);

    gameState.messageTimeout = setTimeout(
        () => toast.classList.remove('show'),
        1700
    );
}

export function celebrateOrder(playGameTone) {
    const old = document.getElementById('fd-celebration');
    if (old) old.remove();

    const layer = document.createElement('div');
    layer.id = 'fd-celebration';

    const message = document.createElement('div');
    message.id = 'fd-celebration-text';
    message.innerHTML = '🎉 PESANAN SELESAI! 🍽️<br><span style="font-size:16px">KERJA BAGUS, CHEF!</span>';
    layer.appendChild(message);

    const colors = [
        '#f4c95d',
        '#e88b75',
        '#91a783',
        '#a9dce5',
        '#d9a7c7',
        '#fff0cf'
    ];

    for (let i = 0; i < 65; i++) {
        const piece = document.createElement('span');
        piece.className = 'fd-confetti';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[i % colors.length];
        piece.style.animationDelay = `${Math.random() * 0.7}s`;
        piece.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
        piece.style.transform = `rotate(${Math.random() * 180}deg)`;
        layer.appendChild(piece);
    }

    document.body.appendChild(layer);
    playGameTone(1040, 0.12);

    setTimeout(() => layer.remove(), 3300);
}

export function renderGameScreen(title, copy, buttons) {
    const screen = document.getElementById('fd-screen');
    const card = document.getElementById('fd-screen-card');

    card.innerHTML = `
      <div id="fd-screen-kicker">${GAME_TITLE.toUpperCase()} · CAFÉ CHEF CHALLENGE</div>
      <div id="fd-screen-title">${title}</div>
      <div id="fd-screen-copy">${copy}</div>
      <div id="fd-screen-buttons"></div>
    `;

    const holder = card.querySelector('#fd-screen-buttons');

    for (const item of buttons) {
        const button = document.createElement('button');
        button.className = `fd-btn ${item.secondary ? 'secondary' : ''} ${item.ghost ? 'ghost' : ''}`;
        button.textContent = item.label;
        button.addEventListener('click', item.onClick);
        holder.appendChild(button);
    }

    screen.style.display = 'flex';
}