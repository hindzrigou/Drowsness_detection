# detect_drowsiness.py
import os
import cv2
import numpy as np
import threading
from tensorflow.keras.models import load_model
from playsound import playsound
from utils import preprocess_eye

# Paths
BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, "model", "eye_model.h5")
ALARM_SOUND = os.path.join(BASE_DIR, "alarm.wav")

# Load model
model = load_model(MODEL_PATH)

# Haar cascades
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)
eye_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_eye.xml"
)

# Webcam
cap = cv2.VideoCapture(0)

# Parameters
THRESHOLD = 0.5
ALARM_THRESHOLD = 10      # ~0.7 seconde
EMA_ALPHA = 0.2

closed_frames = 0
ema_score = None
alarm_on = False

def play_alarm():
    try:
        playsound(ALARM_SOUND)
    except:
        pass

while True:
    ret, frame = cap.read()
    if not ret:
        break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    for (x, y, w, h) in faces:
        cv2.rectangle(frame, (x,y), (x+w,y+h), (255,0,0), 2)

        roi_gray = gray[y:y+h, x:x+w]
        eyes = eye_cascade.detectMultiScale(roi_gray, 1.1, 3)

        eye_scores = []

        for (ex, ey, ew, eh) in eyes:
            eye_img = roi_gray[ey:ey+eh, ex:ex+ew]
            eye_input = preprocess_eye(eye_img)
            score = float(model.predict(eye_input, verbose=0))
            eye_scores.append(score)

        if len(eye_scores) > 0:
            mean_score = np.mean(eye_scores)

            if ema_score is None:
                ema_score = mean_score
            else:
                ema_score = (1 - EMA_ALPHA) * ema_score + EMA_ALPHA * mean_score

            eyes_closed = ema_score > THRESHOLD
        else:
            eyes_closed = False

        if eyes_closed:
            closed_frames += 1
            cv2.putText(frame, "Eyes Closed", (30,30),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,0,255), 2)
        else:
            closed_frames = 0
            cv2.putText(frame, "Eyes Open", (30,30),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,255,0), 2)

        # Debug score
        cv2.putText(frame, f"Score: {ema_score:.2f}" if ema_score else "Score: --",
                    (30,70), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255,255,0), 2)

        if closed_frames >= ALARM_THRESHOLD:
            cv2.putText(frame, "DROWSINESS ALERT!", (50,120),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,0,255), 3)
            if not alarm_on:
                alarm_on = True
                threading.Thread(target=play_alarm, daemon=True).start()
        else:
            alarm_on = False

    cv2.imshow("Drowsiness Detection", frame)

    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()
