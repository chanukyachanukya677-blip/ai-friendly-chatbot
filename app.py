import logging
import os
import csv
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

# ----------------------------------------------------
# Environment Variables Auto-Loader
# ----------------------------------------------------
def load_dotenv():
    env_path = os.path.join(os.path.dirname(__file__), '.env')
    if os.path.exists(env_path):
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        k, v = line.split('=', 1)
                        os.environ[k.strip()] = v.strip().strip("'").strip('"')
            logging.info("🔑 Successfully loaded environment variables from .env")
        except Exception as e:
            logging.error(f"Error loading .env file: {str(e)}")

load_dotenv()

# ----------------------------------------------------
# FeelFusion NLP & AI LLM Backend Infrastructure
# ----------------------------------------------------

app = Flask(__name__, static_folder='.', static_url_path='')
# Enable CORS for seamless client-side web application connectivity
CORS(app)

@app.route('/')
def serve_index():
    return app.send_static_file('index.html')

# Configure FeelFusion logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - FEELFUSION_AI_BACKEND - %(message)s')

# --------- ML TRAINING MODULE (Incremental Memory) ---------
logging.info("⚡ Initializing FeelFusion Real-Time Machine Learning Classifier...")

dataset_X = [
    "hello", "hi", "hey there", "good morning", "namaste",
    "I am sad", "I feel terrible", "depressed", "bad day", "crying",
    "so happy", "great news", "awesome", "feeling good", "excited",
    "I am very angry", "so frustrated right now", "I hate this", "furious",
    "I am scared", "terrified", "anxious about the future", "what if I fail",
    "wow this is surprising", "I can't believe it", "shocked"
]
dataset_y = [
    "greeting", "greeting", "greeting", "greeting", "greeting",
    "negative", "negative", "negative", "negative", "negative",
    "positive", "positive", "positive", "positive", "positive",
    "angry", "angry", "angry", "angry",
    "fearful", "fearful", "fearful", "fearful",
    "surprised", "surprised", "surprised"
]

CSV_FILE = 'realtime_ml_dataset.csv'
if os.path.exists(CSV_FILE):
    dataset_X.clear()
    dataset_y.clear()
    try:
        with open(CSV_FILE, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            next(reader, None) # Skip header
            for row in reader:
                if len(row) >= 2:
                    dataset_X.append(row[0])
                    dataset_y.append(row[1])
    except Exception as e:
        logging.error(f"Error reading CSV: {str(e)}")

class PurePythonNaiveBayes:
    def __init__(self):
        from collections import defaultdict
        self.classes = set()
        self.vocab = set()
        self.word_counts = defaultdict(lambda: defaultdict(int))
        self.class_counts = defaultdict(int)
        self.total_docs = 0

    def tokenize(self, text):
        return re.findall(r'\b\w+\b', str(text).lower())

    def fit(self, X, y):
        self.class_counts.clear()
        self.word_counts.clear()
        self.vocab.clear()
        self.classes = set(y)
        self.total_docs = len(X)
        for text, label in zip(X, y):
            self.class_counts[label] += 1
            for word in self.tokenize(text):
                self.word_counts[label][word] += 1
                self.vocab.add(word)

    def predict(self, X):
        import math
        predictions = []
        for text in X:
            words = self.tokenize(text)
            best_score = -float('inf')
            best_class = 'neutral'
            for c in self.classes:
                score = math.log(self.class_counts[c] / max(1, self.total_docs))
                V = len(self.vocab)
                total_words = sum(self.word_counts[c].values())
                for word in words:
                    count = self.word_counts[c][word]
                    prob = (count + 1) / (total_words + V + 1)
                    score += math.log(prob)
                if score > best_score:
                    best_score = score
                    best_class = c
            predictions.append(best_class)
        return predictions

ml_model = PurePythonNaiveBayes()
if dataset_X and dataset_y:
    ml_model.fit(dataset_X, dataset_y)
    logging.info(f"✅ FeelFusion Local ML Classifier Trained Successfully on {len(dataset_X)} records!")

def get_ml_intent(text):
    if not text: return "neutral"
    intent = ml_model.predict([text])[0]
    return str(intent)

# --------------------------------------
# SECURE USER AUTHENTICATION ENDPOINT
# --------------------------------------
USERS_DB_FILE = 'users_secure.json'

@app.route('/api/auth', methods=['POST'])
def authenticate_user():
    """ Provides passwordless/username secure auth for FeelFusion. """
    try:
        data = request.json or {}
        username = data.get('username') or data.get('contact')
        
        if not username:
            return jsonify({'success': False, 'error': 'Missing username details'}), 400
            
        users = {}
        if os.path.exists(USERS_DB_FILE):
            try:
                with open(USERS_DB_FILE, 'r') as f:
                    users = json.load(f)
            except Exception:
                users = {}
                
        users[username] = {"status": "authenticated"}
        with open(USERS_DB_FILE, 'w') as f:
            json.dump(users, f)
            
        return jsonify({'success': True, 'message': f'FeelFusion session active for {username}'})
            
    except Exception as e:
        logging.error(f"Auth Backend Exception: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

# --------------------------------------
# AI LLM MULTI-PROVIDER HELPER FUNCTIONS
# --------------------------------------
def _call_groq(groq_key, messages):
    try:
        logging.info("🤖 Calling Primary AI Provider: Groq LLaMA 3.3...")
        headers = {
            "Authorization": f"Bearer {groq_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": messages,
            "temperature": 0.75,
            "max_tokens": 1024
        }
        resp = requests.post("https://api.groq.com/openai/v1/chat/completions", json=payload, headers=headers, timeout=20)
        if resp.status_code == 200:
            reply = resp.json()['choices'][0]['message']['content']
            logging.info("✅ Groq LLaMA 3.3 responded successfully.")
            return reply, "Groq LLaMA 3.3"
        else:
            logging.warning(f"Groq API returned status {resp.status_code}: {resp.text[:150]}")
    except Exception as e:
        logging.error(f"Groq Provider Exception: {str(e)}")
    return None, None

def _call_gemini(gemini_key, messages, system_prompt, local_intent):
    for model_name in ["gemini-2.0-flash", "gemini-1.5-flash"]:
        try:
            logging.info(f"🤖 Calling Secondary AI Provider: Gemini ({model_name})...")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={gemini_key}"
            contents = []
            for msg in messages:
                if msg.get("role") == "system":
                    continue
                role = "user" if msg.get("role") == "user" else "model"
                contents.append({"role": role, "parts": [{"text": msg.get("content", "")}]})

            gemini_payload = {
                "contents": contents,
                "systemInstruction": {
                    "parts": [{"text": system_prompt + f" (Detected Intent: {local_intent.upper()})"}]
                },
                "generationConfig": {
                    "temperature": 0.75,
                    "maxOutputTokens": 1024
                }
            }
            resp = requests.post(url, json=gemini_payload, timeout=20)
            if resp.status_code == 200:
                reply = resp.json()['candidates'][0]['content']['parts'][0]['text']
                logging.info(f"✅ Gemini ({model_name}) responded successfully.")
                return reply, f"Google Gemini ({model_name})"
            else:
                logging.warning(f"Gemini API ({model_name}) returned status {resp.status_code}: {resp.text[:150]}")
        except Exception as e:
            logging.error(f"Gemini Provider Exception ({model_name}): {str(e)}")
    return None, None

def _call_openai(openai_key, messages):
    try:
        logging.info("🤖 Calling AI Provider: OpenAI GPT-4o Mini...")
        headers = {
            "Authorization": f"Bearer {openai_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "gpt-4o-mini",
            "messages": messages,
            "temperature": 0.75,
            "max_tokens": 1024
        }
        resp = requests.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers, timeout=20)
        if resp.status_code == 200:
            reply = resp.json()['choices'][0]['message']['content']
            logging.info("✅ OpenAI GPT-4o Mini responded successfully.")
            return reply, "OpenAI GPT-4o Mini"
        else:
            logging.warning(f"OpenAI API returned status {resp.status_code}: {resp.text[:150]}")
    except Exception as e:
        logging.error(f"OpenAI Provider Exception: {str(e)}")
    return None, None

def _call_pollinations(messages):
    try:
        logging.info("🤖 Calling Quaternary Fallback: Pollinations AI...")
        payload = {
            "messages": messages,
            "model": "openai",
            "temperature": 0.75
        }
        headers = {"Content-Type": "application/json"}
        resp = requests.post('https://text.pollinations.ai/openai', json=payload, headers=headers, timeout=25)
        if resp.status_code == 200:
            result = resp.json()
            reply = result['choices'][0]['message']['content']
            logging.info("✅ Pollinations AI responded successfully.")
            return reply, "Pollinations AI (Fallback)"
    except Exception as e:
        logging.error(f"Pollinations Fallback Exception: {str(e)}")
    return None, None

def call_ai_providers(messages, system_prompt, local_intent):
    groq_key = os.environ.get('GROQ_API_KEY')
    gemini_key = os.environ.get('GEMINI_API_KEY')
    openai_key = os.environ.get('OPENAI_API_KEY')

    primary = os.environ.get('PRIMARY_AI_PROVIDER', 'groq').lower().strip()
    fallback = os.environ.get('FALLBACK_AI_PROVIDER', 'gemini').lower().strip()
    enable_openai = os.environ.get('ENABLE_OPENAI_FALLBACK', 'true').lower().strip() in ('true', '1', 'yes')

    providers = {
        'groq': lambda: _call_groq(groq_key, messages) if groq_key else (None, None),
        'gemini': lambda: _call_gemini(gemini_key, messages, system_prompt, local_intent) if gemini_key else (None, None),
        'openai': lambda: _call_openai(openai_key, messages) if openai_key else (None, None)
    }

    tried = set()

    # 1. Primary AI Provider
    if primary in providers and primary not in tried:
        tried.add(primary)
        reply, provider_name = providers[primary]()
        if reply:
            return reply, provider_name

    # 2. Fallback AI Provider
    if fallback in providers and fallback not in tried:
        tried.add(fallback)
        reply, provider_name = providers[fallback]()
        if reply:
            return reply, provider_name

    # 3. OpenAI Fallback (if enabled)
    if enable_openai and 'openai' not in tried and openai_key:
        tried.add('openai')
        reply, provider_name = providers['openai']()
        if reply:
            return reply, provider_name

    # 4. Any remaining configured providers
    for name in ['groq', 'gemini', 'openai']:
        if name not in tried and (name != 'openai' or enable_openai):
            tried.add(name)
            reply, provider_name = providers[name]()
            if reply:
                return reply, provider_name

    # 5. Public Open Fallback (Pollinations AI)
    return _call_pollinations(messages)

# --------------------------------------
# CORE AI LLM CHAT ENDPOINT
# --------------------------------------
@app.route('/api/chat', methods=['POST'])
def process_chat():
    """
    Core FeelFusion AI LLM Endpoint:
    Receives chat messages, detects emotional intent using Naive Bayes classifier,
    and returns rich AI responses via multi-provider LLM bridge (Groq -> Gemini -> OpenAI -> Pollinations).
    """
    try:
        data = request.json
        if not data:
            return jsonify({"error": "Invalid JSON format."}), 400
            
        system_prompt = data.get('system_prompt', 'You are FeelFusion AI companion.')
        history = data.get('history', [])
        
        latest_msg = ""
        for reversed_item in reversed(history):
            if reversed_item.get('role') != 'ai':
                raw_text = re.sub(r'<[^>]+>', '', reversed_item.get('content', '')).strip()
                latest_msg = raw_text
                break

        local_intent = get_ml_intent(latest_msg)
        logging.info(f"FeelFusion Intent Detector -> [{local_intent.upper()}] for message: '{latest_msg}'")

        messages = [{"role": "system", "content": system_prompt + f" (Detected Intent: {local_intent.upper()})"}]
        
        for msg in history:
            role = "assistant" if msg.get('role') == "ai" else "user"
            raw_content = re.sub(r'<[^>]+>', '', msg.get('content', '')).strip()
            if raw_content:
                messages.append({"role": role, "content": raw_content})

        reply, provider_used = call_ai_providers(messages, system_prompt, local_intent)

        if reply:
            return jsonify({
                "success": True,
                "reply": reply,
                "intent": local_intent,
                "provider": provider_used
            })
        else:
            return jsonify({"success": False, "error": "All AI LLM Services unavailable."}), 502

    except Exception as e:
        logging.error(f"Backend Exception: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    logging.info("🚀 FeelFusion AI LLM Server listening on port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=True)

