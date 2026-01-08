import firebase_admin
from firebase_admin import credentials, db
import random
import time

cred = credentials.Certificate("firebase_key.json")
firebase_admin.initialize_app(cred, {
    "databaseURL": "https://smartwasteai-ca944-default-rtdb.asia-southeast1.firebasedatabase.app"
})

print("ESP32 Simulator Running...")

bins = {
    "bin_001": (17.491047351336547, 78.70203070230929),
    "bin_002": (17.3900, 78.4800),
    "bin_003": (17.3800, 78.4900)
}

while True:
    for bin_id, (lat, lng) in bins.items():
        fill = random.randint(30, 100)

        status = "EMPTY"
        if fill >= 75:
            status = "FULL"
        elif fill >= 40:
            status = "MEDIUM"

        db.reference(f"bins/{bin_id}").update({
            "fill_level": fill,
            "status": status,
            "assigned_to": "driver_001" if status == "FULL" else "",
            "locked": False,
            "locked_by": "",
            "location": {
                "lat": lat,
                "lng": lng
            }
        })

        print(f"{bin_id} → {fill}% {status}")

    time.sleep(5)
