# utils.py
import cv2
import numpy as np

IMG_SIZE = 24

# Haar cascades for face and eye detection (lazy-loaded)
_face_cascade = None
_eye_cascade = None


def _get_cascades():
    global _face_cascade, _eye_cascade
    if _face_cascade is None:
        _face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        )
    if _eye_cascade is None:
        _eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + "haarcascade_eye.xml"
        )
    return _face_cascade, _eye_cascade


def detect_face_and_eyes(frame):
    """
    Detect faces in frame, then eyes in each face ROI.
    Returns list of grayscale eye images (numpy arrays) for preprocessing.
    """
    face_cascade, eye_cascade = _get_cascades()
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5, minSize=(80, 80))

    eyes_list = []
    for (x, y, w, h) in faces:
        roi_gray = gray[y : y + h, x : x + w]
        eyes = eye_cascade.detectMultiScale(roi_gray, 1.1, 3, minSize=(20, 20))
        for (ex, ey, ew, eh) in eyes:
            eye_img = roi_gray[ey : ey + eh, ex : ex + ew]
            if eye_img.size > 0:
                eyes_list.append(eye_img)
    return eyes_list


def preprocess_eye(eye_img):
    """Resize and normalize eye image for model input."""
    if eye_img is None or eye_img.size == 0:
        return None
    eye_img = cv2.resize(eye_img, (IMG_SIZE, IMG_SIZE))
    eye_img = eye_img.astype(np.float32) / 255.0
    eye_img = eye_img.reshape(1, IMG_SIZE, IMG_SIZE, 1)
    return eye_img
