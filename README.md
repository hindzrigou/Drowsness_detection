# Drowsiness Detection

Système de détection de somnolence par IA : site web (React + Flask) et script standalone.

## Lancer le site web (100 % fonctionnel)

### 1. Backend (API Flask)

À la racine du projet :

```bash
pip install -r requirements.txt
```

Assurez-vous d’avoir un modèle entraîné dans `model/eye_model.h5` (voir section *Entraînement*). Sinon, le serveur démarre mais la détection renverra une erreur « modèle non chargé ».

```bash
python app.py
```

Le serveur écoute sur **http://localhost:5000**.

### 2. Frontend (React)

Dans un autre terminal :

```bash
cd drowsiness-site
npm install
npm start
```

Ouvrez **http://localhost:3000**. Allez sur **Détection**, vérifiez que le statut est « Serveur connecté », puis cliquez sur **Activer la caméra**. La détection s’exécute en temps réel ; une alerte sonore (beep ou `alarm.wav` si présent) se déclenche en cas de somnolence.

### Optionnel : son d’alarme personnalisé

Placez un fichier `alarm.wav` dans `drowsiness-site/public/`. Sinon, un beep généré par le navigateur est utilisé.

### Variable d’environnement API

Si le backend tourne ailleurs qu’en localhost:5000 :

```bash
# drowsiness-site
set REACT_APP_API_URL=http://votre-serveur:5000
npm start
```

---

## Script standalone (sans site)

```bash
pip install -r requirements.txt
python detect_drowsiness.py
```

- **ESC** : quitter  
- La webcam s’ouvre ; le modèle affiche « Eyes Open » / « Eyes Closed » et déclenche l’alarme en cas de somnolence.

---

## Entraînement du modèle

1. Préparer un dataset :
   - `dataset/train/open/` et `dataset/train/closed/` (images d’yeux ouverts/fermés)
   - `dataset/test/open/` et `dataset/test/closed/`

2. Lancer l’entraînement :

```bash
python train_model.py
```

Le modèle est enregistré dans `model/eye_model.h5`.

---

## Structure

- `app.py` – API Flask (détection + health)
- `utils.py` – Détection visage/yeux (Haar) + prétraitement
- `detect_drowsiness.py` – Script standalone webcam
- `train_model.py` – Entraînement du modèle
- `model/eye_model.h5` – Modèle (à créer avec `train_model.py`)
- `drowsiness-site/` – Application React (pages Détection, Accueil, Historique)

## Dépendances

- **Backend** : TensorFlow, OpenCV, NumPy, Pillow, Flask, flask-cors
- **Frontend** : React, react-webcam, axios, framer-motion, react-hot-toast, MUI
