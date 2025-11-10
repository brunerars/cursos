// Estado do jogo
let gameState = {
    currentRow: 0,
    currentCol: 0,
    maxRows: 6,
    maxCols: 5,
    currentWord: '',
    sessionId: 'default',
    gameOver: false,
    gameWon: false
};

// Elementos do DOM
const gameBoard = document.getElementById('gameBoard');
const keyboard = document.getElementById('keyboard');
const messageDiv = document.getElementById('message');
const newGameBtn = document.getElementById('newGameBtn');

// Inicializar o jogo
function initGame() {
    createGameBoard();
    createKeyboard();
    startNewGame();
    setupEventListeners();
}

// Criar grade do jogo (6x5)
function createGameBoard() {
    gameBoard.innerHTML = '';
    for (let row = 0; row < gameState.maxRows; row++) {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'row';
        rowDiv.id = `row-${row}`;
        for (let col = 0; col < gameState.maxCols; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.id = `cell-${row}-${col}`;
            rowDiv.appendChild(cell);
        }
        gameBoard.appendChild(rowDiv);
    }
}

// Criar teclado virtual
function createKeyboard() {
    const rows = [
        ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
        ['z', 'x', 'c', 'v', 'b', 'n', 'm']
    ];

    keyboard.innerHTML = '';
    
    rows.forEach((row, rowIndex) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'keyboard-row';
        
        if (rowIndex === 2) {
            // Adicionar botão Enter antes da última linha
            const enterBtn = document.createElement('button');
            enterBtn.className = 'key key-enter';
            enterBtn.textContent = 'ENTER';
            enterBtn.onclick = () => submitGuess();
            rowDiv.appendChild(enterBtn);
        }
        
        row.forEach(key => {
            const keyBtn = document.createElement('button');
            keyBtn.className = 'key';
            keyBtn.textContent = key.toUpperCase();
            keyBtn.dataset.key = key;
            keyBtn.onclick = () => handleKeyPress(key);
            rowDiv.appendChild(keyBtn);
        });
        
        if (rowIndex === 2) {
            // Adicionar botão Backspace no final da última linha
            const backspaceBtn = document.createElement('button');
            backspaceBtn.className = 'key key-backspace';
            backspaceBtn.textContent = '⌫';
            backspaceBtn.onclick = () => handleBackspace();
            rowDiv.appendChild(backspaceBtn);
        }
        
        keyboard.appendChild(rowDiv);
    });
}

// Configurar event listeners
function setupEventListeners() {
    // Teclado físico
    document.addEventListener('keydown', (e) => {
        if (gameState.gameOver) return;
        
        const key = e.key.toLowerCase();
        if (key === 'enter') {
            e.preventDefault();
            submitGuess();
        } else if (key === 'backspace') {
            e.preventDefault();
            handleBackspace();
        } else if (/^[a-z]$/.test(key)) {
            e.preventDefault();
            handleKeyPress(key);
        }
    });
    
    // Botão novo jogo
    newGameBtn.addEventListener('click', startNewGame);
}

// Iniciar novo jogo
async function startNewGame() {
    gameState.currentRow = 0;
    gameState.currentCol = 0;
    gameState.currentWord = '';
    gameState.gameOver = false;
    gameState.gameWon = false;
    messageDiv.textContent = '';
    messageDiv.className = 'message';
    
    // Limpar grade
    for (let row = 0; row < gameState.maxRows; row++) {
        for (let col = 0; col < gameState.maxCols; col++) {
            const cell = document.getElementById(`cell-${row}-${col}`);
            cell.textContent = '';
            cell.className = 'cell';
        }
    }
    
    // Limpar teclado
    document.querySelectorAll('.key').forEach(key => {
        key.className = 'key';
    });
    
    // Iniciar novo jogo no servidor
    try {
        const response = await fetch(`/api/new-game?session_id=${gameState.sessionId}`);
        const data = await response.json();
        if (data.success) {
            showMessage('Novo jogo iniciado!', 'success');
        }
    } catch (error) {
        showMessage('Erro ao iniciar novo jogo', 'error');
        console.error(error);
    }
}

// Manipular pressionamento de tecla
function handleKeyPress(key) {
    if (gameState.gameOver) return;
    if (gameState.currentCol < gameState.maxCols) {
        const cell = document.getElementById(`cell-${gameState.currentRow}-${gameState.currentCol}`);
        cell.textContent = key.toUpperCase();
        gameState.currentWord += key;
        gameState.currentCol++;
    }
}

// Manipular backspace
function handleBackspace() {
    if (gameState.gameOver) return;
    if (gameState.currentCol > 0) {
        gameState.currentCol--;
        const cell = document.getElementById(`cell-${gameState.currentRow}-${gameState.currentCol}`);
        cell.textContent = '';
        gameState.currentWord = gameState.currentWord.slice(0, -1);
    }
}

// Submeter tentativa
async function submitGuess() {
    if (gameState.gameOver) return;
    if (gameState.currentCol !== gameState.maxCols) {
        showMessage('Digite uma palavra de 5 letras', 'error');
        return;
    }
    
    const guess = gameState.currentWord.toLowerCase();
    
    // Verificar se a palavra é válida
    try {
        const validateResponse = await fetch(`/api/validate-word?word=${guess}`);
        const validateData = await validateResponse.json();
        
        if (!validateData.valid) {
            showMessage('Palavra inválida', 'error');
            // Animar linha incorreta
            shakeRow(gameState.currentRow);
            return;
        }
        
        // Verificar tentativa
        const checkResponse = await fetch('/api/check-word', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                word: guess,
                session_id: gameState.sessionId
            })
        });
        
        const checkData = await checkResponse.json();
        
        if (!checkData.success) {
            showMessage(checkData.error || 'Erro ao verificar palavra', 'error');
            return;
        }
        
        // Atualizar células com feedback
        const feedback = checkData.feedback;
        for (let col = 0; col < gameState.maxCols; col++) {
            const cell = document.getElementById(`cell-${gameState.currentRow}-${col}`);
            const letter = guess[col].toUpperCase();
            const status = feedback[col];
            
            cell.textContent = letter;
            cell.classList.add(status);
            
            // Atualizar teclado
            const keyBtn = document.querySelector(`.key[data-key="${letter.toLowerCase()}"]`);
            if (keyBtn) {
                // Manter a melhor classificação (correct > present > absent)
                if (status === 'correct' || 
                    (status === 'present' && !keyBtn.classList.contains('correct')) ||
                    (status === 'absent' && !keyBtn.classList.contains('correct') && !keyBtn.classList.contains('present'))) {
                    keyBtn.classList.remove('correct', 'present', 'absent');
                    keyBtn.classList.add(status);
                }
            }
        }
        
        // Verificar vitória
        if (checkData.correct) {
            gameState.gameWon = true;
            gameState.gameOver = true;
            showMessage('Parabéns! Você acertou!', 'success');
            setTimeout(() => {
                startNewGame();
            }, 3000);
            return;
        }
        
        // Avançar para próxima linha
        gameState.currentRow++;
        gameState.currentCol = 0;
        gameState.currentWord = '';
        
        // Verificar derrota
        if (gameState.currentRow >= gameState.maxRows) {
            gameState.gameOver = true;
            showMessage('Fim de jogo! Tente novamente.', 'error');
            setTimeout(() => {
                startNewGame();
            }, 3000);
        }
        
    } catch (error) {
        showMessage('Erro ao verificar palavra', 'error');
        console.error(error);
    }
}

// Animar linha (quando palavra é inválida)
function shakeRow(row) {
    const rowElement = document.getElementById(`row-${row}`);
    rowElement.classList.add('shake');
    setTimeout(() => {
        rowElement.classList.remove('shake');
    }, 500);
}

// Mostrar mensagem
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = 'message';
    }, 3000);
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', initGame);

