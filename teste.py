import json
import random

def sortear_palavra_aleatoria():
    with open("words.json", "r", encoding="utf-8") as f:
        palavras = json.load(f)
    return random.choice(palavras)
