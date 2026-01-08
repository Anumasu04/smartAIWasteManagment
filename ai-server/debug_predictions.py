import torch
import timm
from torchvision import transforms
from PIL import Image
import numpy as np

# Device configuration
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Load model
print("Loading model...")
model = timm.create_model('efficientnet_b4', pretrained=False, num_classes=9)
checkpoint = torch.load("best_efficientnet_b4_binary.pth", map_location=device)
model.load_state_dict(checkpoint, strict=False)
model = model.to(device)
model.eval()

# Try different class orders
class_orders = {
    "alphabetical": ["batteries", "clothes", "e-waste", "glass", "light bulbs", "metal", "organic", "paper", "plastic"],
    "folder_order": ["batteries", "clothes", "e-waste", "glass", "light_bulbs", "metal", "organic", "paper", "plastic"],
}

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((380, 380)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Load test image
img = Image.open("test.jpg").convert("RGB")
img_tensor = transform(img).unsqueeze(0).to(device)

# Predict
with torch.no_grad():
    outputs = model(img_tensor)
    probabilities = torch.nn.functional.softmax(outputs, dim=1)[0]

print("\n" + "="*60)
print("PREDICTION PROBABILITIES FOR ALL CLASSES:")
print("="*60)

for name, classes in class_orders.items():
    print(f"\n{name.upper()} ORDER:")
    for i, (cls, prob) in enumerate(zip(classes, probabilities)):
        print(f"  [{i}] {cls:15s}: {prob.item()*100:6.2f}%")
    
    max_idx = torch.argmax(probabilities).item()
    print(f"\n  → Predicted: {classes[max_idx]} ({probabilities[max_idx].item()*100:.2f}%)")
