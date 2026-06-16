import os
# Suppress TF warnings and logs
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import json
import numpy as np
import warnings
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
import tensorflow as tf
from PIL import Image
import io
import uvicorn

warnings.filterwarnings("ignore")

app = FastAPI()

# Load model globally to keep it in memory
MODEL_PATH = "/Users/bhavesh/Sem6/final_trash_classifier_model.h5"
loaded_model = None

@app.on_event("startup")
def load_model():
    global loaded_model
    try:
        print(f"Loading model from {MODEL_PATH}...")
        
        # Patches for Keras 3.x compatibility with models saved in older or different versions
        from keras.layers import Dense, InputLayer
        
        # Patch Dense to ignore 'quantization_config'
        original_dense_init = Dense.__init__
        def patched_dense_init(self, *args, **kwargs):
            kwargs.pop('quantization_config', None)
            return original_dense_init(self, *args, **kwargs)
        Dense.__init__ = patched_dense_init

        # Patch InputLayer to ignore 'optional'
        original_input_from_config = InputLayer.from_config
        @classmethod
        def patched_input_from_config(cls, config):
            config.pop('optional', None)
            return original_input_from_config(config)
        InputLayer.from_config = patched_input_from_config
        
        loaded_model = tf.keras.models.load_model(MODEL_PATH, compile=False)
        print("Model loaded successfully!")
    except Exception as e:
        print(f"Failed to load model: {e}")

@app.get("/")
def read_root():
    return {"message": "AI Garbage Detection API is running"}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        if loaded_model is None:
            return JSONResponse(status_code=503, content={"success": False, "message": "Model not loaded yet"})

        # Read image
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Resize image
        IMG_HEIGHT = 224
        IMG_WIDTH = 224
        img = img.resize((IMG_WIDTH, IMG_HEIGHT))
        
        # Preprocess
        img_array = tf.keras.utils.img_to_array(img)
        img_array = tf.expand_dims(img_array, 0)
        img_array = img_array / 255.0

        # Predict
        prediction = loaded_model.predict(img_array, verbose=0)
        confidence = float(prediction[0][0])
        predicted_label = int(np.round(confidence))

        # Assuming true label = 1 means garbage
        is_garbage = (predicted_label == 1)
        
        return {
            "success": True,
            "is_garbage": is_garbage,
            "confidence": confidence,
            "prediction_value": predicted_label
        }

    except Exception as e:
        print(f"Prediction Error: {e}")
        return JSONResponse(
            status_code=500,
            content={"success": False, "message": str(e)}
        )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)