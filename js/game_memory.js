// Jogo da Memória com Sílabas e Palavras

class MemoryGame {
    constructor(container, difficulty = 1) {
        this.container = container;
        this.difficulty = difficulty;
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.totalPairs = 0;
        this.gameStarted = false;
        this.gameCompleted = false;
        this.moves = 0;
        this.init();
    }
    
    async init() {
        await this.loadWordData();
        this.createGameBoard();
        this.setupEventListeners();
        this.startGame();
    }
    
    async loadWordData() {
        try {
            const response = await fetch('data/words.json');
            this.wordData = await response.json();
        } catch (error) {
            console.warn('Não foi possível carregar dados das palavras, usando dados padrão');
            this.wordData = this.getDefaultWordData();
        }
    }
    
    getDefaultWordData() {
        return {
            words: {
                animals: [
                    { word: 'GATO', syllables: ['GA', 'TO'], icon: '🐱', difficulty: 1 },
                    { word: 'PATO', syllables: ['PA', 'TO'], icon: '🦆', difficulty: 1 },
                    { word: 'CASA', syllables: ['CA', 'SA'], icon: '🏠', difficulty: 1 },
                    { word: 'BOLA', syllables: ['BO', 'LA'], icon: '⚽', difficulty: 1 },
                    { word: 'SAPO', syllables: ['SA', 'PO'], icon: '🐸', difficulty: 1 },
                    { word: 'PEIXE', syllables: ['PEI', 'XE'], icon: '🐟', difficulty: 2 },
                    { word: 'CAVALO', syllables: ['CA', 'VA', 'LO'], icon: '🐴', difficulty: 2 },
                    { word: 'BORBOLETA', syllables: ['BOR', 'BO', 'LE', 'TA'], icon: '🦋', difficulty: 3 }
                ],
                objects: [
                    { word: 'MESA', syllables: ['ME', 'SA'], icon: '🪑', difficulty: 1 },
                    { word: 'LIVRO', syllables: ['LI', 'VRO'], icon: '📚', difficulty: 2 }
                ],
                nature: [
                    { word: 'FLOR', syllables: ['FLOR'], icon: '🌸', difficulty: 1 },
                    { word: 'ÁRVORE', syllables: ['ÁR', 'VO', 'RE'], icon: '🌳', difficulty: 2 }
                ]
            }
        };
    }
    
    async createGameBoard() {
        const words = this.selectWordsForDifficulty();
        const pairs = this.createPairs(words);
        this.totalPairs = pairs.length / 2;
        
        this.container.innerHTML = `
            <div class="memory-game-container">
                <div class="memory-header">
                    <h3>Encontre os pares de sílabas!</h3>
                    <div class="memory-stats">
                        <span class="stat">Pares: <span id="pairs-found">0</span>/${this.totalPairs}</span>
                        <span class="stat">Movimentos: <span id="moves-count">0</span></span>
                    </div>
                </div>
                
                <div class="memory-grid" data-difficulty="${this.difficulty}">
                    ${pairs.map((item, index) => `
                        <div class="memory-card" data-id="${item.id}" data-syllable="${item.syllable}" data-word="${item.word}" data-index="${index}">
                            <div class="card-front">
                                <div class="card-question">?</div>
                            </div>
                            <div class="card-back">
                                <div class="card-content">
                                    <div class="syllable-text">${item.syllable}</div>
                                    ${item.icon ? `<div class="word-icon">${item.icon}</div>` : ''}
                                    ${item.word ? `<div class="word-hint">${item.word}</div>` : ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="memory-actions">
                    <button id="memory-hint" class="btn-secondary">💡 Dica</button>
                    <button id="memory-restart" class="btn-secondary">🔄 Reiniciar</button>
                </div>
            </div>
        `;
        
        this.addMemoryStyles();
    }
    
    selectWordsForDifficulty() {
        const allWords = [
            ...this.wordData.words.animals || [],
            ...this.wordData.words.objects || [],
            ...this.wordData.words.nature || []
        ];
        
        let selectedWords;
        switch (this.difficulty) {
            case 1:
                selectedWords = allWords.filter(w => w.difficulty === 1).slice(0, 3);
                break;
            case 2:
                selectedWords = allWords.filter(w => w.difficulty <= 2).slice(0, 4);
                break;
            case 3:
                selectedWords = allWords.filter(w => w.difficulty <= 3).slice(0, 6);
                break;
            default:
                selectedWords = allWords.slice(0, 3);
        }
        
        return selectedWords.length > 0 ? selectedWords : this.getDefaultWordData().words.animals.slice(0, 3);
    }
    
    createPairs(words) {
        const pairs = [];
        let pairId = 0;
        
        words.forEach(wordObj => {
            if (wordObj.syllables.length === 1) {
                // Para palavras de uma sílaba, cria par idêntico
                pairs.push({
                    id: pairId,
                    syllable: wordObj.syllables[0],
                    word: wordObj.word,
                    icon: wordObj.icon,
                    type: 'single'
                });
                pairs.push({
                    id: pairId,
                    syllable: wordObj.syllables[0],
                    word: wordObj.word,
                    icon: wordObj.icon,
                    type: 'single'
                });
            } else if (wordObj.syllables.length === 2) {
                // Para palavras de duas sílabas, cria par com as sílabas
                pairs.push({
                    id: pairId,
                    syllable: wordObj.syllables[0],
                    word: wordObj.word,
                    icon: wordObj.icon,
                    type: 'first'
                });
                pairs.push({
                    id: pairId,
                    syllable: wordObj.syllables[1],
                    word: wordObj.word,
                    icon: wordObj.icon,
                    type: 'second'
                });
            }
            pairId++;
        });
        
        return Utils.shuffleArray(pairs);
    }
    
    setupEventListeners() {
        // Cards do jogo
        this.container.addEventListener('click', (e) => {
            const card = e.target.closest('.memory-card');
            if (card && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
                this.flipCard(card);
            }
        });
        
        // Botões de ação
        const hintBtn = this.container.querySelector('#memory-hint');
        const restartBtn = this.container.querySelector('#memory-restart');
        
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }
        
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restartGame());
        }
    }
    
    flipCard(card) {
        if (this.flippedCards.length >= 2 || this.gameCompleted) return;
        
        card.classList.add('flipped');
        this.flippedCards.push(card);
        
        // Reproduz som e fala a sílaba
        Audio.playClick();
        const syllable = card.dataset.syllable;
        setTimeout(() => {
            Audio.speak(syllable);
        }, 200);
        
        // Animação de flip
        Animation.bounce(card);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            
            setTimeout(() => {
                this.checkMatch();
            }, 1000);
        }
    }
    
    checkMatch() {
        const [card1, card2] = this.flippedCards;
        const isMatch = card1.dataset.id === card2.dataset.id;
        
        if (isMatch) {
            // Par encontrado!
            card1.classList.add('matched');
            card2.classList.add('matched');
            this.matchedPairs++;
            
            // Feedback positivo
            const word = card1.dataset.word;
            Feedback.showSuccess(`Parabéns! Você formou a palavra ${word}!`);
            
            // Áudio de sucesso
            Audio.playSuccess();
            setTimeout(() => {
                Audio.speak(`Muito bem! ${word}!`);
            }, 800);
            
            Progress.addPoints(15);
            
            // Vibração em dispositivos móveis
            Utils.vibrate([100, 50, 100]);
            
            // Verifica se o jogo foi completado
            if (this.matchedPairs === this.totalPairs) {
                setTimeout(() => {
                    this.completeGame();
                }, 1500);
            }
        } else {
            // Não é par
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                
                // Feedback gentil
                const encouragement = [
                    'Tente novamente!',
                    'Quase lá!',
                    'Você consegue!',
                    'Continue tentando!'
                ];
                
                const message = Utils.getRandomElement(encouragement);
                Feedback.showError(message);
                Audio.playEncouragement();
            }, 500);        }
        
        this.flippedCards = [];
    }
    
    updateStats() {
        const pairsFoundEl = this.container.querySelector('#pairs-found');
        const movesCountEl = this.container.querySelector('#moves-count');
        
        if (pairsFoundEl) pairsFoundEl.textContent = this.matchedPairs;
        if (movesCountEl) movesCountEl.textContent = this.moves;
    }
    
    showHint() {
        if (this.gameCompleted) return;
        
        // Mostra brevemente duas cartas que formam par
        const unmatchedCards = Array.from(this.container.querySelectorAll('.memory-card:not(.matched)'));
        const availablePairs = {};
        
        unmatchedCards.forEach(card => {
            const id = card.dataset.id;
            if (!availablePairs[id]) {
                availablePairs[id] = [];
            }
            availablePairs[id].push(card);
        });
        
        // Encontra um par completo
        for (const id in availablePairs) {
            if (availablePairs[id].length === 2) {
                const [card1, card2] = availablePairs[id];
                
                // Mostra as cartas por 2 segundos
                card1.classList.add('hint-show');
                card2.classList.add('hint-show');
                
                Audio.speak('Aqui está uma dica!');
                
                setTimeout(() => {
                    card1.classList.remove('hint-show');
                    card2.classList.remove('hint-show');
                }, 2000);
                
                break;
            }
        }
    }
    
    restartGame() {
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.gameCompleted = false;
        
        // Remove todas as classes das cartas
        const cards = this.container.querySelectorAll('.memory-card');
        cards.forEach(card => {
            card.classList.remove('flipped', 'matched', 'hint-show');
        });
        
        // Embaralha as cartas novamente
        const grid = this.container.querySelector('.memory-grid');
        const cardsArray = Array.from(cards);
        const shuffledCards = Utils.shuffleArray(cardsArray);
        
        grid.innerHTML = '';
        shuffledCards.forEach(card => grid.appendChild(card));
        
        this.updateStats();
        Audio.speak('Jogo reiniciado! Boa sorte!');
    }
    
    completeGame() {
        this.gameCompleted = true;
        
        // Calcula pontuação baseada na performance
        const efficiency = Math.max(1, Math.ceil(this.totalPairs * 2 / this.moves));
        const bonusPoints = efficiency * 10;
        
        Feedback.showSuccess(`Incrível! Você completou o jogo em ${this.moves} movimentos!`);
        Progress.addPoints(bonusPoints);
        
        // Registra o jogo completado
        const timeSpent = Timer.stop();
        Progress.recordGamePlayed('memory', bonusPoints, timeSpent);
        
        // Volta para seleção de jogos após um tempo
        setTimeout(() => {
            if (window.app) {
                window.app.showGameSelection();
            }
        }, 3000);
    }
    
    startGame() {
        this.gameStarted = true;
        Audio.speak('Encontre os pares de sílabas que formam palavras! Clique nas cartas para virá-las.');
    }
    
    addMemoryStyles() {
        if (document.getElementById('memory-game-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'memory-game-styles';
        style.textContent = `
            .memory-game-container {
                text-align: center;
                color: white;
                padding: 1rem;
                max-width: 800px;
                margin: 0 auto;
            }
            
            .memory-header h3 {
                font-size: 1.8rem;
                margin-bottom: 1rem;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            
            .memory-stats {
                display: flex;
                justify-content: center;
                gap: 2rem;
                margin-bottom: 2rem;
                flex-wrap: wrap;
            }
            
            .stat {
                background: rgba(255,255,255,0.9);
                color: #2E7D32;
                padding: 0.5rem 1rem;
                border-radius: 15px;
                font-weight: bold;
                font-size: 1.1rem;
            }
            
            .memory-grid {
                display: grid;
                gap: 1rem;
                margin-bottom: 2rem;
                justify-content: center;
            }
            
            .memory-grid[data-difficulty="1"] {
                grid-template-columns: repeat(3, 1fr);
                max-width: 400px;
                margin: 0 auto 2rem;
            }
            
            .memory-grid[data-difficulty="2"] {
                grid-template-columns: repeat(4, 1fr);
                max-width: 500px;
                margin: 0 auto 2rem;
            }
            
            .memory-grid[data-difficulty="3"] {
                grid-template-columns: repeat(4, 1fr);
                max-width: 600px;
                margin: 0 auto 2rem;
            }
            
            .memory-card {
                aspect-ratio: 1;
                min-height: 100px;
                position: relative;
                cursor: pointer;
                perspective: 1000px;
                transition: transform 0.3s ease;
            }
            
            .memory-card:hover {
                transform: scale(1.05);
            }
            
            .card-front, .card-back {
                position: absolute;
                width: 100%;
                height: 100%;
                border-radius: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                backface-visibility: hidden;
                transition: transform 0.6s ease;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            }
            
            .card-front {
                background: linear-gradient(135deg, #4CAF50, #2E7D32);
                color: white;
                transform: rotateY(0deg);
            }
            
            .card-back {
                background: linear-gradient(135deg, #FFF, #F0F0F0);
                color: #2E7D32;
                transform: rotateY(180deg);
            }
            
            .memory-card.flipped .card-front {
                transform: rotateY(180deg);
            }
            
            .memory-card.flipped .card-back {
                transform: rotateY(0deg);
            }
            
            .memory-card.matched {
                opacity: 0.7;
                pointer-events: none;
                transform: scale(0.95);
            }
            
            .memory-card.hint-show .card-back {
                transform: rotateY(0deg);
            }
            
            .memory-card.hint-show .card-front {
                transform: rotateY(180deg);
            }
            
            .card-question {
                font-size: 3rem;
                font-weight: bold;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            
            .card-content {
                text-align: center;
                padding: 0.5rem;
            }
            
            .syllable-text {
                font-size: 1.8rem;
                font-weight: bold;
                margin-bottom: 0.5rem;
            }
            
            .word-icon {
                font-size: 2rem;
                margin-bottom: 0.3rem;
            }
            
            .word-hint {
                font-size: 0.9rem;
                opacity: 0.8;
                font-weight: normal;
            }
            
            .memory-actions {
                display: flex;
                justify-content: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            
            @media (max-width: 768px) {
                .memory-grid[data-difficulty="1"] {
                    grid-template-columns: repeat(2, 1fr);
                    max-width: 300px;
                }
                
                .memory-grid[data-difficulty="2"] {
                    grid-template-columns: repeat(3, 1fr);
                    max-width: 350px;
                }
                
                .memory-grid[data-difficulty="3"] {
                    grid-template-columns: repeat(3, 1fr);
                    max-width: 400px;
                }
                
                .memory-card {
                    min-height: 80px;
                }
                
                .card-question {
                    font-size: 2rem;
                }
                
                .syllable-text {
                    font-size: 1.4rem;
                }
                
                .word-icon {
                    font-size: 1.5rem;
                }
                
                .memory-stats {
                    gap: 1rem;
                }
                
                .stat {
                    font-size: 1rem;
                    padding: 0.4rem 0.8rem;
                }
            }
            
            @media (max-width: 480px) {
                .memory-header h3 {
                    font-size: 1.4rem;
                }
                
                .memory-card {
                    min-height: 70px;
                }
                
                .card-question {
                    font-size: 1.8rem;
                }
                
                .syllable-text {
                    font-size: 1.2rem;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
}

// Exporta para uso global
window.MemoryGame = MemoryGame;

