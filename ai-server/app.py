from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
import torch.nn as nn
from torchvision.models import efficientnet_b4
from torchvision import transforms

app = Flask(__name__)
CORS(app)

# Device configuration
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Load EfficientNet-B4 model (MATCHING COLAB EXACTLY)
print("Loading EfficientNet-B4 model...")
model = efficientnet_b4(pretrained=False)

# 🔥 IMPORTANT: Modify classifier for 2 output neurons (binary classification)
model.classifier[1] = nn.Linear(model.classifier[1].in_features, 2)

# Load the trained weights
checkpoint = torch.load("best_efficientnet_b4_binary.pth", map_location=device)
model.load_state_dict(checkpoint)
model = model.to(device)
model.eval()
print("✅ Model loaded successfully")

# Class names - Binary classification (MATCHING COLAB)
class_names = ["Biodegradable", "Non-Biodegradable"]

# Image preprocessing for EfficientNetB4
# Using ImageNet normalization standards
transform = transforms.Compose([
    transforms.Resize((380, 380)),  # EfficientNetB4 standard size
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

@app.route("/")
def home():
    return "AI Server is running successfully with EfficientNetB4"

@app.route("/predict", methods=["POST"])
def predict():
    image_file = request.files.get("image")
    if not image_file:
        return jsonify({"error": "No image received"}), 400

    try:
        # Load and preprocess image
        img = Image.open(image_file).convert("RGB")
        img_tensor = transform(img).unsqueeze(0).to(device)
        
        # Predict
        with torch.no_grad():
            outputs = model(img_tensor)
            probabilities = torch.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
        
        # Get prediction
        waste_type = class_names[predicted.item()]
        confidence_score = round(confidence.item(), 2)
        
        return jsonify({
            "waste_type": waste_type,
            "confidence": confidence_score
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)
