# TERMO - Jogo Ilimitado

Um jogo de palavras estilo TERMO (similar ao Wordle) que pode ser jogado ilimitadamente. Desenvolvido com Python Flask e JavaScript vanilla.

## Características

- Jogo ilimitado: jogue quantas vezes quiser
- Palavras aleatórias de 5 letras em português
- Interface responsiva (desktop e mobile)
- Feedback visual com cores:
  - Verde: letra correta na posição correta
  - Amarelo: letra existe na palavra mas em posição errada
  - Cinza: letra não existe na palavra
- 6 tentativas para adivinhar a palavra
- Teclado virtual e suporte para teclado físico

## Requisitos

- Python 3.7 ou superior
- pip (gerenciador de pacotes Python)

## Instalação

1. Clone ou baixe este repositório

2. Crie um ambiente virtual (recomendado):
```bash
python -m venv venv
```

3. Ative o ambiente virtual:
   - Windows:
   ```bash
   venv\Scripts\activate
   ```
   - Linux/Mac:
   ```bash
   source venv/bin/activate
   ```

4. Instale as dependências:
```bash
pip install -r requirements.txt
```

## Como Executar

1. Certifique-se de que o ambiente virtual está ativado

2. Execute o servidor Flask:
```bash
python app.py
```

3. Abra seu navegador e acesse:
```
http://localhost:5000
```

4. Divirta-se jogando!

## Como Jogar

1. O jogo inicia automaticamente com uma palavra aleatória
2. Digite uma palavra de 5 letras usando o teclado virtual ou físico
3. Pressione ENTER para verificar sua tentativa
4. Use as cores como dica:
   - Verde: letra correta na posição correta
   - Amarelo: letra existe mas em outra posição
   - Cinza: letra não existe na palavra
5. Você tem 6 tentativas para adivinhar a palavra
6. Clique em "Novo Jogo" para começar uma nova partida

## Estrutura do Projeto

```
Termo/
├── app.py                 # Backend Flask
├── words.json             # Lista de palavras válidas
├── requirements.txt      # Dependências Python
├── README.md             # Este arquivo
├── templates/
│   └── index.html        # Interface HTML
└── static/
    ├── css/
    │   └── style.css     # Estilos CSS
    └── js/
        └── game.js       # Lógica do jogo
```

## API Endpoints

- `GET /` - Página principal do jogo
- `GET /api/new-game` - Inicia um novo jogo
- `POST /api/check-word` - Verifica uma tentativa do jogador
- `GET /api/validate-word?word=<palavra>` - Verifica se uma palavra é válida

## Personalização

Você pode adicionar mais palavras ao arquivo `words.json`. Certifique-se de que todas as palavras tenham exatamente 5 letras.

## Notas

- O jogo roda localmente por padrão na porta 5000
- Para acessar de outros dispositivos na mesma rede, use o IP da máquina: `http://<seu-ip>:5000`
- Cada sessão de jogo é independente (sem persistência entre sessões)

## Licença

Este projeto é livre para uso pessoal.

