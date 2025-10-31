from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import cv2
import pytesseract
import mediapipe as mp
import numpy as np
import secrets
import json
from datetime import datetime, timedelta
import hashlib
from PIL import Image
import io

app = FastAPI(title="Onboarding Biométrico - Prototipo Lo-Fi")

origins = ["*"]  

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,        
    allow_credentials=True,
    allow_methods=["*"],          
    allow_headers=["*"],
)

# ------------- MODELOS DE DATOS -------------
class OCRResponse(BaseModel):
    nombre: str = ""
    documento: str = ""
    fecha_nacimiento: str = ""
    domicilio: str = ""
    is_valid: bool = False
    raw_text: str = ""

class KeyResponse(BaseModel):
    token: str
    exp: str

class SurveyInput(BaseModel):
    user: str
    rating: int
    feedback: str

# ------------- ENDPOINT: OCR RECOGNITION -------------
@app.post("/ocr", response_model=OCRResponse)
async def ocr_reader(file: UploadFile = File(...)):
    image_data = await file.read()
    image = Image.open(io.BytesIO(image_data))
    img_cv = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)

    # OCR con Tesseract
    try:
        text = pytesseract.image_to_string(img_cv, lang="spa")
    except Exception:
        text = pytesseract.image_to_string(img_cv)
    print("Texto detectado:", text)

    nombre = ""
    documento = ""
    fecha_nacimiento = ""
    
    lines = text.split("\n")
    
    for i, line in enumerate(lines):
        if not line:
            continue
        low = line.lower()
        if "nombre" in low or "eee"in low:
            nombre = lines[i+2] + " " + lines[i+3] + " " + lines[i+4]
        if "ine" in line or "id" in line or "INSTITUTO NACIONAL" in line or "documento" in low:
            documento = line.strip()
        if any(ch.isdigit() for ch in line) and ("199" in line or "200" in line or '/' in line):
            fecha_nacimiento = line.strip()
        if "domicilio" in low:
            domicilio = lines[i+2] + ", " + lines[i+3] + ", " + lines[i+4]

    is_valid = nombre != "" and documento != ""
    return OCRResponse(
        nombre=nombre,
        documento=documento,
        fecha_nacimiento=fecha_nacimiento,
        domicilio=domicilio,
        is_valid=is_valid,
        raw_text=text
    )

# ------------- ENDPOINT: FACE RECOGNITION -------------
@app.post("/face-recognition")
async def face_recognition(file: UploadFile = File(...)):
    image_data = await file.read()
    nparr = np.frombuffer(image_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = face_cascade.detectMultiScale(img, scaleFactor=1.1, minNeighbors=5)

    if len(faces) == 0:
        return JSONResponse({"detected": False, "message": "No se detectó un rostro"}, status_code=200)

    return JSONResponse({"detected": True, "count": int(len(faces))})

# ------------- ENDPOINT: LIVENESS DETECTION -------------
@app.post("/liveness")
async def liveness_check(file: UploadFile = File(...)):
    mp_face_mesh = mp.solutions.face_mesh
    image_data = await file.read()
    try:
        img = Image.open(io.BytesIO(image_data))
        img_rgb = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    except Exception:
        return JSONResponse({"liveness": False, "message": "Error al procesar la imagen"}, status_code=400)

    with mp_face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1) as face_mesh:
        result = face_mesh.process(img_rgb)

        if not result.multi_face_landmarks:
            return JSONResponse({"liveness": False, "message": "No rostro detectado"}, status_code=200)

        # Prototype simplificado: detection of facial landmarks implies liveness (not secure)
        return JSONResponse({"liveness": True, "message": "Liveness PASS (detección básica válida)"})

# ------------- ENDPOINT: GENERAR LLAVE DIGITAL -------------
@app.post("/generate-key", response_model=KeyResponse)
async def generate_key(user: str = Form(...), room: str = Form(...), duration: int = Form(default=30)):
    payload = {
        "user": user,
        "room": room,
        "iat": datetime.utcnow().isoformat() + "Z",
        "exp": (datetime.utcnow() + timedelta(minutes=duration)).isoformat() + "Z"
    }
    secret = "prototype_secret"
    signature = hashlib.sha256((user + room + secret).encode()).hexdigest()
    token = secrets.token_urlsafe(16) + "." + signature[:16]
    return KeyResponse(token=token, exp=payload["exp"])

# ------------- ENDPOINT: ENCUESTA POST-PRUEBA -------------
SURVEY_DATA = []

@app.post("/survey")
async def submit_survey(data: SurveyInput):
    SURVEY_DATA.append(data.dict())
    return {"status": "success", "message": "Encuesta registrada"}

@app.get("/survey-results")
async def get_survey_results():
    return SURVEY_DATA

# ------------- HEALTH -------------
@app.get("/")
async def root():
    return {"status": "ok", "service": "onboarding-biometric"}
