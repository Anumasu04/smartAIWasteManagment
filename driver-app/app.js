// 🔥 Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDVdJeLfdjoIv-riQQIAsKXJ_lQO86sCa4",
  authDomain: "smartwasteai-ca944.firebaseapp.com",
  databaseURL: "https://smartwasteai-ca944-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smartwasteai-ca944",
  storageBucket: "smartwasteai-ca944.firebasestorage.app",
  messagingSenderId: "151225644358",
  appId: "1:151225644358:web:0fa758ced4be1d6651a147"
};

firebase.initializeApp(firebaseConfig);
const binsRef = firebase.database().ref("bins");

// 🗺️ Map setup
const map = L.map("map").setView([17.3850, 78.4867], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

const binList = document.getElementById("binList");
const markers = {};
const alertedBins = {};          // prevent repeat alerts
const navigationStarted = {};    // track navigation status

// 📍 Start Google Maps navigation with GPS origin
function startNavigation(binId, lat, lng) {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    position => {
      const driverLat = position.coords.latitude;
      const driverLng = position.coords.longitude;

      const navUrl =
        `https://www.google.com/maps/dir/?api=1` +
        `&origin=${driverLat},${driverLng}` +
        `&destination=${lat},${lng}` +
        `&travelmode=driving`;

      window.open(navUrl, "_blank");
      navigationStarted[binId] = true;
    },
    () => {
      alert("Please allow location access to start navigation");
    }
  );
}

// 🔄 Listen for assigned bins
binsRef.on("value", snapshot => {
  binList.innerHTML = "";

  snapshot.forEach(child => {
    const binId = child.key;
    const data = child.val();

    // ✅ Only bins assigned to this driver
    if (data.assigned === true && data.assigned_to === "driver_001") {

      // 🚨 Alert only once
      if (!alertedBins[binId]) {
        const go = confirm(
          "🚨 NEW BIN ASSIGNED!\n\n" +
          "Bin ID: " + binId + "\n" +
          "Fill Level: " + data.fill_level + "%\n\n" +
          "Press OK to start navigation"
        );

        if (go) {
          startNavigation(
            binId,
            data.location.lat,
            data.location.lng
          );
        }

        alertedBins[binId] = true;
      }

      // 🧱 Bin card
      const div = document.createElement("div");
      div.className = "bin";
      div.innerHTML = `
        <b>Bin ID:</b> ${binId}<br>
        <b>Fill Level:</b> ${data.fill_level}%<br>
        ${
          navigationStarted[binId]
            ? `<button onclick="markDone('${binId}')">✔ Collected</button>`
            : `<small>📍 Navigate to bin to enable collection</small>`
        }
      `;
      binList.appendChild(div);

      // 📌 Map marker
      const lat = data.location.lat;
      const lng = data.location.lng;

      if (!markers[binId]) {
        markers[binId] = L.marker([lat, lng])
          .addTo(map)
          .bindPopup(`🚨 Bin ${binId} assigned`);
      }
    }
  });
});

// ✔ Mark bin as collected
function markDone(binId) {
  firebase.database().ref("bins/" + binId).update({
    fill_level: 0,
    assigned: false,
    assigned_to: "",
    last_collected: new Date().toISOString()
  });

  delete alertedBins[binId];
  delete navigationStarted[binId];

  if (markers[binId]) {
    map.removeLayer(markers[binId]);
    delete markers[binId];
  }
}
