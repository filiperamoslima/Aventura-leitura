// Jogo de Caça ao Tesouro de Letras e Sílabas

class TreasureHuntGame {
    constructor(container, difficulty = 1) {
        this.container = container;
        this.difficulty = difficulty;
        this.targetWord = null;
        this.foundLetters = [];
        this.hiddenElements = [];
        this.gameCompleted = false;
        this.attempts = 0;
        this.maxAttempts = 10;
        this.init();
    }
    
    async init() {
        await this.loadWordData();
        this.selectTargetWord();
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
                    { word: 'BOLA', syllables: ['BO', 'LA'], icon: '⚽', difficulty: 1 }
                ]
            }
        };
    }
    
    selectTargetWord() {
        const allWords = [
            ...this.wordData.words.animals || [],
            ...this.wordData.words.objects || [],
            ...this.wordData.words.nature || []
        ];
        
        const suitableWords = allWords.filter(w => 
            w.difficulty <= this.difficulty && 
            w.syllables.length >= 2 && 
            w.syllables.length <= 4
        );
        
        this.targetWord = suitableWords.length > 0 
            ? Utils.getRandomElement(suitableWords)
            : { word: 'GATO', syllables: ['GA', 'TO'], icon: '🐱' };
    }
    
    createGameBoard() {
        this.container.innerHTML = `
            <div class="treasure-hunt-container">
                <div class="hunt-header">
                    <h3>Encontre as sílabas escondidas na floresta!</h3>
                    <div class="target-word-display">
                        <div class="word-icon">${this.targetWord.icon}</div>
                        <div class="word-slots">
                            ${this.targetWord.syllables.map((syllable, index) => `
                                <div class="syllable-slot" data-index="${index}" data-syllable="${syllable}">
                                    <span class="syllable-placeholder">?</span>
                                    <span class="syllable-found hidden">${syllable}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="hunt-stats">
                        <span class="stat">Encontradas: <span id="found-count">0</span>/${this.targetWord.syllables.length}</span>
                        <span class="stat">Tentativas: <span id="attempts-count">0</span>/${this.maxAttempts}</span>
                    </div>
                </div>
                
                <div class="forest-scene">
                    ${this.createForestElements()}
                </div>
                
                <div class="hunt-actions">
                    <button id="hunt-hint" class="btn-secondary">💡 Dica</button>
                    <button id="hunt-restart" class="btn-secondary">🔄 Reiniciar</button>
                </div>
            </div>
        `;
        
        this.addTreasureHuntStyles();
        this.placeHiddenSyllables();
    }
    
    createForestElements() {
        const elements = [
            { type: 'tree', icon: '🌳', count: 6 },
            { type: 'bush', icon: '🌿', count: 4 },
            { type: 'flower', icon: '🌸', count: 5 },
            { type: 'mushroom', icon: '🍄', count: 3 },
            { type: 'rock', icon: '🪨', count: 4 },
            { type: 'butterfly', icon: '🦋', count: 3 }
        ];
        
        let html = '';
        let elementId = 0;
        
        elements.forEach(elementType => {
            for (let i = 0; i < elementType.count; i++) {
                const left = Math.random() * 85 + 5; // 5% to 90%
                const top = Math.random() * 70 + 15; // 15% to 85%
                
                html += `
                    <div class="forest-element ${elementType.type}" 
                         data-element-id="${elementId}"
                         style="left: ${left}%; top: ${top}%;">
                        <span class="element-icon">${elementType.icon}</span>
                        <div class="hidden-syllable hidden"></div>
                    </div>
                `;
                elementId++;
            }
        });
        
        return html;
    }
    
    placeHiddenSyllables() {
        const forestElements = this.container.querySelectorAll('.forest-element');
        const elementsArray = Array.from(forestElements);
        const shuffledElements = Utils.shuffleArray(elementsArray);
        
        // Coloca as sílabas da palavra alvo
        this.targetWord.syllables.forEach((syllable, index) => {
            if (shuffledElements[index]) {
                const element = shuffledElements[index];
                const hiddenDiv = element.querySelector('.hidden-syllable');
                hiddenDiv.textContent = syllable;
                hiddenDiv.dataset.syllable = syllable;
                hiddenDiv.dataset.isTarget = 'true';
                element.classList.add('has-treasure');
            }
        });
        
        // Adiciona algumas sílabas distratoras
        const distractorSyllables = ['ME', 'LI', 'RO', 'ZU', 'FI', 'VE'];
        const remainingElements = shuffledElements.slice(this.targetWord.syllables.length);
        const numDistractors = Math.min(3, remainingElements.length);
        
        for (let i = 0; i < numDistractors; i++) {
            const element = remainingElements[i];
            const hiddenDiv = element.querySelector('.hidden-syllable');
            hiddenDiv.textContent = Utils.getRandomElement(distractorSyllables);
            hiddenDiv.dataset.syllable = hiddenDiv.textContent;
            hiddenDiv.dataset.isTarget = 'false';
            element.classList.add('has-distractor');
        }
    }
    
    setupEventListeners() {
        // Elementos da floresta
        this.container.addEventListener('click', (e) => {
            const forestElement = e.target.closest('.forest-element');
            if (forestElement && !this.gameCompleted) {
                this.exploreElement(forestElement);
            }
        });
        
        // Botões de ação
        const hintBtn = this.container.querySelector('#hunt-hint');
        const restartBtn = this.container.querySelector('#hunt-restart');
        
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }
        
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restartGame());
        }
    }
    
    exploreElement(element) {
        if (element.classList.contains('explored')) return;
        
        this.attempts++;
        this.updateStats();
        
        element.classList.add('explored');
        const hiddenSyllable = element.querySelector('.hidden-syllable');
        
        // Animação de exploração
        Animation.bounce(element);
        Audio.play('click');
        
        if (hiddenSyllable.textContent) {
            // Encontrou uma sílaba!
            hiddenSyllable.classList.remove('hidden');
            const syllable = hiddenSyllable.dataset.syllable;
            const isTarget = hiddenSyllable.dataset.isTarget === 'true';
            
            if (isTarget) {
                // Sílaba correta!
                this.foundCorrectSyllable(syllable, element);
            } else {
                // Sílaba distratora
                this.foundDistractorSyllable(syllable, element);
            }
        } else {
            // Elemento vazio
            this.foundEmptyElement(element);
        }
        
        // Verifica se excedeu tentativas
        if (this.attempts >= this.maxAttempts && !this.gameCompleted) {
            this.showGameOver();
        }
    }
    
    foundCorrectSyllable(syllable, element) {
        // Adiciona à lista de encontradas
        this.foundLetters.push(syllable);
        
        // Atualiza o slot correspondente
        const syllableSlot = this.container.querySelector(`[data-syllable="${syllable}"]`);
        if (syllableSlot) {
            syllableSlot.querySelector('.syllable-placeholder').classList.add('hidden');
            syllableSlot.querySelector('.syllable-found').classList.remove('hidden');
            syllableSlot.classList.add('found');
        }
        
        // Feedback positivo
        element.classList.add('treasure-found');
        Feedback.showSuccess(`Ótimo! Você encontrou "${syllable}"!`);
        Audio.speak(`Muito bem! Você encontrou ${syllable}!`);
        Progress.addPoints(10);
        
        // Vibração
        Utils.vibrate([100, 50, 100]);
        
        // Verifica se completou a palavra
        if (this.foundLetters.length === this.targetWord.syllables.length) {
            setTimeout(() => {
                this.completeGame();
            }, 1500);
        }
        
        this.updateStats();
    }
    
    foundDistractorSyllable(syllable, element) {
        element.classList.add('distractor-found');
        
        // Feedback neutro
        const messages = [
            `Você encontrou "${syllable}", mas não faz parte da palavra!`,
            `"${syllable}" não é o que procuramos!`,
            `Continue procurando! "${syllable}" não é a sílaba certa.`
        ];
        
        Feedback.showError(Utils.getRandomElement(messages));
        Audio.speak(`${syllable} não faz parte da palavra. Continue procurando!`);
    }
    
    foundEmptyElement(element) {
        element.classList.add('empty-found');
        
        const messages = [
            'Nada aqui! Continue explorando!',
            'Vazio! Tente outro lugar!',
            'Nada encontrado! Procure em outro lugar!'
        ];
        
        Audio.speak(Utils.getRandomElement(messages));
    }
    
    updateStats() {
        const foundCountEl = this.container.querySelector('#found-count');
        const attemptsCountEl = this.container.querySelector('#attempts-count');
        
        if (foundCountEl) foundCountEl.textContent = this.foundLetters.length;
        if (attemptsCountEl) attemptsCountEl.textContent = this.attempts;
    }
    
    showHint() {
        if (this.gameCompleted) return;
        
        // Encontra um elemento com sílaba alvo que ainda não foi explorado
        const treasureElements = this.container.querySelectorAll('.forest-element.has-treasure:not(.explored)');
        
        if (treasureElements.length > 0) {
            const hintElement = treasureElements[0];
            
            // Destaca o elemento por alguns segundos
            hintElement.classList.add('hint-glow');
            
            Audio.speak('Procure por aqui! Há algo especial escondido!');
            
            setTimeout(() => {
                hintElement.classList.remove('hint-glow');
            }, 3000);
        } else {
            Audio.speak('Continue explorando! Você está indo muito bem!');
        }
    }
    
    restartGame() {
        this.foundLetters = [];
        this.attempts = 0;
        this.gameCompleted = false;
        
        // Remove classes de exploração
        const elements = this.container.querySelectorAll('.forest-element');
        elements.forEach(element => {
            element.classList.remove('explored', 'treasure-found', 'distractor-found', 'empty-found', 'hint-glow');
            const hiddenSyllable = element.querySelector('.hidden-syllable');
            hiddenSyllable.classList.add('hidden');
        });
        
        // Reseta os slots
        const slots = this.container.querySelectorAll('.syllable-slot');
        slots.forEach(slot => {
            slot.classList.remove('found');
            slot.querySelector('.syllable-placeholder').classList.remove('hidden');
            slot.querySelector('.syllable-found').classList.add('hidden');
        });
        
        // Reposiciona as sílabas
        this.placeHiddenSyllables();
        this.updateStats();
        
        Audio.speak('Jogo reiniciado! Boa sorte na sua nova aventura!');
    }
    
    completeGame() {
        this.gameCompleted = true;
        
        // Calcula pontuação baseada na eficiência
        const efficiency = Math.max(1, Math.ceil(this.targetWord.syllables.length / this.attempts * 10));
        const bonusPoints = efficiency * 5;
        
        // Mostra a palavra completa
        const wordDisplay = this.container.querySelector('.word-slots');
        wordDisplay.classList.add('word-complete');
        
        Feedback.showSuccess(`Fantástico! Você encontrou todas as sílabas e formou "${this.targetWord.word}"!`);
        Audio.speak(`Parabéns! Você completou a palavra ${this.targetWord.word}! Que aventureiro incrível!`);
        Progress.addPoints(bonusPoints);
        
        // Registra o jogo completado
        const timeSpent = Timer.stop();
        Progress.recordGamePlayed('treasure-hunt', bonusPoints, timeSpent);
        
        // Volta para seleção de jogos
        setTimeout(() => {
            if (window.app) {
                window.app.showGameSelection();
            }
        }, 4000);
    }
    
    showGameOver() {
        Feedback.showError('Suas tentativas acabaram! Mas não desista, tente novamente!');
        Audio.speak('Que tal tentar novamente? Você pode conseguir!');
        
        setTimeout(() => {
            this.restartGame();
        }, 3000);
    }
    
    startGame() {
        Audio.speak(`Explore a floresta e encontre as sílabas da palavra ${this.targetWord.word}! Clique nos elementos para investigar.`);
    }
    
    addTreasureHuntStyles() {
        if (document.getElementById('treasure-hunt-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'treasure-hunt-styles';
        style.textContent = `
            .treasure-hunt-container {
                text-align: center;
                color: white;
                padding: 1rem;
                max-width: 900px;
                margin: 0 auto;
            }
            
            .hunt-header h3 {
                font-size: 1.8rem;
                margin-bottom: 1.5rem;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            
            .target-word-display {
                background: rgba(255,255,255,0.9);
                color: #2E7D32;
                padding: 1.5rem;
                border-radius: 20px;
                margin-bottom: 1.5rem;
                display: inline-block;
            }
            
            .word-icon {
                font-size: 3rem;
                margin-bottom: 1rem;
            }
            
            .word-slots {
                display: flex;
                justify-content: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            
            .syllable-slot {
                width: 80px;
                height: 80px;
                background: #f0f0f0;
                border: 3px dashed #4CAF50;
                border-radius: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                font-weight: bold;
                position: relative;
                transition: all 0.3s ease;
            }
            
            .syllable-slot.found {
                background: #4CAF50;
                color: white;
                border-color: #2E7D32;
                transform: scale(1.1);
            }
            
            .syllable-placeholder, .syllable-found {
                transition: opacity 0.3s ease;
            }
            
            .hunt-stats {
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
            }
            
            .forest-scene {
                background: linear-gradient(135deg, #4CAF50, #2E7D32);
                border-radius: 20px;
                min-height: 400px;
                position: relative;
                margin-bottom: 2rem;
                overflow: hidden;
                box-shadow: inset 0 0 50px rgba(0,0,0,0.2);
            }
            
            .forest-element {
                position: absolute;
                cursor: pointer;
                transition: all 0.3s ease;
                z-index: 1;
            }
            
            .forest-element:hover {
                transform: scale(1.2);
                z-index: 2;
            }
            
            .element-icon {
                font-size: 2rem;
                display: block;
                filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.3));
            }
            
            .hidden-syllable {
                position: absolute;
                top: -30px;
                left: 50%;
                transform: translateX(-50%);
                background: #FF6B35;
                color: white;
                padding: 0.3rem 0.6rem;
                border-radius: 10px;
                font-size: 1rem;
                font-weight: bold;
                white-space: nowrap;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                animation: syllableAppear 0.5s ease-out;
            }
            
            @keyframes syllableAppear {
                from {
                    opacity: 0;
                    transform: translateX(-50%) translateY(-10px) scale(0.5);
                }
                to {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0) scale(1);
                }
            }
            
            .forest-element.explored {
                opacity: 0.7;
                transform: scale(0.9);
            }
            
            .forest-element.treasure-found .element-icon {
                animation: treasureFound 1s ease-in-out;
            }
            
            @keyframes treasureFound {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.3); }
            }
            
            .forest-element.distractor-found {
                opacity: 0.5;
            }
            
            .forest-element.empty-found {
                opacity: 0.3;
            }
            
            .forest-element.hint-glow {
                animation: hintGlow 1s ease-in-out infinite;
            }
            
            @keyframes hintGlow {
                0%, 100% { 
                    filter: drop-shadow(0 0 5px #FFD700);
                    transform: scale(1);
                }
                50% { 
                    filter: drop-shadow(0 0 20px #FFD700);
                    transform: scale(1.1);
                }
            }
            
            .word-complete {
                animation: wordComplete 2s ease-in-out;
            }
            
            @keyframes wordComplete {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
            
            .hunt-actions {
                display: flex;
                justify-content: center;
                gap: 1rem;
                flex-wrap: wrap;
            }
            
            @media (max-width: 768px) {
                .forest-scene {
                    min-height: 300px;
                }
                
                .element-icon {
                    font-size: 1.5rem;
                }
                
                .word-icon {
                    font-size: 2.5rem;
                }
                
                .syllable-slot {
                    width: 60px;
                    height: 60px;
                    font-size: 1.2rem;
                }
                
                .hunt-stats {
                    gap: 1rem;
                }
                
                .stat {
                    font-size: 0.9rem;
                    padding: 0.4rem 0.8rem;
                }
            }
            
            @media (max-width: 480px) {
                .hunt-header h3 {
                    font-size: 1.4rem;
                }
                
                .forest-scene {
                    min-height: 250px;
                }
                
                .element-icon {
                    font-size: 1.3rem;
                }
                
                .syllable-slot {
                    width: 50px;
                    height: 50px;
                    font-size: 1rem;
                }
                
                .word-slots {
                    gap: 0.5rem;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
}

// Exporta para uso global
window.TreasureHuntGame = TreasureHuntGame;

