document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('game-board');
    const checkButton = document.getElementById('check-button');
    const catImage = document.getElementById('cat-image');
    const messageBubble = document.getElementById('message-bubble'); // 吹き出し要素を取得
    const hintCells = {
        rows: Array.from(document.querySelectorAll('.hints-left .hint')),
        cols: Array.from(document.querySelectorAll('.hints-top .hint'))
    };

    const GRID_SIZE = 5;
    let currentDifficulty = 1;
    let gridNumbers = [];
    let solution = [];
    let selectedCells = [];

    function generateProblem() {
        gridNumbers = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => Math.floor(Math.random() * 9) + 1);
        const solutionCellCount = Math.floor(Math.random() * 3) + (currentDifficulty === 1 ? 5 : currentDifficulty === 2 ? 8 : 11);

        let isValid = false;
        while (!isValid) {
            solution = [];
            const allIndices = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);
            for (let i = 0; i < solutionCellCount; i++) {
                const randomIndex = Math.floor(Math.random() * allIndices.length);
                solution.push(allIndices.splice(randomIndex, 1)[0]);
            }

            const rowHasSolution = new Array(GRID_SIZE).fill(false);
            const colHasSolution = new Array(GRID_SIZE).fill(false);
            for (const index of solution) {
                const row = Math.floor(index / GRID_SIZE);
                const col = index % GRID_SIZE;
                rowHasSolution[row] = true;
                colHasSolution[col] = true;
            }

            if (rowHasSolution.every(v => v) && colHasSolution.every(v => v)) {
                isValid = true;
            }
        }

        solution.sort((a, b) => a - b);

        for (let i = 0; i < GRID_SIZE; i++) {
            let rowSum = 0;
            let colSum = 0;
            for (let j = 0; j < GRID_SIZE; j++) {
                if (solution.includes(i * GRID_SIZE + j)) {
                    rowSum += gridNumbers[i * GRID_SIZE + j];
                }
                if (solution.includes(j * GRID_SIZE + i)) {
                    colSum += gridNumbers[j * GRID_SIZE + i];
                }
            }
            hintCells.rows[i].textContent = rowSum;
            hintCells.rows[i].dataset.sum = rowSum;
            hintCells.cols[i].textContent = colSum;
            hintCells.cols[i].dataset.sum = colSum;
        }
    }

    function renderBoard() {
        board.innerHTML = '';
        selectedCells = [];
        gridNumbers.forEach((num, index) => {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.textContent = num;
            cell.dataset.index = index;
            cell.addEventListener('click', handleCellClick);
            board.appendChild(cell);
        });
        updateHintsStatus();
    }

    function handleCellClick(event) {
        const cell = event.target;
        const index = parseInt(cell.dataset.index, 10);
        cell.classList.toggle('selected');

        if (cell.classList.contains('selected')) {
            if (!selectedCells.includes(index)) {
                selectedCells.push(index);
            }
        } else {
            selectedCells = selectedCells.filter(i => i !== index);
        }
        updateHintsStatus();
    }

    function updateHintsStatus() {
        const currentSums = {
            rows: new Array(GRID_SIZE).fill(0),
            cols: new Array(GRID_SIZE).fill(0)
        };

        for (const index of selectedCells) {
            const row = Math.floor(index / GRID_SIZE);
            const col = index % GRID_SIZE;
            currentSums.rows[row] += gridNumbers[index];
            currentSums.cols[col] += gridNumbers[index];
        }

        for (let i = 0; i < GRID_SIZE; i++) {
            const rowHintEl = hintCells.rows[i];
            const colHintEl = hintCells.cols[i];
            const targetRowSum = parseInt(rowHintEl.dataset.sum, 10);
            const targetColSum = parseInt(colHintEl.dataset.sum, 10);

            rowHintEl.classList.toggle('matched', currentSums.rows[i] === targetRowSum && targetRowSum !== 0);
            colHintEl.classList.toggle('matched', currentSums.cols[i] === targetColSum && targetColSum !== 0);
        }
    }

    function checkAnswer() {
        selectedCells.sort((a, b) => a - b);
        const isCorrect = JSON.stringify(selectedCells) === JSON.stringify(solution);

        if (isCorrect) {
            catImage.src = 'images/nyamber_clear.png';
            showMessage('おみごと！ゲームクリアにゃ！', true);
            currentDifficulty++;
            if (currentDifficulty > 3) {
                showMessage('全クリ！すごいのにゃ！', true);
                catImage.src = 'images/nyamber_clear.png';
                checkButton.disabled = true;
                return;
            }
            setTimeout(initGame, 2000);
        } else {
            catImage.src = 'images/nyamber_wrong.png';
            showMessage('ざんねん！もういちどトライにゃ！', false);
        }
    }

    function showMessage(text, isSuccess) {
        messageBubble.textContent = text;
        messageBubble.style.display = 'block';
        messageBubble.style.color = isSuccess ? '#ff69b4' : '#888';

        if (!isSuccess) {
            setTimeout(() => {
                if (messageBubble.textContent === text) {
                    messageBubble.style.display = 'none';
                    catImage.src = 'images/nyamber_idle.png';
                }
            }, 2000);
        }
    }

    function initGame() {
        messageBubble.style.display = 'none';
        catImage.src = 'images/nyamber_idle.png';
        checkButton.disabled = false;
        generateProblem();
        renderBoard();
        hintCells.rows.forEach(h => h.classList.remove('matched'));
        hintCells.cols.forEach(h => h.classList.remove('matched'));
    }

    checkButton.addEventListener('click', checkAnswer);

    initGame();
});
