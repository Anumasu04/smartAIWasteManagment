/***********************
 * FIREBASE INIT
 ***********************/
firebase.initializeApp({
  apiKey: "AIzaSyDVdJeLfdjoIv-riQQIAsKXJ_lQO86sCa4",
  authDomain: "smartwasteai-ca944.firebaseapp.com",
  databaseURL: "https://smartwasteai-ca944-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smartwasteai-ca944"
});

/***********************
 * UNIQUE DRIVER ID
 ***********************/
let driverId = localStorage.getItem("driverId");
if (!driverId) {
  driverId = "driver_" + Math.floor(Math.random() * 100000);
  localStorage.setItem("driverId", driverId);
}

const binsRef = firebase.database().ref("bins");
const driverRef = firebase.database().ref("drivers/" + driverId);

/***********************
 * STATE
 ***********************/
let currentJob = localStorage.getItem("currentJob");
let navigating = false;
let alertShownForBin = {};

let driverMarker = null;
let routeLine = null;

/***********************
 * MAP
 ***********************/
const map = L.map("map").setView([17.385, 78.4867], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

/***********************
 * DRIVER GPS (LIVE)
 ***********************/
navigator.geolocation.watchPosition(
  pos => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    driverRef.update({
      lat,
      lng,
      status: currentJob ? "NAVIGATING" : "ON_DUTY",
      updated_at: new Date().toISOString()
    });

    if (!driverMarker) {
      driverMarker = L.marker([lat, lng], {
        icon: L.icon({
          iconUrl: "https://maps.gstatic.com/mapfiles/ms2/micons/truck.png",
          iconSize: [40, 40]
        })
      }).addTo(map).bindPopup("🚛 You");
      map.setView([lat, lng], 14);
    } else {
      driverMarker.setLatLng([lat, lng]);
    }
  },
  () => alert("⚠️ Please enable GPS"),
  { enableHighAccuracy: true }
);

/***********************
 * BIN AUTO ASSIGN
 ***********************/
binsRef.on("child_added", handleBin);
binsRef.on("child_changed", handleBin);

function handleBin(snap) {
  const binId = snap.key;
  const d = snap.val();
  if (!d) return;

  // Reset alert when bin resets
  if (d.status !== "FULL") {
    alertShownForBin[binId] = false;
    return;
  }

  // Resume job after refresh
  if (d.assigned_to === driverId && !navigating) {
    currentJob = binId;
    navigating = true;
    localStorage.setItem("currentJob", binId);
    startNavigation(d.location.lat, d.location.lng);
    return;
  }

  // Ignore if locked by other driver
  if (d.locked && d.assigned_to !== driverId) return;

  // Ignore if already busy
  if (currentJob) return;

  // Prevent popup spam
  if (alertShownForBin[binId]) return;
  alertShownForBin[binId] = true;

  if (confirm(`🚨 ${binId} is FULL\nAccept job?`)) {
    const binRef = firebase.database().ref("bins/" + binId);

    binRef.transaction(bin => {
      if (!bin || bin.locked) return;
      bin.locked = true;
      bin.assigned_to = driverId;
      return bin;
    }, (_, committed) => {
      if (committed) {
        currentJob = binId;
        navigating = true;
        localStorage.setItem("currentJob", binId);
        startNavigation(d.location.lat, d.location.lng);
      } else {
        alertShownForBin[binId] = false;
      }
    });
  } else {
    alertShownForBin[binId] = false;
  }
}

/***********************
 * ROUTE DRAWING
 ***********************/
async function startNavigation(binLat, binLng) {
  navigator.geolocation.getCurrentPosition(async pos => {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${pos.coords.longitude},${pos.coords.latitude};${binLng},${binLat}` +
      `?overview=full&geometries=geojson`;

    const res = await fetch(url);
    const data = await res.json();

    const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);

    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline(coords, { color: "blue", weight: 5 }).addTo(map);

    driverRef.update({
      route: coords,
      status: "NAVIGATING"
    });

    navigating = true;
    updateJobUI();   // 🔥 THIS MAKES BUTTON APPEAR
  });
}

/***********************
 * COLLECT BIN
 ***********************/
function collect() {
  if (!currentJob) return;

  firebase.database().ref("bins/" + currentJob).update({
    fill_level: 0,
    status: "EMPTY",
    locked: false,
    assigned_to: "",
    last_collected: new Date().toISOString()
  });

  driverRef.update({
    route: null,
    status: "ON_DUTY"
  });

  if (routeLine) {
    map.removeLayer(routeLine);
    routeLine = null;
  }

  navigating = false;
  currentJob = null;
  alertShownForBin = {};
  localStorage.removeItem("currentJob");

  updateJobUI();
  alert("✅ Bin collected");
}

/***********************
 * DRIVER UI (COLLECT BUTTON)
 ***********************/
function updateJobUI() {
  const div = document.getElementById("jobControls");
  if (!div) return;

  if (currentJob && navigating) {
    div.innerHTML = `
      <button onclick="collect()" style="
        padding:14px;
        background:#28a745;
        color:white;
        border:none;
        border-radius:8px;
        font-size:16px;
        width:100%;
        margin-top:10px;
      ">
        ✔ Collected
      </button>
    `;
  } else {
    div.innerHTML = "";
  }
}

/***********************
 * RESTORE UI AFTER REFRESH
 ***********************/
if (currentJob) {
  navigating = true;
  updateJobUI();
}
