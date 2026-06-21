from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers as tfkl
import base64
from io import BytesIO
from PIL import Image
import sys
import os

# Ajouter le répertoire courant au path pour importer vos modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Importer vos fonctions depuis utils.py
from utils import preprocess_eye, detect_face_and_eyes

app = Flask(__name__)
CORS(app)  # Permet les requêtes depuis votre site React

# Dense compatible : accepte quantization_config (modèles Keras 3.12+)
class _DenseCompat(tfkl.Dense):
    def __init__(self, *args, quantization_config=None, **kwargs):
        super().__init__(*args, **kwargs)

# Enregistrer pour que load_model utilise cette classe à la place de Dense (compat Keras 3.12+)
try:
    tf.keras.utils.get_custom_objects()["Dense"] = _DenseCompat
except Exception:
    pass
_custom_objects = {
    "Dense": _DenseCompat,
    "keras.layers.Dense": _DenseCompat,
    "keras.layers.core.dense.Dense": _DenseCompat,
}

# Chemin du modèle : toujours relatif au dossier de app.py (fonctionne en Docker et en local)
_MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model')
_MODEL_PATH = os.path.join(_MODEL_DIR, 'eye_model.h5')

model = None
try:
    if os.path.isfile(_MODEL_PATH):
        # Patcher Dense pour que la désérialisation utilise notre classe (accepte quantization_config)
        _saved_dense = tfkl.Dense
        tfkl.Dense = _DenseCompat
        try:
            model = tf.keras.models.load_model(_MODEL_PATH, custom_objects=_custom_objects)
        finally:
            tfkl.Dense = _saved_dense
        print("[OK] Modele charge avec succes! ->", _MODEL_PATH)
    else:
        print("[WARN] Fichier modele absent:", _MODEL_PATH)
except Exception as e:
    print("[WARN] Erreur chargement modele:", e)
    model = None

@app.route('/health', methods=['GET'])
def health():
    """Endpoint pour vérifier que le serveur fonctionne"""
    return jsonify({
        'status': 'healthy' if model is not None else 'degraded',
        'model_loaded': model is not None
    })

@app.route('/detect', methods=['POST'])
def detect():
    """Endpoint pour la détection de somnolence"""
    if model is None:
        return jsonify({
            'status': 'error',
            'message': 'Modèle non chargé. Vérifiez que model/eye_model.h5 existe.'
        }), 503

    try:
        data = request.get_json() or {}
        raw_image = data.get('image') or ''
        # Support both "data:image/jpeg;base64,..." and raw base64
        image_b64 = raw_image.split(',')[1] if ',' in raw_image else raw_image
        if not image_b64:
            return jsonify({'status': 'error', 'message': 'Image manquante'}), 400

        image_bytes = base64.b64decode(image_b64)
        image = Image.open(BytesIO(image_bytes)).convert('RGB')
        frame = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)

        eyes = detect_face_and_eyes(frame)
        if len(eyes) == 0:
            return jsonify({
                'status': 'success',
                'is_drowsy': False,
                'confidence': 0.0,
                'eyes_detected': 0,
                'message': 'Aucun œil détecté'
            })

        predictions = []
        for eye in eyes:
            eye_processed = preprocess_eye(eye)
            if eye_processed is not None:
                pred = float(model.predict(eye_processed, verbose=0)[0][0])
                predictions.append(pred)

        avg_prediction = float(np.mean(predictions))
        # Threshold: > 0.5 = closed/drowsy (model typically: 0=open, 1=closed)
        is_drowsy = avg_prediction > 0.5

        return jsonify({
            'status': 'success',
            'is_drowsy': bool(is_drowsy),
            'confidence': avg_prediction,
            'eyes_detected': len(predictions)
        })

    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)