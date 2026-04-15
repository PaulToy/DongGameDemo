// ========== 游戏配置 ==========
const SIZE = 10;
const FOOD_COUNT = 5;
const MAX_PATH_LENGTH = 5;

let playerX = 9;
let playerY = 9;
let cells = [];
let pathHistory = [];
let foodPositions = [];
let gameWon = false;

const gameContainer = document.getElementById('game');
const controlButtons = document.querySelectorAll('.control-btn');
const restartBtn = document.getElementById('restartBtn');
const statusText = document.getElementById('status');

// ========== 生成 10x10 格子 ==========
function initGrid() {
    gameContainer.innerHTML = '';
    cells = [];

    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.x = x;
            cell.dataset.y = y;
            gameContainer.appendChild(cell);
            cells.push(cell);
        }
    }
}

// ========== 坐标转索引 ==========
function getCellIndex(x, y) {
    return y * SIZE + x;
}

// ========== 随机生成食物 ==========
function generateFoods() {
    foodPositions = [];

    while (foodPositions.length < FOOD_COUNT) {
        const x = Math.floor(Math.random() * SIZE);
        const y = Math.floor(Math.random() * SIZE);

        const isPlayerCell = x === playerX && y === playerY;
        const exists = foodPositions.some((pos) => pos.x === x && pos.y === y);

        if (!isPlayerCell && !exists) {
            foodPositions.push({ x, y });
        }
    }
}

// ========== 更新状态文本 ==========
function updateStatus() {
    if (gameWon) {
        statusText.textContent = '你赢了！5 个蓝色格子已经全部吃掉，点击“重新开始”再来一局。';
        return;
    }

    statusText.textContent = `还剩 ${foodPositions.length} 个蓝色格子，全部吃掉即可获胜`;
}

// ========== 检查是否吃到食物 ==========
function eatFoodIfNeeded() {
    foodPositions = foodPositions.filter(
        (pos) => !(pos.x === playerX && pos.y === playerY)
    );

    if (foodPositions.length === 0) {
        gameWon = true;
    }
}

// ========== 更新玩家位置 ==========
function updateBoard() {
    cells.forEach((cell) => {
        cell.classList.remove('player');
        cell.classList.remove('path');
        cell.classList.remove('food');
    });

    pathHistory.forEach((pos) => {
        const index = getCellIndex(pos.x, pos.y);
        cells[index].classList.add('path');
    });

    foodPositions.forEach((pos) => {
        const index = getCellIndex(pos.x, pos.y);
        cells[index].classList.add('food');
    });

    const playerIndex = getCellIndex(playerX, playerY);
    cells[playerIndex].classList.add('player');

    updateStatus();
}

// ========== 通用移动逻辑 ==========
function movePlayer(direction) {
    if (gameWon) {
        return;
    }

    const prevX = playerX;
    const prevY = playerY;

    switch (direction) {
        case 'up':
            if (playerY > 0) playerY--;
            break;
        case 'down':
            if (playerY < SIZE - 1) playerY++;
            break;
        case 'left':
            if (playerX > 0) playerX--;
            break;
        case 'right':
            if (playerX < SIZE - 1) playerX++;
            break;
        default:
            return;
    }

    if (prevX === playerX && prevY === playerY) {
        return;
    }

    pathHistory.push({ x: prevX, y: prevY });
    if (pathHistory.length > MAX_PATH_LENGTH) {
        pathHistory.shift();
    }

    eatFoodIfNeeded();
    updateBoard();
}

// ========== 开始新游戏 ==========
function resetGame() {
    playerX = 9;
    playerY = 9;
    pathHistory = [];
    gameWon = false;
    generateFoods();
    eatFoodIfNeeded();
    updateBoard();
}

// ========== 键盘控制 ==========
document.addEventListener('keydown', (e) => {
    switch (e.key.toLowerCase()) {
        case 'w':
            movePlayer('up');
            break;
        case 's':
            movePlayer('down');
            break;
        case 'a':
            movePlayer('left');
            break;
        case 'd':
            movePlayer('right');
            break;
        default:
            break;
    }
});

// ========== 按钮/触屏控制 ==========
controlButtons.forEach((button) => {
    const direction = button.dataset.direction;

    button.addEventListener('click', () => {
        movePlayer(direction);
    });

    button.addEventListener('touchstart', (e) => {
        e.preventDefault();
        movePlayer(direction);
    }, { passive: false });
});

restartBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    resetGame();
}, { passive: false });

// 启动游戏
initGrid();
resetGame();
