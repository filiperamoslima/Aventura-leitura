// Aplicação principal de navegação e controle

class App {
    constructor() {
        this.currentScreen = 'welcome-screen';
        this.currentGame = null;
        this.gameInstance = null;
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.showScreen('welcome-screen');
        
        // Carrega dados salvos
        Progress.init();
        
        // Configura áudio de boas-vindas
        setTimeout(() => {
            Audio.speak('Bem-vindo à Aventura da Leitura! Escolha seu personagem mágico para começar.');
        }, 1000);
    }
    
    setupEventListeners() {
        // Seleção de personagem
        document.querySelectorAll('.character').forEach(character => {
            character.addEventListener('click', (e) => {
                this.selectCharacter(e.currentTarget);
            });
        });
        
        // Botões principais
        document.getElementById('start-adventure')?.addEventListener('click', () => {
            this.showGameSelection();
        });
        
        document.getElementById('parents-area')?.addEventListener('click', () => {
            this.showParentsArea();
        });
        
        document.getElementById('back-to-welcome')?.addEventListener('click', () => {
            this.showScreen('welcome-screen');
        });
        
        document.getElementById('back-to-main')?.addEventListener('click', () => {
            this.showScreen('welcome-screen');
        });
        
        // Seleção de jogos
        document.querySelectorAll('.game-card').forEach(card => {
            card.addEventListener('click', (e) => {
                this.startGame(e.currentTarget.dataset.game);
            });
        });
        
        // Controles do jogo
        document.getElementById('pause-game')?.addEventListener('click', () => {
            this.pauseGame();
        });
        
        document.getElementById('exit-game')?.addEventListener('click', () => {
            this.exitGame();
        });
        
        // Menu de pausa
        document.getElementById('resume-game')?.addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('restart-game')?.addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('quit-game')?.addEventListener('click', () => {
            this.quitGame();
        });
        
        // Clique fora do modal para fechar
        document.getElementById('pause-menu')?.addEventListener('click', (e) => {
            if (e.target.id === 'pause-menu') {
                this.resumeGame();
            }
        });
        
        // Feedback overlay
        document.getElementById('feedback-overlay')?.addEventListener('click', () => {
            document.getElementById('feedback-overlay').classList.add('hidden');
        });
        
        // Teclas de atalho
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
        
        // Prevenção de contexto menu em dispositivos móveis
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
        
        // Configurações dos pais
        this.setupParentSettings();
    }
    
    setupParentSettings() {
        const difficultyLevel = document.getElementById('difficulty-level');
        if (difficultyLevel) {
            const savedDifficulty = Storage.load('difficultyLevel', 2);
            difficultyLevel.value = savedDifficulty;
            
            difficultyLevel.addEventListener('change', function() {
                Storage.save('difficultyLevel', parseInt(this.value));
            });
        }
    }
    
    selectCharacter(characterElement) {
        // Remove seleção anterior
        document.querySelectorAll('.character').forEach(char => {
            char.classList.remove('selected');
        });
        
        // Adiciona seleção atual
        characterElement.classList.add('selected');
        
        // Salva personagem selecionado
        const character = characterElement.dataset.character;
        Progress.setCharacter(character);
        
        // Habilita botão de começar
        document.getElementById('start-adventure').disabled = false;
        
        // Feedback sonoro
        Audio.play('click');
        
        // Feedback visual
        Animation.bounce(characterElement);
        
        // Fala o nome do personagem
        const characterNames = {
            owl: 'Coruja Sábia',
            fox: 'Raposa Esperta',
            rabbit: 'Coelho Curioso'
        };
        
        Audio.speak(`Você escolheu ${characterNames[character]}! Que ótima escolha!`);
    }
    
    showScreen(screenId) {
        // Esconde todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Mostra a tela solicitada
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenId;
        }
        
        // Atualiza dados se necessário
        if (screenId === 'game-selection' || screenId === 'parents-screen') {
            Progress.updateDisplay();
        }
    }
    
    showGameSelection() {
        this.showScreen('game-selection');
        
        // Reproduz áudio de instruções
        setTimeout(() => {
            Audio.speak('Escolha um jogo para começar sua aventura de aprendizado!');
        }, 500);
        
        // Anima os cards dos jogos
        setTimeout(() => {
            document.querySelectorAll('.game-card').forEach((card, index) => {
                setTimeout(() => {
                    Animation.fadeIn(card, 300);
                }, index * 100);
            });
        }, 300);
    }
    
    showParentsArea() {
        this.showScreen('parents-screen');
        Progress.updateDisplay();
    }
    
    startGame(gameType) {
        this.currentGame = gameType;
        this.showScreen('game-screen');
        
        // Atualiza título do jogo
        const gameTitle = document.getElementById('current-game-title');
        const gameTitles = {
            'memory': 'Jogo da Memória',
            'treasure-hunt': 'Caça ao Tesouro',
            'word-builder': 'Construtor de Palavras',
            'tracing': 'Traçar Letras',
            'rhymes': 'Rimas Mágicas',
            'storytelling': 'Histórias Interativas',
            'syllable-claps': 'Palmas das Sílabas',
            'themed-words': 'Mundo dos Animais'
        };
        
        if (gameTitle) {
            gameTitle.textContent = gameTitles[gameType] || 'Jogo';
        }
        
        // Inicia timer
        Timer.start();
        
        // Carrega o jogo específico
        this.loadGame(gameType);
        
        // Feedback sonoro
        Audio.play('click');
        Audio.speak(`Iniciando ${gameTitles[gameType]}. Boa sorte!`);
    }
    
    loadGame(gameType) {
        const gameContent = document.getElementById('game-content');
        if (!gameContent) return;
        
        // Carrega o jogo específico
        switch (gameType) {
            case 'memory':
                this.loadMemoryGame(gameContent);
                Audio.playMemoryInstructions();
                break;
            case 'treasure-hunt':
                this.loadTreasureHuntGame(gameContent);
                Audio.playTreasureInstructions();
                break;
            case 'word-builder':
                this.loadWordBuilderGame(gameContent);
                Audio.speak('Vamos construir palavras! Arraste as sílabas para formar palavras completas.');
                break;
            case 'tracing':
                this.loadTracingGame(gameContent);
                Audio.speak('Hora de treinar a escrita! Trace as letras seguindo o caminho pontilhado.');
                break;
            case 'rhymes':
                this.loadRhymesGame(gameContent);
                Audio.speak('Vamos brincar com rimas! Encontre as palavras que rimam entre si.');
                break;
            case 'storytelling':
                this.loadStorytellingGame(gameContent);
                Audio.speak('Que tal criar uma história? Complete a narrativa com as palavras certas.');
                break;
            case 'syllable-claps':
                this.loadSyllableClapsGame(gameContent);
                Audio.speak('Vamos bater palmas! Conte as sílabas de cada palavra batendo palmas.');
                break;
            case 'themed-words':
                this.loadThemedWordsGame(gameContent);
                Audio.speak('Explore o mundo dos animais! Descubra palavras sobre seus bichinhos favoritos.');
                break;
            default:
                this.loadDefaultGame(gameContent);
        }
    }
    
    loadDefaultGame(container) {
        container.innerHTML = `
            <div class="game-placeholder">
                <h2>🎮 Jogo em Desenvolvimento</h2>
                <p>Este jogo está sendo preparado para você!</p>
                <p>Em breve teremos mais aventuras incríveis!</p>
                <button class="btn-primary" onclick="app.exitGame()">Voltar aos Jogos</button>
            </div>
        `;
        
        container.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            color: white;
        `;
    }
    
    // Jogos implementados
    loadMemoryGame(container) {
        const difficulty = Storage.load('difficultyLevel', 2);
        this.gameInstance = new MemoryGame(container, difficulty);
    }
    
    loadTreasureHuntGame(container) {
        const difficulty = Storage.load('difficultyLevel', 2);
        this.gameInstance = new TreasureHuntGame(container, difficulty);
    }
    
    loadWordBuilderGame(container) {
        const words = [
            { word: 'GATO', syllables: ['GA', 'TO'] },
            { word: 'CASA', syllables: ['CA', 'SA'] },
            { word: 'BOLA', syllables: ['BO', 'LA'] },
            { word: 'PATO', syllables: ['PA', 'TO'] }
        ];
        
        const currentWord = Utils.getRandomElement(words);
        const shuffledSyllables = Utils.shuffleArray([...currentWord.syllables, 'ME', 'LI', 'RO']);
        
        container.innerHTML = `
            <div class="word-builder-game">
                <h3>Monte a palavra para ver o animal aparecer!</h3>
                <div class="target-word">
                    <div class="word-slots">
                        ${currentWord.syllables.map((_, index) => `
                            <div class="word-slot" data-position="${index}"></div>
                        `).join('')}
                    </div>
                </div>
                <div class="syllable-bank">
                    ${shuffledSyllables.map(syllable => `
                        <div class="syllable-tile" draggable="true" data-syllable="${syllable}">
                            ${syllable}
                        </div>
                    `).join('')}
                </div>
                <div class="word-result">
                    <div id="animal-display" class="animal-display hidden">
                        <div class="animal-icon">${this.getAnimalIcon(currentWord.word)}</div>
                        <div class="animal-name">${currentWord.word}</div>
                    </div>
                </div>
            </div>
        `;
        
        this.initWordBuilderGame(currentWord);
    }
    
    getAnimalIcon(word) {
        const icons = {
            'GATO': '🐱',
            'CASA': '🏠',
            'BOLA': '⚽',
            'PATO': '🦆'
        };
        return icons[word] || '🎯';
    }
    
    initWordBuilderGame(targetWord) {
        let currentSyllables = [];
        
        // Drag and drop functionality
        const syllableTiles = document.querySelectorAll('.syllable-tile');
        const wordSlots = document.querySelectorAll('.word-slot');
        
        syllableTiles.forEach(tile => {
            tile.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', e.target.dataset.syllable);
                e.target.style.opacity = '0.5';
            });
            
            tile.addEventListener('dragend', (e) => {
                e.target.style.opacity = '1';
            });
            
            // Touch support
            tile.addEventListener('click', () => {
                const emptySLot = document.querySelector('.word-slot:empty');
                if (emptySLot && !tile.classList.contains('used')) {
                    this.placeSyllable(tile.dataset.syllable, emptySLot, tile);
                    this.checkWordCompletion(targetWord);
                }
            });
        });
        
        wordSlots.forEach(slot => {
            slot.addEventListener('dragover', (e) => {
                e.preventDefault();
                slot.classList.add('drag-over');
            });
            
            slot.addEventListener('dragleave', () => {
                slot.classList.remove('drag-over');
            });
            
            slot.addEventListener('drop', (e) => {
                e.preventDefault();
                const syllable = e.dataTransfer.getData('text/plain');
                const tile = document.querySelector(`[data-syllable="${syllable}"]`);
                
                if (slot.textContent === '') {
                    this.placeSyllable(syllable, slot, tile);
                    this.checkWordCompletion(targetWord);
                }
                
                slot.classList.remove('drag-over');
            });
            
            // Click to remove syllable
            slot.addEventListener('click', () => {
                if (slot.textContent) {
                    const syllable = slot.textContent;
                    const tile = document.querySelector(`[data-syllable="${syllable}"].used`);
                    if (tile) {
                        tile.classList.remove('used');
                        slot.textContent = '';
                        slot.dataset.syllable = '';
                    }
                }
            });
        });
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .word-builder-game { text-align: center; color: white; padding: 2rem; }
            .word-builder-game h3 { margin-bottom: 2rem; font-size: 1.8rem; }
            .target-word { margin-bottom: 3rem; }
            .word-slots { display: flex; justify-content: center; gap: 1rem; }
            .word-slot { 
                width: 80px; height: 80px; 
                background: rgba(255,255,255,0.9); 
                border: 3px dashed #4CAF50; 
                border-radius: 10px; 
                display: flex; align-items: center; justify-content: center; 
                font-size: 1.8rem; font-weight: bold; color: #2E7D32;
                transition: all 0.3s ease;
            }
            .word-slot.drag-over { border-color: #FF6B35; background: rgba(255,107,53,0.2); }
            .syllable-bank { 
                display: flex; justify-content: center; gap: 1rem; 
                flex-wrap: wrap; margin-bottom: 3rem; 
            }
            .syllable-tile { 
                padding: 1rem 1.5rem; background: #FF6B35; color: white; 
                border-radius: 10px; cursor: pointer; font-size: 1.5rem; font-weight: bold;
                transition: all 0.3s ease; user-select: none;
            }
            .syllable-tile:hover { transform: translateY(-3px); box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
            .syllable-tile.used { opacity: 0.5; pointer-events: none; }
            .animal-display { 
                background: rgba(255,255,255,0.9); 
                padding: 2rem; border-radius: 20px; 
                display: inline-block; transition: all 0.5s ease;
            }
            .animal-display.hidden { opacity: 0; transform: scale(0.5); }
            .animal-icon { font-size: 4rem; margin-bottom: 1rem; }
            .animal-name { font-size: 2rem; font-weight: bold; color: #2E7D32; }
            @media (max-width: 768px) {
                .word-slot { width: 60px; height: 60px; font-size: 1.4rem; }
                .syllable-tile { padding: 0.8rem 1.2rem; font-size: 1.3rem; }
            }
        `;
        document.head.appendChild(style);
    }
    
    placeSyllable(syllable, slot, tile) {
        slot.textContent = syllable;
        slot.dataset.syllable = syllable;
        tile.classList.add('used');
        Audio.play('click');
    }
    
    checkWordCompletion(targetWord) {
        const slots = document.querySelectorAll('.word-slot');
        const currentWord = Array.from(slots).map(slot => slot.textContent).join('');
        
        if (currentWord === targetWord.word) {
            // Palavra completada!
            const animalDisplay = document.getElementById('animal-display');
            animalDisplay.classList.remove('hidden');
            
            Feedback.showSuccess(`Parabéns! Você formou a palavra ${targetWord.word}!`);
            Progress.addPoints(25);
            Audio.speak(`Muito bem! Você formou a palavra ${targetWord.word}!`);
            
            setTimeout(() => {
                this.completeGame();
            }, 3000);
        }
    }
    
    loadSyllableClapsGame(container) {
        const words = [
            { word: 'GATO', syllables: ['GA', 'TO'], claps: 2 },
            { word: 'BORBOLETA', syllables: ['BOR', 'BO', 'LE', 'TA'], claps: 4 },
            { word: 'CASA', syllables: ['CA', 'SA'], claps: 2 },
            { word: 'ELEFANTE', syllables: ['E', 'LE', 'FAN', 'TE'], claps: 4 }
        ];
        
        const currentWord = Utils.getRandomElement(words);
        
        container.innerHTML = `
            <div class="syllable-claps-game">
                <h3>Bata palmas para cada sílaba da palavra!</h3>
                <div class="word-display">
                    <div class="word-image">${this.getAnimalIcon(currentWord.word)}</div>
                    <div class="word-text">${currentWord.word}</div>
                </div>
                <div class="clap-area">
                    <div class="clap-button" id="clap-button">
                        <div class="hand-icon">👏</div>
                        <div class="clap-text">Bater Palmas</div>
                    </div>
                </div>
                <div class="syllable-display">
                    <div class="syllables-shown">
                        ${currentWord.syllables.map((syllable, index) => `
                            <span class="syllable-part" data-index="${index}">${syllable}</span>
                        `).join(' - ')}
                    </div>
                </div>
                <div class="clap-counter">
                    Palmas: <span id="clap-count">0</span> / ${currentWord.claps}
                </div>
            </div>
        `;
        
        this.initSyllableClapsGame(currentWord);
    }
    
    initSyllableClapsGame(targetWord) {
        let clapCount = 0;
        const clapButton = document.getElementById('clap-button');
        const clapCountDisplay = document.getElementById('clap-count');
        const syllableParts = document.querySelectorAll('.syllable-part');
        
        clapButton.addEventListener('click', () => {
            if (clapCount < targetWord.claps) {
                clapCount++;
                clapCountDisplay.textContent = clapCount;
                
                // Destaca a sílaba atual
                if (syllableParts[clapCount - 1]) {
                    syllableParts[clapCount - 1].classList.add('highlighted');
                }
                
                // Animação da palma
                Animation.bounce(clapButton);
                Audio.play('click');
                
                // Fala a sílaba
                if (targetWord.syllables[clapCount - 1]) {
                    Audio.speak(targetWord.syllables[clapCount - 1]);
                }
                
                // Vibração em dispositivos móveis
                Utils.vibrate([50]);
                
                if (clapCount === targetWord.claps) {
                    setTimeout(() => {
                        Feedback.showSuccess(`Perfeito! A palavra ${targetWord.word} tem ${targetWord.claps} sílabas!`);
                        Progress.addPoints(20);
                        
                        setTimeout(() => {
                            this.completeGame();
                        }, 2000);
                    }, 500);
                }
            }
        });
        
        // Adiciona estilos
        const style = document.createElement('style');
        style.textContent = `
            .syllable-claps-game { text-align: center; color: white; padding: 2rem; }
            .syllable-claps-game h3 { margin-bottom: 2rem; font-size: 1.8rem; }
            .word-display { margin-bottom: 3rem; }
            .word-image { font-size: 5rem; margin-bottom: 1rem; }
            .word-text { font-size: 2.5rem; font-weight: bold; }
            .clap-area { margin: 3rem 0; }
            .clap-button { 
                background: #FF6B35; color: white; 
                border-radius: 50%; width: 150px; height: 150px; 
                display: inline-flex; flex-direction: column; 
                align-items: center; justify-content: center; 
                cursor: pointer; transition: all 0.3s ease;
                box-shadow: 0 5px 20px rgba(255,107,53,0.4);
            }
            .clap-button:hover { transform: scale(1.1); }
            .hand-icon { font-size: 3rem; }
            .clap-text { font-size: 1rem; font-weight: bold; margin-top: 0.5rem; }
            .syllable-display { margin: 2rem 0; }
            .syllables-shown { 
                font-size: 2rem; font-weight: bold; 
                background: rgba(255,255,255,0.9); 
                color: #2E7D32; padding: 1rem 2rem; 
                border-radius: 15px; display: inline-block;
            }
            .syllable-part { transition: all 0.3s ease; }
            .syllable-part.highlighted { 
                background: #FF6B35; color: white; 
                padding: 0.2rem 0.5rem; border-radius: 5px; 
            }
            .clap-counter { font-size: 1.5rem; font-weight: bold; }
            @media (max-width: 768px) {
                .clap-button { width: 120px; height: 120px; }
                .hand-icon { font-size: 2.5rem; }
                .word-text { font-size: 2rem; }
                .syllables-shown { font-size: 1.5rem; }
            }
        `;
        document.head.appendChild(style);
    }
    
    completeGame() {
        const timeSpent = Timer.stop();
        Progress.recordGamePlayed(this.currentGame, 100, timeSpent);
        
        setTimeout(() => {
            this.showGameSelection();
        }, 2000);
    }
    
    pauseGame() {
        Timer.pause();
        document.getElementById('pause-menu').classList.remove('hidden');
        Audio.play('click');
    }
    
    resumeGame() {
        Timer.resume();
        document.getElementById('pause-menu').classList.add('hidden');
        Audio.play('click');
    }
    
    restartGame() {
        document.getElementById('pause-menu').classList.add('hidden');
        Timer.stop();
        this.loadGame(this.currentGame);
        Timer.start();
        Audio.play('click');
    }
    
    quitGame() {
        this.exitGame();
    }
    
    exitGame() {
        const timeSpent = Timer.stop();
        if (timeSpent > 10) { // Só registra se jogou por mais de 10 segundos
            Progress.recordGamePlayed(this.currentGame, 0, timeSpent);
        }
        
        document.getElementById('pause-menu').classList.add('hidden');
        this.showGameSelection();
        Audio.play('click');
    }
    
    handleKeyPress(e) {
        switch (e.key) {
            case 'Escape':
                if (this.currentScreen === 'game-screen') {
                    this.pauseGame();
                }
                break;
            case ' ':
                if (this.currentScreen === 'game-screen' && this.currentGame === 'syllable-claps') {
                    e.preventDefault();
                    document.getElementById('clap-button')?.click();
                }
                break;
        }
    }
}

// Inicializa a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});

// Previne zoom em dispositivos móveis
document.addEventListener('touchstart', function(e) {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
});

let lastTouchEnd = 0;
document.addEventListener('touchend', function(e) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

