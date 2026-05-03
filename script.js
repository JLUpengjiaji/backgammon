document.addEventListener('DOMContentLoaded', function() {
    // 游戏常量
    const BOARD_SIZE = 15;
    const CELL_SIZE = 30;
    const HALF_CELL = CELL_SIZE / 2;

    // 游戏状态
    let board = [];
    let currentPlayer = 'black';
    let gameOver = false;
    let moveHistory = [];

    // DOM元素
    const startScreen = document.getElementById('startScreen');
    const gameContainer = document.getElementById('gameContainer');
    const boardElement = document.getElementById('board');
    const currentPlayerElement = document.getElementById('currentPlayer');
    const gameOverElement = document.getElementById('gameOver');
    const winnerTextElement = document.getElementById('winnerText');
    const winnerIconElement = document.getElementById('winnerIcon');
    const winnerDescriptionElement = document.getElementById('winnerDescription');

    // 按钮元素
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');
    const undoBtn = document.getElementById('undoBtn');
    const clearBtn = document.getElementById('clearBtn');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const backToStartBtn = document.getElementById('backToStartBtn');

    // 初始化游戏
    function initGame() {
        board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
        currentPlayer = 'black';
        gameOver = false;
        moveHistory = [];
        updateCurrentPlayerDisplay();
        drawBoard();
        gameOverElement.style.display = 'none';
    }

    // 绘制棋盘
    function drawBoard() {
        boardElement.innerHTML = '';
        
        for (let i = 0; i < BOARD_SIZE; i++) {
            const horizontalLine = document.createElement('div');
            horizontalLine.className = 'grid-line horizontal';
            horizontalLine.style.top = `${i * CELL_SIZE + HALF_CELL}px`;
            boardElement.appendChild(horizontalLine);
            
            const verticalLine = document.createElement('div');
            verticalLine.className = 'grid-line vertical';
            verticalLine.style.left = `${i * CELL_SIZE + HALF_CELL}px`;
            boardElement.appendChild(verticalLine);
        }
        
        drawStarPoints();
    }
    
    // 绘制星位
    function drawStarPoints() {
        const starPositions = [
            [3, 3], [3, 7], [3, 11],
            [7, 3], [7, 7], [7, 11],
            [11, 3], [11, 7], [11, 11]
        ];
        
        for (const [row, col] of starPositions) {
            const starPoint = document.createElement('div');
            starPoint.className = 'star-point';
            starPoint.style.left = `${col * CELL_SIZE + HALF_CELL}px`;
            starPoint.style.top = `${row * CELL_SIZE + HALF_CELL}px`;
            boardElement.appendChild(starPoint);
        }
    }

    // 开始游戏
    function startGame() {
        startScreen.style.display = 'none';
        gameContainer.style.display = 'flex';
        initGame();
    }

    // 更新当前玩家显示
    function updateCurrentPlayerDisplay() {
        currentPlayerElement.textContent = `当前回合：${currentPlayer === 'black' ? '黑棋' : '白棋'}`;
    }

    // 切换玩家
    function switchPlayer() {
        currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
        updateCurrentPlayerDisplay();
    }

    // 落子
    function placeStone(row, col) {
        if (gameOver || board[row][col] !== 0) {
            return false;
        }

        const stone = document.createElement('div');
        stone.className = `stone ${currentPlayer}`;
        stone.style.left = `${col * CELL_SIZE + HALF_CELL}px`;
        stone.style.top = `${row * CELL_SIZE + HALF_CELL}px`;
        boardElement.appendChild(stone);

        board[row][col] = currentPlayer === 'black' ? 1 : 2;
        moveHistory.push({ row, col, player: currentPlayer, element: stone });

        if (checkWin(row, col)) {
            gameOver = true;
            showGameOver();
        } else {
            switchPlayer();
        }

        return true;
    }

    // 检查胜利
    function checkWin(row, col) {
        const directions = [
            [0, 1],   // 水平方向
            [1, 0],   // 垂直方向
            [1, 1],   // 对角线（右下）
            [1, -1]   // 对角线（左下）
        ];

        const player = board[row][col];

        for (const [dx, dy] of directions) {
            let count = 1;
            
            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                
                if (newRow >= 0 && newRow < BOARD_SIZE && 
                    newCol >= 0 && newCol < BOARD_SIZE && 
                    board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                
                if (newRow >= 0 && newRow < BOARD_SIZE && 
                    newCol >= 0 && newCol < BOARD_SIZE && 
                    board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            if (count >= 5) {
                return true;
            }
        }

        return false;
    }

    // 显示游戏结束
    function showGameOver() {
        const isBlackWin = currentPlayer === 'black';
        winnerIconElement.textContent = isBlackWin ? '⚫' : '⚪';
        winnerTextElement.textContent = '恭喜获胜！';
        winnerDescriptionElement.textContent = `${isBlackWin ? '黑棋' : '白棋'}获得了胜利`;
        gameOverElement.style.display = 'flex';
    }
    
    // 返回开始界面
    function backToStart() {
        gameOverElement.style.display = 'none';
        gameContainer.style.display = 'none';
        startScreen.style.display = 'flex';
    }

    // 悔棋
    function undoMove() {
        if (moveHistory.length === 0 || gameOver) {
            return;
        }

        const lastMove = moveHistory.pop();
        board[lastMove.row][lastMove.col] = 0;
        lastMove.element.remove();
        
        currentPlayer = lastMove.player;
        updateCurrentPlayerDisplay();
    }

    // 清空棋盘
    function clearBoard() {
        while (moveHistory.length > 0) {
            const move = moveHistory.pop();
            move.element.remove();
        }
        
        board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
        currentPlayer = 'black';
        gameOver = false;
        updateCurrentPlayerDisplay();
        gameOverElement.style.display = 'none';
    }

    // 处理棋盘点击
    function handleBoardClick(event) {
        if (gameOver) {
            return;
        }

        const rect = boardElement.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const col = Math.round(x / CELL_SIZE - 0.5);
        const row = Math.round(y / CELL_SIZE - 0.5);

        if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
            placeStone(row, col);
        }
    }

    // 事件监听
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', initGame);
    undoBtn.addEventListener('click', undoMove);
    clearBtn.addEventListener('click', clearBoard);
    playAgainBtn.addEventListener('click', function() {
        gameOverElement.style.display = 'none';
        initGame();
    });
    backToStartBtn.addEventListener('click', backToStart);
    boardElement.addEventListener('click', handleBoardClick);
});
