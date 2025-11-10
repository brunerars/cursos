from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import json
import random
import os

app = Flask(__name__)
CORS(app)

# Carregar lista de palavras
def load_words():
    with open('words.json', 'r', encoding='utf-8') as f:
        words = json.load(f)
    # Filtrar apenas palavras de 5 letras
    words = [w.lower().strip() for w in words if len(w) == 5]
    return words

WORDS = load_words()

# Armazenar palavras atuais por sessão (em memória)
# Em produção, usar um sistema de sessão mais robusto
current_words = {}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/new-game', methods=['GET'])
def new_game():
    """Inicia um novo jogo e retorna uma palavra aleatória"""
    word = random.choice(WORDS)
    session_id = request.args.get('session_id', 'default')
    current_words[session_id] = word
    return jsonify({
        'success': True,
        'session_id': session_id
    })

@app.route('/api/check-word', methods=['POST'])
def check_word():
    """Verifica uma tentativa do jogador"""
    data = request.json
    guess = data.get('word', '').lower().strip()
    session_id = data.get('session_id', 'default')
    
    # Verificar se a palavra existe
    if guess not in WORDS:
        return jsonify({
            'success': False,
            'error': 'Palavra inválida'
        }), 400
    
    # Obter palavra alvo
    target = current_words.get(session_id)
    if not target:
        return jsonify({
            'success': False,
            'error': 'Sessão não encontrada. Inicie um novo jogo.'
        }), 400
    
    # Calcular feedback
    feedback = calculate_feedback(guess, target)
    
    # Verificar se acertou
    is_correct = guess == target
    
    return jsonify({
        'success': True,
        'feedback': feedback,
        'correct': is_correct
    })

@app.route('/api/validate-word', methods=['GET'])
def validate_word():
    """Verifica se uma palavra existe no dicionário"""
    word = request.args.get('word', '').lower().strip()
    is_valid = word in WORDS
    return jsonify({
        'valid': is_valid
    })

def calculate_feedback(guess, target):
    """
    Calcula o feedback para cada letra:
    - 'correct': letra correta na posição correta (verde)
    - 'present': letra existe na palavra mas em posição errada (amarelo)
    - 'absent': letra não existe na palavra (cinza)
    """
    feedback = ['absent'] * 5
    target_list = list(target)
    guess_list = list(guess)
    
    # Primeiro passo: marcar letras corretas na posição correta
    for i in range(5):
        if guess_list[i] == target_list[i]:
            feedback[i] = 'correct'
            target_list[i] = None  # Marcar como usado
            guess_list[i] = None   # Marcar como processado
    
    # Segundo passo: marcar letras presentes mas em posição errada
    for i in range(5):
        if guess_list[i] is not None:
            if guess_list[i] in target_list:
                feedback[i] = 'present'
                # Remover a primeira ocorrência da letra do target
                target_list[target_list.index(guess_list[i])] = None
    
    return feedback

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

