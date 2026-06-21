# Guide : lancer l’app avec Docker (étapes à suivre)

## En bref : qu’est-ce qu’on fait ?

On lance ton application (site web + détection de somnolence) dans des **conteneurs** avec une seule commande, sans installer Python, Node, etc. sur ta machine.

---

## Étape 1 : Installer Docker

1. Va sur : **https://www.docker.com/products/docker-desktop/**
2. Télécharge **Docker Desktop pour Windows**.
3. Installe-le (suivre l’assistant).
4. **Redémarre ton PC** si on te le demande.
5. Lance **Docker Desktop** (icône dans la barre des tâches). Attends qu’il soit prêt (icône verte ou “Docker Desktop is running”).

Sans Docker installé et démarré, les commandes ci-dessous ne marcheront pas.

---

## Étape 2 : Ouvrir un terminal dans le projet

1. Ouvre **Cursor** (ou VS Code) dans le dossier du projet :  
   `C:\Users\Ce pc\Downloads\drowsiness_detection`
2. Ouvre le terminal intégré :  
   **Terminal → Nouveau terminal** (ou raccourci).
3. Vérifie que tu es bien dans ce dossier. Tu dois voir un chemin qui se termine par `drowsiness_detection`.

---

## Étape 3 : Lancer l’application

Dans le terminal, tape **exactement** :

```bash
docker compose up --build
```

Puis appuie sur **Entrée**.

- La **première fois**, ça peut prendre plusieurs minutes (téléchargement des images, installation des dépendances).
- Tu verras défiler des lignes de log (backend, frontend). C’est normal.
- Quand tu vois quelque chose comme “Listening on...” ou que les logs se calment, l’app est prête.

**Ne ferme pas ce terminal** tant que tu veux utiliser l’app (sinon les conteneurs s’arrêtent).

---

## Étape 4 : Ouvrir le site dans le navigateur

1. Ouvre ton navigateur (Chrome, Edge, etc.).
2. Dans la barre d’adresse, tape :  
   **http://localhost**
3. Tu devrais voir ton site de détection de somnolence.
4. Va sur la page **Détection**, active la caméra : l’app appelle le backend dans le conteneur pour analyser tes yeux.

C’est tout : **http://localhost** = ton app qui tourne dans Docker.

---

## Étape 5 : Arrêter l’application

1. Reviens au terminal où tourne `docker compose up --build`.
2. Appuie sur : **Ctrl + C** (une ou deux fois).
3. Les conteneurs s’arrêtent. Tu peux fermer le terminal.

Pour relancer plus tard : refais **Étape 2** puis **Étape 3**.

---

## Résumé des commandes

| À faire              | Commande à taper              |
|----------------------|-------------------------------|
| Démarrer l’app       | `docker compose up --build`   |
| Arrêter l’app        | **Ctrl + C** dans le terminal |
| Ouvrir le site       | http://localhost dans le navigateur |

---

## En cas de problème

- **“docker n’est pas reconnu”**  
  → Docker n’est pas installé ou pas dans le PATH. Installe Docker Desktop (Étape 1) et redémarre le PC si besoin.

- **Le port 80 est déjà utilisé**  
  → Ouvre `docker-compose.yml`, dans la partie `frontend` remplace `"80:80"` par `"8080:80"`. Ensuite lance l’app et ouvre **http://localhost:8080**.

- **Le modèle ne se charge pas (503)**  
  → Vérifie que le fichier `model/eye_model.h5` existe bien dans le projet (généré par `train_model.py`).
