import torch
import timm
from torchvision import transforms
from PIL import Image

# Load model
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = timm.create_model('efficientnet_b4', pretrained=False, num_classes=9)
checkpoint = torch.load("best_efficientnet_b4_binary.pth", map_location=device)
model.load_state_dict(checkpoint, strict=False)
model = model.to(device)
model.eval()

# Preprocessing
transform = transforms.Compose([
    transforms.Resize((380, 380)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Load test image
img = Image.open("test.jpg").convert("RGB")
img_tensor = transform(img).unsqueeze(0).to(device)

# Get predictions
with torch.no_grad():
    outputs = model(img_tensor)
    probabilities = torch.nn.functional.softmax(outputs, dim=1)[0]

# Write to file
with open("class_probabilities.txt", "w") as f:
    f.write("MODEL OUTPUT - ALL CLASS PROBABILITIES\n")
    f.write("="*70 + "\n\n")
    
    for i, prob in enumerate(probabilities):
        f.write(f"Class {i}: {prob.item()*100:6.2f}%\n")
    
    max_idx = torch.argmax(probabilities).item()
    max_prob = probabilities[max_idx].item()
    
    f.write("\n" + "="*70 + "\n")
    f.write(f"HIGHEST: Class {max_idx} with {max_prob*100:.2f}%\n")
    f.write("="*70 + "\n")

print("Results written to class_probabilities.txt")
print(f"Highest prediction: Class {max_idx} with {max_prob*100:.2f}%")
