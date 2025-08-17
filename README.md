# Aplicação Web de Alfabetização Infantil

## Estrutura do Projeto

```
web_app/
├── index.html                  # Página inicial e navegação principal
├── game.html                   # Página genérica para os jogos
├── parents.html                # Página para monitoramento dos pais
├── css/
│   └── style.css               # Estilos globais da aplicação
├── js/
│   ├── main.js                 # Lógica principal da aplicação e navegação
│   ├── game_memory.js          # Lógica do Jogo da Memória
│   ├── game_treasure_hunt.js   # Lógica do Caça ao Tesouro
│   ├── game_word_builder.js    # Lógica do Construtor de Palavras
│   ├── game_tracing.js         # Lógica do Traçar Letras
│   ├── game_rhymes.js          # Lógica do Jogo de Rimas
│   ├── game_storytelling.js    # Lógica da Contação de Histórias
│   ├── game_syllable_claps.js  # Lógica da Separação de Sílabas
│   ├── game_themed_words.js    # Lógica da Exploração de Palavras Temáticas
│   └── utils.js                # Funções utilitárias (áudio, animações, etc.)
├── assets/
│   ├── images/                 # Imagens do cenário, personagens, elementos dos jogos
│   └── audio/                  # Áudios de instruções, feedback, sons dos jogos
└── data/
    └── words.json              # Dados de sílabas, palavras, rimas, frases
```

## Páginas Principais

### `index.html` (Página Inicial)
- Boas-vindas e introdução ao mundo mágico.
- Botões para iniciar o jogo e acessar a área dos pais.
- Seleção de personagens/avatares (se aplicável).

### `game.html` (Página Genérica de Jogo)
- Carrega dinamicamente o jogo selecionado.
- Interface de jogo (cenário, elementos interativos).
- Exibição de pontos, nível, timer (se aplicável).
- Feedback visual e sonoro para acertos e erros.
- Botão de pausa/menu.

### `parents.html` (Área dos Pais)
- Login simples (opcional, para persistência de dados).
- Visualização do progresso da criança (pontos, níveis desbloqueados, jogos concluídos).
- Opções para ajustar configurações (volume, dificuldade inicial).
- Informações sobre a aplicação e dicas para os pais.

## Funcionalidades Principais dos Jogos

### 1. Jogo da Memória com Sílabas e Palavras
- **Objetivo:** Parear sílabas que formam palavras ou palavras idênticas.
- **Mecânica:** Cartas virtuais viradas para baixo. Clique para revelar. Se as cartas formarem um par, elas desaparecem e a palavra é falada.
- **Progressão:** Aumenta o número de cartas e a complexidade das sílabas/palavras.

### 2. Caça ao Tesouro de Letras e Sílabas
- **Objetivo:** Encontrar letras/sílabas escondidas no cenário para formar uma palavra.
- **Mecânica:** Cenário interativo com elementos clicáveis. Ao clicar, revela uma letra/sílaba. A criança arrasta para uma área de formação de palavras.
- **Progressão:** Palavras mais longas e sílabas mais complexas.

### 3. Construção de Palavras com Drag-and-Drop
- **Objetivo:** Montar palavras arrastando sílabas para a ordem correta.
- **Mecânica:** Sílabas disponíveis em uma barra inferior. A criança arrasta e solta na área de construção. Animação ao formar a palavra (ex: animal aparece).
- **Progressão:** Palavras com mais sílabas e sílabas mais difíceis.

### 4. Atividades Sensoriais Digitais (Traçar Letras/Sílabas)
- **Objetivo:** Praticar a escrita de letras e sílabas.
- **Mecânica:** Letras/sílabas pontilhadas na tela. A criança usa o mouse/toque para traçar. Efeitos visuais coloridos e feedback sonoro.
- **Progressão:** Letras maiúsculas/minúsculas, sílabas simples/complexas.

### 5. Jogos Físicos Adaptados (Amarelinha Virtual)
- **Objetivo:** Formar palavras clicando em sílabas em sequência.
- **Mecânica:** Sílabas dispostas como casas de amarelinha. A criança clica na ordem correta para formar a palavra. Feedback visual de "pulo".
- **Progressão:** Palavras mais longas, sílabas mais variadas.

### 6. Trabalho com Rimas e Sons
- **Objetivo:** Identificar e completar palavras que rimam.
- **Mecânica:** Áudio de palavras. A criança escolhe entre opções qual palavra rima ou arrasta sílabas para completar uma palavra rimada.
- **Progressão:** Rimas mais sutis, maior vocabulário.

### 7. Contação de Histórias Interativas
- **Objetivo:** Avançar na narrativa formando palavras.
- **Mecânica:** História com lacunas. A criança forma a palavra que falta para continuar a história. Possibilidade de criar finais personalizados.
- **Progressão:** Histórias mais longas, palavras mais complexas.

### 8. Separação de Sílabas Lúdica
- **Objetivo:** Aprender a separar palavras em sílabas.
- **Mecânica:** Palavra exibida. A criança "bate palmas" virtualmente (clica) para cada sílaba. Feedback visual (dedos animados, destaque da sílaba).
- **Progressão:** Palavras com mais sílabas, dígrafos, encontros consonantais.

### 9. Exploração de Palavras com Temas
- **Objetivo:** Expandir vocabulário e reconhecimento de palavras por categoria.
- **Mecânica:** Cenário temático (ex: fazenda). Ao clicar em um animal, a palavra correspondente aparece e é falada. Desafios para formar palavras relacionadas ao tema.
- **Progressão:** Mais temas, palavras mais complexas dentro dos temas.

## Sistema de Progressão e Recompensas
- **Pontos:** Ganhos por acertos e conclusão de desafios.
- **Níveis:** Progressão baseada em pontos acumulados e conclusão de jogos.
- **Recompensas:** Desbloqueio de novos personagens, cenários, adesivos virtuais, animações.
- **Timers Suaves:** Para desafios específicos, sem pressão excessiva.
- **Feedback Imediato:** Animações divertidas para acertos, feedback gentil para erros.

## Acessibilidade e Responsividade
- **Áudio:** Instruções e feedback falados.
- **Cores:** Contraste adequado para legibilidade.
- **Interface:** Simples, intuitiva, com botões grandes e claros.
- **Responsividade:** Layout adaptável para desktop e mobile (smartphones e tablets).

## Tecnologias
- HTML5
- CSS3
- JavaScript puro
- Bibliotecas leves para animações (se necessário, a definir).

## Hospedagem Sugerida
- GitHub Pages (gratuito, fácil de usar para projetos estáticos).

## Segurança e Privacidade
- Sem coleta de dados pessoais.
- Todo o processamento é feito no lado do cliente.

Este `README.md` servirá como um guia detalhado para o desenvolvimento da aplicação.

