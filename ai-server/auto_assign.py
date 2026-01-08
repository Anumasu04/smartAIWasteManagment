import firebase_admin
from firebase_admin import credentials, db
import time

cred = credentials.Certificate("firebase_key.json")

firebase_admin.initialize_app(cred, {
    "databaseURL": "https://smartwasteai-ca944-default-rtdb.asia-southeast1.firebasedatabase.app"
})

print("🤖 Auto Assignment Service Started")

bins_ref = db.reference("bins")

while True:
    bins = bins_ref.get()

    if bins:
        for bin_id, data in bins.items():
            fill = data.get("fill_level", 0)
            assigned = data.get("assigned", False)

            if fill >= 75 and not assigned:
                print(f"🚨 Auto-assigning {bin_id} to driver_001")

                bins_ref.child(bin_id).update({
                    "assigned": True,
                    "assigned_to": "driver_001"
                })

    time.sleep(5)
