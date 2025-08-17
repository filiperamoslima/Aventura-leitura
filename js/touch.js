// Sistema de Suporte a Toque para Dispositivos Móveis

class TouchManager {
    constructor() {
        this.touchStartTime = 0;
        this.touchStartPos = { x: 0, y: 0 };
        this.longPressTimer = null;
        this.longPressDelay = 500; // 500ms para long press
        this.tapDelay = 300; // 300ms para double tap
        this.lastTap = 0;
        this.init();
    }
    
    init() {
        // Previne zoom duplo toque em iOS
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        
        // Previne menu de contexto em long press
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
        
        // Adiciona classe para dispositivos touch
        if (this.isTouchDevice()) {
            document.body.classList.add('touch-device');
        }
        
        // Melhora a responsividade do toque
        this.addTouchFeedback();
    }
    
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    handleTouchStart(e) {
        this.touchStartTime = Date.now();
        this.touchStartPos = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
        
        // Inicia timer para long press
        this.longPressTimer = setTimeout(() => {
            this.handleLongPress(e);
        }, this.longPressDelay);
        
        // Adiciona feedback visual
        const target = e.target.closest('.memory-card, .forest-element, .game-card, .character, button');
        if (target) {
            target.classList.add('touch-active');
        }
    }
    
    handleTouchMove(e) {
        // Cancela long press se o dedo se mover muito
        const currentPos = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
        
        const distance = Math.sqrt(
            Math.pow(currentPos.x - this.touchStartPos.x, 2) +
            Math.pow(currentPos.y - this.touchStartPos.y, 2)
        );
        
        if (distance > 10) { // 10px de tolerância
            this.cancelLongPress();
        }
    }
    
    handleTouchEnd(e) {
        this.cancelLongPress();
        
        // Remove feedback visual
        const target = e.target.closest('.memory-card, .forest-element, .game-card, .character, button');
        if (target) {
            target.classList.remove('touch-active');
        }
        
        // Verifica se foi um tap rápido
        const touchDuration = Date.now() - this.touchStartTime;
        if (touchDuration < 200) { // Tap rápido
            this.handleQuickTap(e);
        }
        
        // Previne zoom duplo toque em elementos específicos
        const now = Date.now();
        if (now - this.lastTap < this.tapDelay) {
            e.preventDefault();
        }
        this.lastTap = now;
    }
    
    handleLongPress(e) {
        // Implementa ações para long press
        const target = e.target.closest('.memory-card');
        if (target && !target.classList.contains('flipped')) {
            // Mostra dica visual para cartas da memória
            this.showCardHint(target);
        }
        
        // Vibração para feedback tátil
        Utils.vibrate([50, 100, 50]);
    }
    
    handleQuickTap(e) {
        // Adiciona som de clique para taps rápidos
        Audio.playClick();
    }
    
    cancelLongPress() {
        if (this.longPressTimer) {
            clearTimeout(this.longPressTimer);
            this.longPressTimer = null;
        }
    }
    
    showCardHint(card) {
        // Mostra brevemente o conteúdo da carta como dica
        if (card.classList.contains('memory-card') && !card.classList.contains('matched')) {
            card.classList.add('hint-peek');
            setTimeout(() => {
                card.classList.remove('hint-peek');
            }, 1000);
        }
    }
    
    addTouchFeedback() {
        // Adiciona estilos CSS para feedback de toque
        const style = document.createElement('style');
        style.textContent = `
            .touch-device .touch-active {
                transform: scale(0.95);
                opacity: 0.8;
                transition: all 0.1s ease;
            }
            
            .touch-device .memory-card.hint-peek {
                transform: rotateY(180deg);
                transition: transform 0.3s ease;
            }
            
            .touch-device button:active,
            .touch-device .game-card:active,
            .touch-device .character:active {
                transform: scale(0.98);
            }
            
            /* Melhora a área de toque */
            .touch-device .memory-card,
            .touch-device .forest-element,
            .touch-device button {
                position: relative;
            }
            
            .touch-device .memory-card::after,
            .touch-device .forest-element::after {
                content: '';
                position: absolute;
                top: -10px;
                left: -10px;
                right: -10px;
                bottom: -10px;
                z-index: -1;
            }
            
            /* Desabilita seleção de texto em elementos interativos */
            .touch-device .memory-card,
            .touch-device .forest-element,
            .touch-device .game-card,
            .touch-device button {
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
                user-select: none;
                -webkit-tap-highlight-color: transparent;
            }
            
            /* Melhora o scroll em dispositivos touch */
            .touch-device {
                -webkit-overflow-scrolling: touch;
            }
            
            /* Feedback visual melhorado */
            .touch-device .btn-primary:active {
                background: linear-gradient(45deg, #e55a2b, #e0841a);
            }
            
            .touch-device .btn-secondary:active {
                background: #2E7D32;
                color: white;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Método para melhorar a performance em dispositivos móveis
    optimizeForMobile() {
        // Reduz animações em dispositivos com pouca memória
        if (navigator.deviceMemory && navigator.deviceMemory < 4) {
            document.body.classList.add('low-memory-device');
            
            const style = document.createElement('style');
            style.textContent = `
                .low-memory-device * {
                    animation-duration: 0.2s !important;
                    transition-duration: 0.2s !important;
                }
                
                .low-memory-device .memory-card {
                    transition: transform 0.1s ease;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Otimiza imagens para dispositivos móveis
        if (window.innerWidth < 768) {
            const images = document.querySelectorAll('img');
            images.forEach(img => {
                img.loading = 'lazy';
            });
        }
    }
    
    // Adiciona suporte a gestos básicos
    addGestureSupport() {
        let startX, startY, endX, endY;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            
            // Detecta swipe horizontal
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    this.handleSwipeRight();
                } else {
                    this.handleSwipeLeft();
                }
            }
        });
    }
    
    handleSwipeRight() {
        // Implementa ação para swipe direita (ex: voltar)
        const backButton = document.querySelector('.btn-back, #exit-game');
        if (backButton && backButton.style.display !== 'none') {
            backButton.click();
        }
    }
    
    handleSwipeLeft() {
        // Implementa ação para swipe esquerda (ex: próximo)
        // Pode ser usado para navegação entre jogos
    }
}

// Inicializa o gerenciador de toque
const touchManager = new TouchManager();

// Otimiza para mobile quando a página carrega
document.addEventListener('DOMContentLoaded', () => {
    touchManager.optimizeForMobile();
    touchManager.addGestureSupport();
});

// Exporta para uso global
window.TouchManager = touchManager;

