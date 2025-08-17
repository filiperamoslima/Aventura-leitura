// Sistema de Áudio da Aplicação

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = new Map();
        this.volume = 0.7;
        this.speechEnabled = true;
        this.soundEnabled = true;
        this.currentSpeech = null;
        this.init();
    }
    
    async init() {
        try {
            // Inicializa o contexto de áudio
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Carrega os áudios principais
            await this.loadAudioFiles();
            
            console.log('Sistema de áudio inicializado com sucesso');
        } catch (error) {
            console.warn('Erro ao inicializar sistema de áudio:', error);
        }
    }
    
    async loadAudioFiles() {
        const audioFiles = {
            welcome: 'assets/audio/welcome.wav',
            success1: 'assets/audio/success_1.wav',
            success2: 'assets/audio/success_2.wav',
            encouragement1: 'assets/audio/encouragement_1.wav',
            memoryInstructions: 'assets/audio/memory_instructions.wav',
            treasureInstructions: 'assets/audio/treasure_instructions.wav',
            gameComplete: 'assets/audio/game_complete.wav'
        };
        
        for (const [key, path] of Object.entries(audioFiles)) {
            try {
                const audio = new Audio(path);
                audio.volume = this.volume;
                audio.preload = 'auto';
                this.sounds.set(key, audio);
            } catch (error) {
                console.warn(`Erro ao carregar áudio ${key}:`, error);
            }
        }
    }
    
    play(soundKey, options = {}) {
        if (!this.soundEnabled) return;
        
        const sound = this.sounds.get(soundKey);
        if (!sound) {
            console.warn(`Som não encontrado: ${soundKey}`);
            return;
        }
        
        try {
            sound.currentTime = 0;
            sound.volume = options.volume || this.volume;
            
            const playPromise = sound.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn('Erro ao reproduzir áudio:', error);
                });
            }
        } catch (error) {
            console.warn('Erro ao reproduzir áudio:', error);
        }
    }
    
    speak(text, options = {}) {
        if (!this.speechEnabled) return;
        
        // Para qualquer fala anterior
        this.stopSpeech();
        
        try {
            // Usa Web Speech API se disponível
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'pt-BR';
                utterance.rate = options.rate || 0.9;
                utterance.pitch = options.pitch || 1;
                utterance.volume = options.volume || this.volume;
                
                // Tenta usar uma voz masculina em português
                const voices = speechSynthesis.getVoices();
                const maleVoice = voices.find(voice => 
                    voice.lang.includes('pt') && 
                    (voice.name.toLowerCase().includes('male') || 
                     voice.name.toLowerCase().includes('masculin') ||
                     voice.name.toLowerCase().includes('homem'))
                );
                
                if (maleVoice) {
                    utterance.voice = maleVoice;
                } else {
                    // Fallback para qualquer voz em português
                    const ptVoice = voices.find(voice => voice.lang.includes('pt'));
                    if (ptVoice) utterance.voice = ptVoice;
                }
                
                this.currentSpeech = utterance;
                speechSynthesis.speak(utterance);
            } else {
                console.warn('Web Speech API não suportada');
            }
        } catch (error) {
            console.warn('Erro ao usar síntese de voz:', error);
        }
    }
    
    stopSpeech() {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }
        this.currentSpeech = null;
    }
    
    playSuccess() {
        const successSounds = ['success1', 'success2'];
        const randomSound = successSounds[Math.floor(Math.random() * successSounds.length)];
        this.play(randomSound);
    }
    
    playEncouragement() {
        this.play('encouragement1');
    }
    
    playWelcome() {
        this.play('welcome');
    }
    
    playGameComplete() {
        this.play('gameComplete');
    }
    
    playMemoryInstructions() {
        this.play('memoryInstructions');
    }
    
    playTreasureInstructions() {
        this.play('treasureInstructions');
    }
    
    // Sons sintéticos para interações
    playClick() {
        if (!this.soundEnabled) return;
        this.playTone(800, 0.1, 'sine');
    }
    
    playHover() {
        if (!this.soundEnabled) return;
        this.playTone(600, 0.05, 'sine');
    }
    
    playError() {
        if (!this.soundEnabled) return;
        this.playTone(300, 0.3, 'sawtooth');
    }
    
    playTone(frequency, duration, type = 'sine') {
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (error) {
            console.warn('Erro ao reproduzir tom:', error);
        }
    }
    
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        
        // Atualiza volume de todos os sons carregados
        for (const sound of this.sounds.values()) {
            sound.volume = this.volume;
        }
        
        // Salva a preferência
        localStorage.setItem('audioVolume', this.volume.toString());
    }
    
    setSpeechEnabled(enabled) {
        this.speechEnabled = enabled;
        if (!enabled) {
            this.stopSpeech();
        }
        localStorage.setItem('speechEnabled', enabled.toString());
    }
    
    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
        localStorage.setItem('soundEnabled', enabled.toString());
    }
    
    loadSettings() {
        const savedVolume = localStorage.getItem('audioVolume');
        if (savedVolume) {
            this.setVolume(parseFloat(savedVolume));
        }
        
        const savedSpeech = localStorage.getItem('speechEnabled');
        if (savedSpeech !== null) {
            this.speechEnabled = savedSpeech === 'true';
        }
        
        const savedSound = localStorage.getItem('soundEnabled');
        if (savedSound !== null) {
            this.soundEnabled = savedSound === 'true';
        }
    }
    
    // Método para ativar o contexto de áudio após interação do usuário
    async resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                console.log('Contexto de áudio reativado');
            } catch (error) {
                console.warn('Erro ao reativar contexto de áudio:', error);
            }
        }
    }
}

// Instância global do gerenciador de áudio
const Audio = new AudioManager();

// Ativa o contexto de áudio na primeira interação
document.addEventListener('click', () => {
    Audio.resumeAudioContext();
}, { once: true });

// Carrega configurações salvas
document.addEventListener('DOMContentLoaded', () => {
    Audio.loadSettings();
});

// Exporta para uso global
window.Audio = Audio;

