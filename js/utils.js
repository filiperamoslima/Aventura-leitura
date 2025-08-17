// Utilitários para a aplicação de alfabetização

// Configurações globais
const CONFIG = {
    AUDIO_ENABLED: true,
    VOLUME: 0.7,
    FEEDBACK_DURATION: 2000,
    TIMER_ENABLED: true
};

// Sistema de armazenamento local
const Storage = {
    save: function(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.warn('Não foi possível salvar no localStorage:', e);
        }
    },
    
    load: function(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.warn('Não foi possível carregar do localStorage:', e);
            return defaultValue;
        }
    },
    
    remove: function(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn('Não foi possível remover do localStorage:', e);
        }
    }
};

// Sistema de pontuação e progresso
const Progress = {
    data: {
        points: 0,
        level: 1,
        gamesPlayed: 0,
        timePlayed: 0,
        selectedCharacter: 'owl',
        achievements: [],
        gameStats: {}
    },
    
    init: function() {
        const saved = Storage.load('gameProgress');
        if (saved) {
            this.data = { ...this.data, ...saved };
        }
        this.updateDisplay();
    },
    
    save: function() {
        Storage.save('gameProgress', this.data);
    },
    
    addPoints: function(points) {
        this.data.points += points;
        this.checkLevelUp();
        this.updateDisplay();
        this.save();
    },
    
    checkLevelUp: function() {
        const newLevel = Math.floor(this.data.points / 100) + 1;
        if (newLevel > this.data.level) {
            this.data.level = newLevel;
            this.showLevelUpFeedback();
        }
    },
    
    showLevelUpFeedback: function() {
        Feedback.show('🎉', `Parabéns! Você subiu para o nível ${this.data.level}!`, 'success');
        Audio.play('levelup');
    },
    
    updateDisplay: function() {
        const pointsElements = document.querySelectorAll('#player-points, #game-points, #total-points');
        const levelElements = document.querySelectorAll('#player-level, #current-level');
        
        pointsElements.forEach(el => {
            if (el) el.textContent = this.data.points;
        });
        
        levelElements.forEach(el => {
            if (el) el.textContent = this.data.level;
        });
        
        const gamesPlayedEl = document.getElementById('games-played');
        if (gamesPlayedEl) gamesPlayedEl.textContent = this.data.gamesPlayed;
        
        const timePlayedEl = document.getElementById('time-played');
        if (timePlayedEl) timePlayedEl.textContent = Math.floor(this.data.timePlayed / 60) + 'min';
        
        const characterEl = document.getElementById('selected-character');
        if (characterEl) {
            const characterIcons = { owl: '🦉', fox: '🦊', rabbit: '🐰' };
            characterEl.textContent = characterIcons[this.data.selectedCharacter] || '🦉';
        }
    },
    
    setCharacter: function(character) {
        this.data.selectedCharacter = character;
        this.updateDisplay();
        this.save();
    },
    
    recordGamePlayed: function(gameName, score, timeSpent) {
        this.data.gamesPlayed++;
        this.data.timePlayed += timeSpent;
        
        if (!this.data.gameStats[gameName]) {
            this.data.gameStats[gameName] = {
                played: 0,
                bestScore: 0,
                totalTime: 0
            };
        }
        
        const gameStats = this.data.gameStats[gameName];
        gameStats.played++;
        gameStats.totalTime += timeSpent;
        if (score > gameStats.bestScore) {
            gameStats.bestScore = score;
        }
        
        this.updateDisplay();
        this.save();
    }
};

// Sistema de áudio
const Audio = {
    sounds: {},
    enabled: true,
    volume: 0.7,
    
    init: function() {
        this.enabled = Storage.load('audioEnabled', true);
        this.volume = Storage.load('audioVolume', 0.7);
        this.preloadSounds();
    },
    
    preloadSounds: function() {
        // Sons básicos usando Web Audio API ou síntese
        this.createSound('success', 'C4', 0.2);
        this.createSound('error', 'F3', 0.3);
        this.createSound('click', 'G4', 0.1);
        this.createSound('levelup', 'C5', 0.5);
    },
    
    createSound: function(name, note, duration) {
        // Cria sons sintéticos simples
        this.sounds[name] = {
            note: note,
            duration: duration
        };
    },
    
    play: function(soundName) {
        if (!this.enabled || !this.sounds[soundName]) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            const frequency = this.noteToFrequency(this.sounds[soundName].note);
            oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + this.sounds[soundName].duration);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + this.sounds[soundName].duration);
        } catch (e) {
            console.warn('Não foi possível reproduzir o som:', e);
        }
    },
    
    noteToFrequency: function(note) {
        const notes = {
            'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
            'A3': 220.00, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
            'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
        };
        return notes[note] || 261.63;
    },
    
    setVolume: function(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Storage.save('audioVolume', this.volume);
    },
    
    setEnabled: function(enabled) {
        this.enabled = enabled;
        Storage.save('audioEnabled', enabled);
    },
    
    speak: function(text) {
        if (!this.enabled || !window.speechSynthesis) return;
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.volume = this.volume;
        utterance.rate = 0.8;
        utterance.pitch = 1.2;
        
        window.speechSynthesis.speak(utterance);
    }
};

// Sistema de feedback visual
const Feedback = {
    show: function(icon, message, type = 'success', duration = 2000) {
        const overlay = document.getElementById('feedback-overlay');
        const iconEl = document.getElementById('feedback-icon');
        const messageEl = document.getElementById('feedback-message');
        
        if (!overlay || !iconEl || !messageEl) return;
        
        iconEl.textContent = icon;
        messageEl.textContent = message;
        
        overlay.classList.remove('hidden');
        
        // Reproduz som baseado no tipo
        if (type === 'success') {
            Audio.play('success');
        } else if (type === 'error') {
            Audio.play('error');
        }
        
        // Fala a mensagem
        Audio.speak(message);
        
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, duration);
    },
    
    showSuccess: function(message) {
        const successIcons = ['🎉', '⭐', '🌟', '👏', '🎊'];
        const icon = successIcons[Math.floor(Math.random() * successIcons.length)];
        this.show(icon, message, 'success');
    },
    
    showError: function(message) {
        const errorIcons = ['😊', '🤔', '💭', '🌈'];
        const icon = errorIcons[Math.floor(Math.random() * errorIcons.length)];
        this.show(icon, message, 'error');
    }
};

// Sistema de timer
const Timer = {
    startTime: null,
    elapsed: 0,
    interval: null,
    
    start: function() {
        this.startTime = Date.now();
        this.elapsed = 0;
        this.updateDisplay();
        
        this.interval = setInterval(() => {
            this.elapsed = Date.now() - this.startTime;
            this.updateDisplay();
        }, 1000);
    },
    
    stop: function() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        return Math.floor(this.elapsed / 1000);
    },
    
    pause: function() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    },
    
    resume: function() {
        if (!this.interval && this.startTime) {
            this.startTime = Date.now() - this.elapsed;
            this.interval = setInterval(() => {
                this.elapsed = Date.now() - this.startTime;
                this.updateDisplay();
            }, 1000);
        }
    },
    
    updateDisplay: function() {
        const timerEl = document.getElementById('game-timer');
        if (timerEl) {
            const seconds = Math.floor(this.elapsed / 1000);
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            timerEl.textContent = `⏱️ ${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
        }
    }
};

// Utilitários de animação
const Animation = {
    fadeIn: function(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start = null;
        function animate(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            
            element.style.opacity = Math.min(progress / duration, 1);
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    fadeOut: function(element, duration = 300) {
        let start = null;
        const initialOpacity = parseFloat(getComputedStyle(element).opacity);
        
        function animate(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            
            element.style.opacity = initialOpacity * (1 - progress / duration);
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    bounce: function(element) {
        element.style.animation = 'bounce 0.6s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 600);
    },
    
    shake: function(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }
};

// Adiciona animações CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Utilitários de validação e formatação
const Utils = {
    shuffleArray: function(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },
    
    getRandomElement: function(array) {
        return array[Math.floor(Math.random() * array.length)];
    },
    
    formatTime: function(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    },
    
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    isMobile: function() {
        return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },
    
    vibrate: function(pattern = [100]) {
        if (navigator.vibrate && this.isMobile()) {
            navigator.vibrate(pattern);
        }
    }
};

// Inicialização dos sistemas
document.addEventListener('DOMContentLoaded', function() {
    Progress.init();
    Audio.init();
    
    // Configuração do controle de volume
    const volumeControl = document.getElementById('volume-control');
    const volumeValue = document.getElementById('volume-value');
    
    if (volumeControl && volumeValue) {
        volumeControl.value = Audio.volume * 100;
        volumeValue.textContent = Math.round(Audio.volume * 100) + '%';
        
        volumeControl.addEventListener('input', function() {
            const volume = this.value / 100;
            Audio.setVolume(volume);
            volumeValue.textContent = this.value + '%';
        });
    }
    
    // Configuração das instruções em áudio
    const audioInstructions = document.getElementById('audio-instructions');
    if (audioInstructions) {
        audioInstructions.checked = Audio.enabled;
        audioInstructions.addEventListener('change', function() {
            Audio.setEnabled(this.checked);
        });
    }
});

// Exporta para uso global
window.CONFIG = CONFIG;
window.Storage = Storage;
window.Progress = Progress;
window.Audio = Audio;
window.Feedback = Feedback;
window.Timer = Timer;
window.Animation = Animation;
window.Utils = Utils;

