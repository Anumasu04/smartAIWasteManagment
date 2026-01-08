import requests

# AI server endpoint
url = "http://127.0.0.1:5000/predict"

# Image captured by ESP32 (simulation)
image_path = "test.jpg"

with open(image_path, "rb") as image:
    response = requests.post(url, files={"image": image})

result = response.json()
print("AI Response:", result)
# Servo decision logic
if result["waste_type"] == "plastic":
    print("🔵 OPEN PLASTIC BIN")
elif result["waste_type"] == "organic":
    print("🟢 OPEN ORGANIC BIN")
else:
    print("❌ UNKNOWN WASTE")
