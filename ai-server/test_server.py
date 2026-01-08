import requests

# Test the AI server
url = "http://127.0.0.1:5000/predict"
image_path = "test.jpg"

print("Testing AI server...")
with open(image_path, "rb") as image:
    response = requests.post(url, files={"image": image})

if response.status_code == 200:
    result = response.json()
    print("\n✅ AI Server Response:")
    print(f"   Waste Type: {result['waste_type']}")
    print(f"   Confidence: {result['confidence']}")
else:
    print(f"\n❌ Error: {response.status_code}")
    print(response.text)
