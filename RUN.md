# Lancer le projet (sans Docker)

Il faut **deux terminaux** : un pour le backend, un pour le frontend.

---

## 1. Backend (API Flask)

1. Ouvre un **terminal** dans le dossier du projet :  
   `C:\Users\Ce pc\Downloads\drowsiness_detection`

2. Crée un environnement virtuel (une seule fois) :
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. Installe les dépendances (une seule fois) :
   ```bash
   pip install -r requirements.txt
   ```

4. Lance le backend :
   ```bash
   python app.py
   ```
   Tu dois voir : `[OK] Modele charge avec succes!` et le serveur sur **http://127.0.0.1:5000**.  
   **Laisse ce terminal ouvert.**

---

## 2. Frontend (React)

1. Ouvre un **deuxième terminal** (sans fermer le premier).

2. Va dans le dossier du site :
   ```bash
   cd drowsiness-site
   ```

3. Installe les dépendances (une seule fois) :
   ```bash
   npm install
   ```

4. Lance le frontend :
   ```bash
   npm start
   ```
   Le navigateur va s’ouvrir sur **http://localhost:3000**.  
   **Laisse ce terminal ouvert.**

---

## 3. Utiliser l’app

- **Site** : http://localhost:3000  
- **Backend** : http://localhost:5000 (utilisé automatiquement par le site)

Va sur la page **Détection**, active la caméra : le site envoie les images au backend qui analyse les yeux.

---

## Arrêter

- Dans chaque terminal : **Ctrl + C**
- Pour relancer : refais les étapes 1.4 (backend) et 2.4 (frontend).
