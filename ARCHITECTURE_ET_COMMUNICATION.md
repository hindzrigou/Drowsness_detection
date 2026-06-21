# Architecture : modèle d'entraînement, backend, frontend et communication

## 1. Le modèle d'entraînement

### Rôle
Le modèle sert à **classifier un œil** en deux classes : **ouvert** (0) ou **fermé** (1). En production, une prédiction proche de 1 indique un œil fermé → somnolence.

### Fichier : `train_model.py`

- **Données** : images 24×24 en niveaux de gris, organisées dans :
  - `dataset/train/` et `dataset/test/` avec sous-dossiers `open/` et `closed/`.
- **Prétraitement** : `ImageDataGenerator` (normalisation 1/255, légères augmentations : rotation, zoom, flip).
- **Architecture** (Keras/TensorFlow) :
  - Conv2D 32 → MaxPooling → Conv2D 64 → MaxPooling → Flatten → Dense 128 → Dense 1 (sigmoid).
- **Entraînement** : `binary_crossentropy`, Adam, 15 epochs.
- **Sortie** : modèle sauvegardé dans `model/eye_model.h5`.

### Fichier : `utils.py`

- **Détection** : `detect_face_and_eyes(frame)` utilise les Haar cascades OpenCV (visage puis yeux) et retourne une liste d’images d’yeux (niveaux de gris).
- **Prétraitement pour le modèle** : `preprocess_eye(eye_img)` redimensionne en 24×24, normalise (0–1) et reshape en `(1, 24, 24, 1)` pour l’entrée du CNN.

---

## 2. Le backend (Flask)

### Rôle
Exposer une **API HTTP** qui reçoit une image (base64), détecte les yeux, les prétraite, les passe au modèle et renvoie un verdict somnolence.

### Fichier : `app.py`

- **Démarrage** : chargement du modèle `model/eye_model.h5` au lancement.
- **CORS** : activé pour accepter les requêtes depuis le site React (autre origine).
- **Endpoints** :
  - **GET `/health`** : état du serveur et du modèle (`model_loaded`).
  - **POST `/detect`** : corps JSON `{ "image": "<base64>" }` (éventuellement avec préfixe `data:image/jpeg;base64,`).
    - Décodage base64 → image → conversion BGR pour OpenCV.
    - `detect_face_and_eyes(frame)` → liste d’yeux.
    - Pour chaque œil : `preprocess_eye(eye)` puis `model.predict(eye_processed)`.
    - Moyenne des prédictions ; seuil 0,5 : > 0,5 → somnolent.
    - Réponse JSON : `status`, `is_drowsy`, `confidence`, `eyes_detected`.

Le backend **lie** donc directement **utils.py** (détection + prétraitement) et le **modèle** (`eye_model.h5`).

---

## 3. Le frontend (React)

### Rôle
Afficher l’interface, capturer la webcam, envoyer des images au backend et afficher le résultat (éveillé / somnolent, confiance, alerte sonore).

### Fichiers clés

- **`src/services/detectionService.js`**
  - URL de l’API : `process.env.REACT_APP_API_URL || 'http://localhost:5000'`.
  - `checkServer()` : **GET** `{API_URL}/health` → vérifie que le backend et le modèle sont prêts.
  - `detectDrowsiness(imageBase64)` : **POST** `{API_URL}/detect` avec `{ image: imageBase64 }`.

- **`src/pages/Detection.jsx`**
  - Utilise `react-webcam` pour capturer la vidéo.
  - Quand la caméra est active et le serveur connecté : toutes les **800 ms**, `webcamRef.current.getScreenshot()` → image JPEG en base64.
  - Appel `detectionService.detectDrowsiness(imageSrc)` avec cette image.
  - Affichage du statut (éveillé/somnolent), confiance, nombre d’yeux ; lecture de l’alarme si somnolence et son activé.

---

## 4. Comment tout est lié (communication)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  FRONTEND (React – ex. port 3000)                                        │
│  - Webcam → getScreenshot() → image JPEG base64                          │
│  - detectionService.detectDrowsiness(base64)                             │
│    → POST http://localhost:5000/detect { image: base64 }                  │
│  - detectionService.checkServer() → GET http://localhost:5000/health     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP (axios)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  BACKEND (Flask – port 5000)                                             │
│  - Charge model/eye_model.h5 au démarrage                                │
│  - /health → renvoie model_loaded                                         │
│  - /detect → décode base64 → utils.detect_face_and_eyes()                │
│              → utils.preprocess_eye() pour chaque œil                     │
│              → model.predict() → moyenne → is_drowsy (seuil 0.5)         │
│              → JSON { is_drowsy, confidence, eyes_detected }              │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ utilise
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  MODÈLE + UTILS                                                          │
│  - model/eye_model.h5 (entraîné par train_model.py)                      │
│  - utils.py : détection visage/yeux (OpenCV), preprocess_eye (24×24)     │
└─────────────────────────────────────────────────────────────────────────┘
```

En résumé :
- **Frontend** envoie des images (base64) au **backend** via **HTTP** (GET `/health`, POST `/detect`).
- Le **backend** utilise **utils.py** et **eye_model.h5** pour produire la décision.
- La **liaison** est donc : **Frontend (URL configurable)** ↔ **Backend (Flask)** ↔ **Modèle + Utils**.

Pour un déploiement (ex. Docker), il suffit que le frontend connaisse l’URL du backend (variable d’environnement `REACT_APP_API_URL`).
