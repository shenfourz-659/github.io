// ==================== GAME DATA ====================
const games = [
    { id: 'tetris', name: 'Tetris', icon: '🧱', description: 'Classic block stacking game', category: 'arcade', isNew: true },
    { id: 'mahjong', name: 'Mahjong', icon: '🀄', description: 'Match tiles to clear the board', category: 'puzzle', isNew: true },
    { id: 'flappy', name: 'Flappy Bird', icon: '🐦', description: 'Fly through the pipes', category: 'arcade', isNew: true },
    { id: 'breakout', name: 'Breakout', icon: '🧱', description: 'Break all the bricks', category: 'arcade', isNew: true },
    { id: 'pacman', name: 'Pac-Man', icon: '👻', description: 'Eat dots, avoid ghosts', category: 'arcade', isNew: true },
    { id: 'sudoku', name: 'Sudoku', icon: '🔢', description: 'Classic number puzzle', category: 'puzzle' },
    { id: 'snake', name: 'Snake', icon: '🐍', description: 'Eat and grow longer', category: 'arcade' },
    { id: 'tictactoe', name: 'Tic Tac Toe', icon: '⭕', description: 'Classic X and O game', category: 'strategy' },
    { id: 'memory', name: 'Memory Match', icon: '🎴', description: 'Find matching pairs', category: 'puzzle' },
    { id: 'game2048', name: '2048', icon: '🎯', description: 'Merge tiles to reach 2048', category: 'puzzle' },
    { id: 'minesweeper', name: 'Minesweeper', icon: '💣', description: 'Avoid the mines', category: 'strategy' },
    { id: 'whackamole', name: 'Whack a Mole', icon: '🐹', description: 'Hit moles for points', category: 'arcade' },
    { id: 'typing', name: 'Typing Speed', icon: '⌨️', description: 'Test your typing speed', category: 'action' },
    { id: 'puzzle', name: 'Slide Puzzle', icon: '🧩', description: 'Arrange numbers in order', category: 'puzzle' },
    { id: 'wordguess', name: 'Word Guess', icon: '📝', description: 'Guess the hidden word', category: 'puzzle' },
    { id: 'quiz', name: 'Trivia Quiz', icon: '🧠', description: 'Test your knowledge', category: 'strategy' },
    { id: 'colormatch', name: 'Color Match', icon: '🎨', description: 'Match colors quickly', category: 'action' }
];

// ==================== SOUND SYSTEM ====================
const SoundManager = {
    enabled: true,
    audioContext: null,
    
    init() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    },
    
    play(type) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        const sounds = {
            click: { freq: 600, duration: 0.1, type: 'sine' },
            success: { freq: 800, duration: 0.2, type: 'sine' },
            error: { freq: 200, duration: 0.3, type: 'sawtooth' },
            move: { freq: 400, duration: 0.05, type: 'square' },
            win: { freq: 1000, duration: 0.5, type: 'sine' },
            lose: { freq: 150, duration: 0.5, type: 'sawtooth' },
            pop: { freq: 500, duration: 0.08, type: 'sine' },
            jump: { freq: 300, duration: 0.15, type: 'triangle' }
        };
        
        const sound = sounds[type] || sounds.click;
        oscillator.type = sound.type;
        oscillator.frequency.setValueAtTime(sound.freq, this.audioContext.currentTime);
        
        if (type === 'win') {
            oscillator.frequency.exponentialRampToValueAtTime(1500, this.audioContext.currentTime + 0.2);
        }
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + sound.duration);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + sound.duration);
    }
};

// ==================== HIGH SCORE SYSTEM ====================
const HighScores = {
    get(gameId) {
        const scores = JSON.parse(localStorage.getItem('gameHighScores') || '{}');
        return scores[gameId] || { score: 0, date: null };
    },
    
    set(gameId, score) {
        const scores = JSON.parse(localStorage.getItem('gameHighScores') || '{}');
        const current = scores[gameId] || { score: 0 };
        
        if (score > current.score) {
            scores[gameId] = { score, date: new Date().toLocaleDateString() };
            localStorage.setItem('gameHighScores', JSON.stringify(scores));
            SoundManager.play('win');
            return true;
        }
        return false;
    },
    
    getAll() {
        return JSON.parse(localStorage.getItem('gameHighScores') || '{}');
    }
};

// ==================== THEME SYSTEM ====================
function changeTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('gameTheme', theme);
    
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
    
    SoundManager.play('click');
}

function toggleSound() {
    SoundManager.enabled = !SoundManager.enabled;
    const btn = document.getElementById('soundToggle');
    btn.textContent = SoundManager.enabled ? '🔊' : '🔇';
    btn.classList.toggle('muted', !SoundManager.enabled);
    localStorage.setItem('gameSoundEnabled', SoundManager.enabled);
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    // Initialize sound
    SoundManager.init();
    const soundEnabled = localStorage.getItem('gameSoundEnabled');
    if (soundEnabled === 'false') {
        SoundManager.enabled = false;
        document.getElementById('soundToggle').textContent = '🔇';
        document.getElementById('soundToggle').classList.add('muted');
    }
    
    // Initialize theme
    const savedTheme = localStorage.getItem('gameTheme') || 'dark';
    changeTheme(savedTheme);
    
    // Render games
    renderGames('popularGames', games.slice(0, 6));
    renderGames('newGames', games.filter(g => g.isNew));
    renderGames('allGames', games);
    
    // Resume audio context on first interaction
    document.addEventListener('click', () => {
        if (SoundManager.audioContext && SoundManager.audioContext.state === 'suspended') {
            SoundManager.audioContext.resume();
        }
    }, { once: true });
});

// ==================== NAVIGATION ====================
function showSection(sectionId) {
    clearAllIntervals();
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');
    window.scrollTo(0, 0);
    
    if (sectionId === 'highscores') {
        renderHighScores();
    }
    
    SoundManager.play('click');
}

function clearAllIntervals() {
    ['gameInterval', 'gameTimer', 'tetrisInterval', 'flappyInterval'].forEach(interval => {
        if (window[interval]) {
            clearInterval(window[interval]);
            window[interval] = null;
        }
    });
}

// ==================== RENDER FUNCTIONS ====================
function renderGames(containerId, gamesList) {
    const container = document.getElementById(containerId);
    const allScores = HighScores.getAll();
    
    container.innerHTML = gamesList.map(game => {
        const highScore = allScores[game.id];
        return `
            <div class="game-card" onclick="loadGame('${game.id}')">
                ${game.isNew ? '<span class="category-tag">NEW</span>' : ''}
                ${highScore ? `<span class="highscore-badge">🏆 ${highScore.score}</span>` : ''}
                <span class="game-icon">${game.icon}</span>
                <h3>${game.name}</h3>
                <p>${game.description}</p>
            </div>
        `;
    }).join('');
}

function filterGames(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase().includes(category) || (category === 'all' && btn.textContent === 'All'));
    });
    
    const filtered = category === 'all' ? games : games.filter(g => g.category === category);
    renderGames('allGames', filtered);
    SoundManager.play('click');
}

function renderHighScores() {
    const scores = HighScores.getAll();
    const container = document.getElementById('highscoresContainer');
    
    const scoreCards = games.map(game => {
        const score = scores[game.id];
        return `
            <div class="highscore-card">
                <h3>${game.icon} ${game.name}</h3>
                <div class="score">${score ? score.score : '-'}</div>
                ${score ? `<div class="date">Set on: ${score.date}</div>` : '<div class="date">No score yet</div>'}
            </div>
        `;
    }).join('');
    
    container.innerHTML = scoreCards;
}

// ==================== LOAD GAME ====================
function loadGame(gameId) {
    clearAllIntervals();
    showSection('gameContainer');
    const gameArea = document.getElementById('gameArea');
    
    const gameLoader = {
        'tetris': initTetris,
        'mahjong': initMahjong,
        'flappy': initFlappy,
        'breakout': initBreakout,
        'pacman': initPacman,
        'sudoku': initSudoku,
        'snake': initSnake,
        'tictactoe': initTicTacToe,
        'memory': initMemory,
        'game2048': init2048,
        'minesweeper': initMinesweeper,
        'whackamole': initWhackAMole,
        'typing': initTyping,
        'puzzle': initPuzzle,
        'wordguess': initWordGuess,
        'quiz': initQuiz,
        'colormatch': initColorMatch
    };
    
    if (gameLoader[gameId]) {
        gameLoader[gameId](gameArea);
    }
}

// ==================== SUDOKU ====================
function initSudoku(container) {
    const puzzles = [
        {
            puzzle: [
                5,3,0,0,7,0,0,0,0,
                6,0,0,1,9,5,0,0,0,
                0,9,8,0,0,0,0,6,0,
                8,0,0,0,6,0,0,0,3,
                4,0,0,8,0,3,0,0,1,
                7,0,0,0,2,0,0,0,6,
                0,6,0,0,0,0,2,8,0,
                0,0,0,4,1,9,0,0,5,
                0,0,0,0,8,0,0,7,9
            ],
            solution: [
                5,3,4,6,7,8,9,1,2,
                6,7,2,1,9,5,3,4,8,
                1,9,8,3,4,2,5,6,7,
                8,5,9,7,6,1,4,2,3,
                4,2,6,8,5,3,7,9,1,
                7,1,3,9,2,4,8,5,6,
                9,6,1,5,3,7,2,8,4,
                2,8,7,4,1,9,6,3,5,
                3,4,5,2,8,6,1,7,9
            ]
        }
    ];
    
    const puzzleData = puzzles[0];
    window.sudokuData = {
        puzzle: [...puzzleData.puzzle],
        solution: puzzleData.solution,
        userInput: [...puzzleData.puzzle],
        selectedCell: null
    };

    container.innerHTML = `
        <h2>🔢 Sudoku</h2>
        <p>Fill the grid so every row, column, and 3×3 box contains 1-9</p>
        <div class="sudoku-container">
            <div class="sudoku-board" id="sudokuBoard"></div>
            <div class="sudoku-numpad" id="sudokuNumpad"></div>
            <div class="game-controls">
                <button class="game-btn" onclick="checkSudoku()">✓ Check</button>
                <button class="game-btn" onclick="solveSudoku()">💡 Solve</button>
                <button class="game-btn" onclick="initSudoku(document.getElementById('gameArea'))">🔄 New</button>
            </div>
            <p id="sudokuMsg" class="game-info"></p>
        </div>
    `;

    renderSudokuBoard();
    renderSudokuNumpad();
}

function renderSudokuBoard() {
    const board = document.getElementById('sudokuBoard');
    const data = window.sudokuData;
    
    board.innerHTML = '';
    for (let i = 0; i < 81; i++) {
        const cell = document.createElement('input');
        cell.type = 'text';
        cell.maxLength = 1;
        cell.className = 'sudoku-cell';
        cell.dataset.index = i;
        
        if (data.puzzle[i] !== 0) {
            cell.value = data.puzzle[i];
            cell.classList.add('fixed');
            cell.readOnly = true;
        } else {
            cell.value = data.userInput[i] !== 0 ? data.userInput[i] : '';
        }
        
        cell.addEventListener('focus', () => {
            data.selectedCell = i;
            document.querySelectorAll('.sudoku-cell').forEach(c => c.classList.remove('selected'));
            cell.classList.add('selected');
        });
        
        cell.addEventListener('input', (e) => {
            const val = e.target.value.replace(/[^1-9]/g, '');
            e.target.value = val;
            data.userInput[i] = val ? parseInt(val) : 0;
            SoundManager.play('click');
        });
        
        cell.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' || e.key === 'Delete') {
                data.userInput[i] = 0;
            }
        });
        
        board.appendChild(cell);
    }
}

function renderSudokuNumpad() {
    const numpad = document.getElementById('sudokuNumpad');
    numpad.innerHTML = '';
    
    for (let i = 1; i <= 9; i++) {
        const btn = document.createElement('button');
        btn.className = 'numpad-btn';
        btn.textContent = i;
        btn.onclick = () => insertSudokuNumber(i);
        numpad.appendChild(btn);
    }
    
    const clearBtn = document.createElement('button');
    clearBtn.className = 'numpad-btn';
    clearBtn.textContent = '✕';
    clearBtn.onclick = () => insertSudokuNumber(0);
    numpad.appendChild(clearBtn);
}

function insertSudokuNumber(num) {
    const data = window.sudokuData;
    if (data.selectedCell === null) return;
    if (data.puzzle[data.selectedCell] !== 0) return;
    
    data.userInput[data.selectedCell] = num;
    const cells = document.querySelectorAll('.sudoku-cell');
    cells[data.selectedCell].value = num || '';
    SoundManager.play('click');
}

function checkSudoku() {
    const data = window.sudokuData;
    const cells = document.querySelectorAll('.sudoku-cell');
    let allCorrect = true;
    let hasEmpty = false;
    
    for (let i = 0; i < 81; i++) {
        if (data.puzzle[i] !== 0) continue;
        
        cells[i].classList.remove('error', 'correct');
        
        if (data.userInput[i] === 0) {
            hasEmpty = true;
        } else if (data.userInput[i] !== data.solution[i]) {
            cells[i].classList.add('error');
            allCorrect = false;
        } else {
            cells[i].classList.add('correct');
        }
    }
    
    const msg = document.getElementById('sudokuMsg');
    if (hasEmpty) {
        msg.textContent = '⚠️ Fill in all cells!';
        msg.style.color = 'var(--warning)';
    } else if (allCorrect) {
        msg.textContent = '🎉 Congratulations! Puzzle solved!';
        msg.style.color = 'var(--success)';
        SoundManager.play('win');
    } else {
        msg.textContent = '❌ Some numbers are wrong';
        msg.style.color = 'var(--danger)';
        SoundManager.play('error');
    }
}

function solveSudoku() {
    const data = window.sudokuData;
    const cells = document.querySelectorAll('.sudoku-cell');
    
    for (let i = 0; i < 81; i++) {
        cells[i].value = data.solution[i];
        cells[i].classList.remove('error');
        if (data.puzzle[i] === 0) {
            cells[i].classList.add('correct');
        }
    }
    
    document.getElementById('sudokuMsg').textContent = '💡 Solution revealed!';
    SoundManager.play('success');
}

// ==================== MAHJONG ====================
function initMahjong(container) {
    const tileTypes = [
        { tiles: ['🀇','🀈','🀉','🀊','🀋','🀌','🀍','🀎','🀏'], type: 'char' },
        { tiles: ['🀐','🀑','🀒','🀓','🀔','🀕','🀖','🀗','🀘'], type: 'bamboo' },
        { tiles: ['🀙','🀚','🀛','🀜','🀝','🀞','🀟','🀠','🀡'], type: 'circle' },
        { tiles: ['🀀','🀁','🀂','🀃'], type: 'wind' },
        { tiles: ['🀄','🀅','🀆'], type: 'dragon' }
    ];
    
    const allTiles = [];
    tileTypes.forEach(group => {
        group.tiles.forEach(tile => {
            allTiles.push({ emoji: tile, type: group.type });
            allTiles.push({ emoji: tile, type: group.type });
        });
    });
    
    // Shuffle
    for (let i = allTiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allTiles[i], allTiles[j]] = [allTiles[j], allTiles[i]];
    }
    
    // Take 48 tiles (24 pairs)
    const gameTiles = allTiles.slice(0, 48);
    
    window.mahjongState = {
        tiles: gameTiles,
        selected: null,
        matched: new Set(),
        moves: 0,
        pairs: 0,
        totalPairs: 24
    };

    container.innerHTML = `
        <h2>🀄 Mahjong</h2>
        <p>Match identical tiles to clear the board</p>
        <p class="game-info">Pairs: <span id="mahjongPairs">0</span>/24 | Moves: <span id="mahjongMoves">0</span></p>
        <div class="mahjong-container">
            <div class="mahjong-board">
                <div class="mahjong-grid" id="mahjongGrid"></div>
            </div>
        </div>
        <div class="game-controls">
            <button class="game-btn" onclick="mahjongHint()">💡 Hint</button>
            <button class="game-btn" onclick="initMahjong(document.getElementById('gameArea'))">🔄 New Game</button>
        </div>
    `;

    renderMahjong();
}

function renderMahjong() {
    const grid = document.getElementById('mahjongGrid');
    const state = window.mahjongState;
    
    grid.innerHTML = state.tiles.map((tile, i) => `
        <button class="mahjong-tile type-${tile.type} ${state.matched.has(i) ? 'matched' : ''} ${state.selected === i ? 'selected' : ''}" 
                onclick="selectMahjongTile(${i})" ${state.matched.has(i) ? 'disabled' : ''}>
            ${tile.emoji}
        </button>
    `).join('');
}

function selectMahjongTile(index) {
    const state = window.mahjongState;
    
    if (state.matched.has(index)) return;
    
    // Remove hint class
    document.querySelectorAll('.mahjong-tile').forEach(t => t.classList.remove('hint'));
    
    if (state.selected === null) {
        state.selected = index;
        SoundManager.play('click');
        renderMahjong();
    } else if (state.selected === index) {
        state.selected = null;
        renderMahjong();
    } else {
        state.moves++;
        document.getElementById('mahjongMoves').textContent = state.moves;
        
        if (state.tiles[state.selected].emoji === state.tiles[index].emoji) {
            state.matched.add(state.selected);
            state.matched.add(index);
            state.pairs++;
            document.getElementById('mahjongPairs').textContent = state.pairs;
            SoundManager.play('success');
            
            if (state.pairs === state.totalPairs) {
                setTimeout(() => {
                    alert('🎉 Congratulations! You won in ' + state.moves + ' moves!');
                    HighScores.set('mahjong', Math.max(1000 - state.moves * 10, 100));
                }, 300);
            }
        } else {
            SoundManager.play('error');
        }
        state.selected = null;
        renderMahjong();
    }
}

function mahjongHint() {
    const state = window.mahjongState;
    const tiles = document.querySelectorAll('.mahjong-tile');
    
    // Find a matching pair
    for (let i = 0; i < state.tiles.length; i++) {
        if (state.matched.has(i)) continue;
        for (let j = i + 1; j < state.tiles.length; j++) {
            if (state.matched.has(j)) continue;
            if (state.tiles[i].emoji === state.tiles[j].emoji) {
                tiles[i].classList.add('hint');
                tiles[j].classList.add('hint');
                SoundManager.play('pop');
                return;
            }
        }
    }
}

// ==================== FLAPPY BIRD ====================
function initFlappy(container) {
    container.innerHTML = `
        <h2>🐦 Flappy Bird</h2>
        <p>Click or press Space to fly!</p>
        <p class="game-info">Score: <span id="flappyScore">0</span> | High Score: <span id="flappyHigh">${HighScores.get('flappy').score}</span></p>
        <canvas id="flappyCanvas" width="320" height="480"></canvas>
        <div class="game-controls">
            <button class="game-btn" onclick="startFlappy()">▶️ Start Game</button>
        </div>
    `;
    
    const canvas = document.getElementById('flappyCanvas');
    const ctx = canvas.getContext('2d');
    
    // Draw initial state
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, 320, 480);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(0, 430, 320, 50);
    
    ctx.fillStyle = '#f1c40f';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Click Start to Play!', 160, 240);
}

function startFlappy() {
    const canvas = document.getElementById('flappyCanvas');
    const ctx = canvas.getContext('2d');
    
    let bird = { x: 60, y: 200, velocity: 0, radius: 15 };
    let pipes = [];
    let score = 0;
    let gameOver = false;
    let frame = 0;
    
    const gravity = 0.4;
    const jump = -7;
    const pipeGap = 140;
    const pipeWidth = 50;
    
    function spawnPipe() {
        const minHeight = 50;
        const maxHeight = 280;
        const height = Math.random() * (maxHeight - minHeight) + minHeight;
        pipes.push({
            x: 320,
            topHeight: height,
            bottomY: height + pipeGap,
            passed: false
        });
    }
    
    function draw() {
        // Sky
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, 320, 480);
        
        // Clouds
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(50 + (frame % 400), 50, 25, 0, Math.PI * 2);
        ctx.arc(80 + (frame % 400), 45, 30, 0, Math.PI * 2);
        ctx.arc(110 + (frame % 400), 50, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Ground
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(0, 430, 320, 50);
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(0, 430, 320, 5);
        
        // Pipes
        pipes.forEach(pipe => {
            // Top pipe
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(pipe.x - 3, pipe.topHeight - 20, pipeWidth + 6, 20);
            
            // Bottom pipe
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, 480 - pipe.bottomY);
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(pipe.x - 3, pipe.bottomY, pipeWidth + 6, 20);
        });
        
        // Bird
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(bird.x + 5, bird.y - 3, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(bird.x + 7, bird.y - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Beak
        ctx.fillStyle = '#e67e22';
        ctx.beginPath();
        ctx.moveTo(bird.x + 12, bird.y);
        ctx.lineTo(bird.x + 25, bird.y + 3);
        ctx.lineTo(bird.x + 12, bird.y + 6);
        ctx.fill();
        
        // Wing
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.ellipse(bird.x - 5, bird.y + 2, 8, 5, bird.velocity * 0.05, 0, Math.PI * 2);
        ctx.fill();
    }
    
    function update() {
        if (gameOver) return;
        
        frame++;
        bird.velocity += gravity;
        bird.y += bird.velocity;
        
        // Spawn pipes
        if (frame % 100 === 0) {
            spawnPipe();
        }
        
        // Move pipes
        pipes.forEach(pipe => {
            pipe.x -= 2;
            
            // Score
            if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
                pipe.passed = true;
                score++;
                document.getElementById('flappyScore').textContent = score;
                SoundManager.play('pop');
            }
        });
        
        // Remove off-screen pipes
        pipes = pipes.filter(p => p.x > -pipeWidth);
        
        // Collision detection
        if (bird.y + bird.radius > 430 || bird.y - bird.radius < 0) {
            endFlappy();
            return;
        }
        
        pipes.forEach(pipe => {
            if (bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + pipeWidth) {
                if (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.bottomY) {
                    endFlappy();
                }
            }
        });
        
        draw();
    }
    
    function endFlappy() {
        gameOver = true;
        clearInterval(window.flappyInterval);
        SoundManager.play('lose');
        
        if (HighScores.set('flappy', score)) {
            document.getElementById('flappyHigh').textContent = score;
        }
        
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, 320, 480);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', 160, 220);
        ctx.font = '20px Arial';
        ctx.fillText('Score: ' + score, 160, 260);
    }
    
    function flap() {
        if (!gameOver) {
            bird.velocity = jump;
            SoundManager.play('jump');
        }
    }
    
    canvas.onclick = flap;
    document.onkeydown = (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            flap();
        }
    };
    
    clearInterval(window.flappyInterval);
    window.flappyInterval = setInterval(update, 20);
}

// ==================== BREAKOUT ====================
function initBreakout(container) {
    container.innerHTML = `
        <h2>🧱 Breakout</h2>
        <p>Use mouse or arrow keys to move paddle</p>
        <p class="game-info">Score: <span id="breakoutScore">0</span> | Lives: <span id="breakoutLives">3</span></p>
        <canvas id="breakoutCanvas" width="400" height="500"></canvas>
        <div class="game-controls">
            <button class="game-btn" onclick="startBreakout()">▶️ Start Game</button>
        </div>
    `;
}

function startBreakout() {
    const canvas = document.getElementById('breakoutCanvas');
    const ctx = canvas.getContext('2d');
    
    const paddleWidth = 80;
    const paddleHeight = 12;
    let paddleX = (canvas.width - paddleWidth) / 2;
    
    const ballRadius = 8;
    let ballX = canvas.width / 2;
    let ballY = canvas.height - 40;
    let ballDX = 3;
    let ballDY = -3;
    
    const brickRows = 5;
    const brickCols = 8;
    const brickWidth = 45;
    const brickHeight = 18;
    const brickPadding = 4;
    const brickOffsetTop = 50;
    const brickOffsetLeft = 8;
    
    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db'];
    
    let bricks = [];
    for (let r = 0; r < brickRows; r++) {
        bricks[r] = [];
        for (let c = 0; c < brickCols; c++) {
            bricks[r][c] = { x: 0, y: 0, status: 1 };
        }
    }
    
    let score = 0;
    let lives = 3;
    let gameRunning = true;
    
    function drawBricks() {
        for (let r = 0; r < brickRows; r++) {
            for (let c = 0; c < brickCols; c++) {
                if (bricks[r][c].status === 1) {
                    const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
                    const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
                    bricks[r][c].x = brickX;
                    bricks[r][c].y = brickY;
                    
                    ctx.fillStyle = colors[r];
                    ctx.fillRect(brickX, brickY, brickWidth, brickHeight);
                    ctx.fillStyle = 'rgba(255,255,255,0.3)';
                    ctx.fillRect(brickX, brickY, brickWidth, 4);
                }
            }
        }
    }
    
    function drawPaddle() {
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(paddleX, canvas.height - 25, paddleWidth, paddleHeight);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(paddleX, canvas.height - 25, paddleWidth, 3);
    }
    
    function drawBall() {
        ctx.beginPath();
        ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }
    
    function collisionDetection() {
        for (let r = 0; r < brickRows; r++) {
            for (let c = 0; c < brickCols; c++) {
                const brick = bricks[r][c];
                if (brick.status === 1) {
                    if (ballX > brick.x && ballX < brick.x + brickWidth &&
                        ballY > brick.y && ballY < brick.y + brickHeight) {
                        ballDY = -ballDY;
                        brick.status = 0;
                        score += 10;
                        document.getElementById('breakoutScore').textContent = score;
                        SoundManager.play('pop');
                        
                        // Check win
                        let remaining = 0;
                        bricks.forEach(row => row.forEach(b => { if (b.status) remaining++; }));
                        if (remaining === 0) {
                            gameRunning = false;
                            clearInterval(window.gameInterval);
                            HighScores.set('breakout', score);
                            setTimeout(() => alert('🎉 You Win! Score: ' + score), 100);
                        }
                    }
                }
            }
        }
    }
    
    function draw() {
        if (!gameRunning) return;
        
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        drawBricks();
        drawPaddle();
        drawBall();
        collisionDetection();
        
        // Ball wall collision
        if (ballX + ballDX > canvas.width - ballRadius || ballX + ballDX < ballRadius) {
            ballDX = -ballDX;
            SoundManager.play('move');
        }
        if (ballY + ballDY < ballRadius) {
            ballDY = -ballDY;
            SoundManager.play('move');
        }
        
        // Ball paddle collision
        if (ballY + ballDY > canvas.height - 35) {
            if (ballX > paddleX && ballX < paddleX + paddleWidth) {
                ballDY = -ballDY;
                // Add angle based on hit position
                const hitPoint = (ballX - paddleX) / paddleWidth;
                ballDX = 6 * (hitPoint - 0.5);
                SoundManager.play('move');
            } else if (ballY + ballDY > canvas.height - ballRadius) {
                lives--;
                document.getElementById('breakoutLives').textContent = lives;
                SoundManager.play('error');
                
                if (lives === 0) {
                    gameRunning = false;
                    clearInterval(window.gameInterval);
                    HighScores.set('breakout', score);
                    setTimeout(() => alert('Game Over! Score: ' + score), 100);
                } else {
                    ballX = canvas.width / 2;
                    ballY = canvas.height - 40;
                    ballDX = 3;
                    ballDY = -3;
                    paddleX = (canvas.width - paddleWidth) / 2;
                }
            }
        }
        
        ballX += ballDX;
        ballY += ballDY;
    }
    
    canvas.onmousemove = (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, mouseX - paddleWidth / 2));
    };
    
    document.onkeydown = (e) => {
        if (e.key === 'ArrowLeft') paddleX = Math.max(0, paddleX - 20);
        if (e.key === 'ArrowRight') paddleX = Math.min(canvas.width - paddleWidth, paddleX + 20);
    };
    
    clearInterval(window.gameInterval);
    window.gameInterval = setInterval(draw, 16);
}

// ==================== PAC-MAN ====================
function initPacman(container) {
    container.innerHTML = `
        <h2>👻 Pac-Man</h2>
        <p>Use arrow keys to move and eat all dots!</p>
        <p class="game-info">Score: <span id="pacmanScore">0</span> | High: <span id="pacmanHigh">${HighScores.get('pacman').score}</span></p>
        <canvas id="pacmanCanvas" width="380" height="420"></canvas>
        <div class="mobile-controls" style="display: grid; margin-top: 15px;">
            <div></div>
            <button class="mobile-btn" onclick="setPacDir(0,-1)">⬆️</button>
            <div></div>
            <button class="mobile-btn" onclick="setPacDir(-1,0)">⬅️</button>
            <button class="mobile-btn" onclick="setPacDir(0,1)">⬇️</button>
            <button class="mobile-btn" onclick="setPacDir(1,0)">➡️</button>
        </div>
        <div class="game-controls">
            <button class="game-btn" onclick="startPacman()">▶️ Start Game</button>
        </div>
    `;
}

function setPacDir(dx, dy) {
    if (window.pacman) {
        window.pacman.nextDX = dx;
        window.pacman.nextDY = dy;
    }
}

function startPacman() {
    const canvas = document.getElementById('pacmanCanvas');
    const ctx = canvas.getContext('2d');
    const tileSize = 20;
    
    // Simple maze (0 = wall, 1 = dot, 2 = empty, 3 = power pellet)
    const maze = [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        [0,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,0],
        [0,3,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,3,0],
        [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
        [0,1,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,1,0],
        [0,1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1,0],
        [0,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,0],
        [2,2,2,0,1,0,1,1,1,1,1,1,1,0,1,0,2,2,2],
        [0,0,0,0,1,0,1,0,0,2,0,0,1,0,1,0,0,0,0],
        [1,1,1,1,1,1,1,0,2,2,2,0,1,1,1,1,1,1,1],
        [0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0,0],
        [2,2,2,0,1,0,1,1,1,1,1,1,1,0,1,0,2,2,2],
        [0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0,0],
        [0,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,0],
        [0,1,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,1,0],
        [0,3,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,3,0],
        [0,0,1,0,1,0,1,0,0,0,0,0,1,0,1,0,1,0,0],
        [0,1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1,0],
        [0,1,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,1,0],
        [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    ];
    
    const gameMaze = maze.map(row => [...row]);
    
    window.pacman = {
        x: 9, y: 15,
        dx: 0, dy: 0,
        nextDX: 0, nextDY: 0,
        mouthOpen: 0
    };
    
    const ghosts = [
        { x: 9, y: 9, dx: 1, dy: 0, color: '#ff0000' },
        { x: 8, y: 9, dx: -1, dy: 0, color: '#00ffff' },
        { x: 10, y: 9, dx: 0, dy: -1, color: '#ffb8ff' }
    ];
    
    let score = 0;
    let totalDots = 0;
    let dotsEaten = 0;
    let gameRunning = true;
    
    // Count dots
    gameMaze.forEach(row => row.forEach(cell => { if (cell === 1 || cell === 3) totalDots++; }));
    
    function canMove(x, y) {
        if (x < 0 || x >= 19 || y < 0 || y >= 21) return true; // Tunnel
        return gameMaze[y][x] !== 0;
    }
    
    function draw() {
        if (!gameRunning) return;
        
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw maze
        for (let y = 0; y < 21; y++) {
            for (let x = 0; x < 19; x++) {
                const cell = gameMaze[y][x];
                if (cell === 0) {
                    ctx.fillStyle = '#1a1aff';
                    ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
                } else if (cell === 1) {
                    ctx.fillStyle = '#ffff00';
                    ctx.beginPath();
                    ctx.arc(x * tileSize + 10, y * tileSize + 10, 3, 0, Math.PI * 2);
                    ctx.fill();
                } else if (cell === 3) {
                    ctx.fillStyle = '#ffff00';
                    ctx.beginPath();
                    ctx.arc(x * tileSize + 10, y * tileSize + 10, 7, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        
        // Draw Pac-Man
        const pac = window.pacman;
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        
        pac.mouthOpen = (pac.mouthOpen + 0.15) % (Math.PI / 2);
        const mouth = Math.abs(Math.sin(pac.mouthOpen * 4)) * 0.3;
        
        let angle = 0;
        if (pac.dx === 1) angle = 0;
        else if (pac.dx === -1) angle = Math.PI;
        else if (pac.dy === 1) angle = Math.PI / 2;
        else if (pac.dy === -1) angle = -Math.PI / 2;
        
        ctx.arc(pac.x * tileSize + 10, pac.y * tileSize + 10, 9, angle + mouth, angle + Math.PI * 2 - mouth);
        ctx.lineTo(pac.x * tileSize + 10, pac.y * tileSize + 10);
        ctx.fill();
        
        // Draw ghosts
        ghosts.forEach(ghost => {
            ctx.fillStyle = ghost.color;
            ctx.beginPath();
            ctx.arc(ghost.x 