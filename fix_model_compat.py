"""
Si le modèle ne se charge toujours pas dans Docker (erreur quantization_config),
lance ce script sur ta machine avec une version de TensorFlow plus ancienne :
  pip install tensorflow==2.15.0
  python fix_model_compat.py
Puis refais un build Docker. Cela recrée eye_model.h5 sans quantization_config.
"""
import os
import sys

_MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model')
_PATH_IN = os.path.join(_MODEL_DIR, 'eye_model.h5')
_PATH_BACKUP = os.path.join(_MODEL_DIR, 'eye_model.h5.bak')
_PATH_OUT = os.path.join(_MODEL_DIR, 'eye_model_new.h5')

if not os.path.isfile(_PATH_IN):
    print("Erreur: model/eye_model.h5 introuvable.")
    sys.exit(1)

import tensorflow as tf
print("Chargement du modele (TF %s)..." % tf.__version__)
model = tf.keras.models.load_model(_PATH_IN)
print("Sauvegarde...")
model.save(_PATH_OUT)
os.rename(_PATH_IN, _PATH_BACKUP)
os.rename(_PATH_OUT, _PATH_IN)
print("OK. Ancien fichier sauvegarde dans model/eye_model.h5.bak")
