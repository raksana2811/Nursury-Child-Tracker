
/* ======================================
   GUARDIA GPS SIMULATION
   Simulated Child Location Tracking
====================================== */

// Starting location: Colombo
const startLocation = {
    lat: 6.9271,
    lng: 79.8612
};

// Current child location
let childLocation = {
    lat: startLocation.lat,
    lng: startLocation.lng
};

// GPS variables
let gpsInterval = null;
let movementStep = 0;

// HTML elements
const latitudeElement = document.getElementById("latitude");
const longitudeElement = document.getElementById("longitude");
const safetyStatus = document.getElementById("safetyStatus");
const gpsAlert = document.getElementById("gpsAlert");
const gpsStatus = document.getElementById("gpsStatus");

const startButton = document.getElementById("startGPS");
const stopButton = document.getElementById("stopGPS");

// Check Leaflet availability
if (typeof L === "undefined") {

    gpsStatus.textContent =
        "Map library failed to load. Check your internet connection.";

    throw new Error("Leaflet library is not available.");

}


// ======================================
// INITIALIZE MAP
// ======================================

const map = L.map("map").setView(
    [startLocation.lat, startLocation.lng],
    16
);

// OpenStreetMap tiles
L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap contributors"
    }
).addTo(map);


// ======================================
// CHILD LOCATION MARKER
// ======================================

const childMarker = L.marker([
    childLocation.lat,
    childLocation.lng
]).addTo(map);

childMarker.bindPopup(
    "<b>GUARDIA Child Watch</b><br>Simulated GPS Location"
);


// ======================================
// SAFE ZONE
// ======================================

const safeZone = L.circle(
    [startLocation.lat, startLocation.lng],
    {
        radius: 150,
        color: "#078b8e",
        fillColor: "#078b8e",
        fillOpacity: 0.15
    }
).addTo(map);

safeZone.bindPopup("GUARDIA Designated Safe Zone");


// ======================================
// UPDATE GPS INFORMATION
// ======================================

function updateGPSDisplay() {

    latitudeElement.textContent =
        childLocation.lat.toFixed(6);

    longitudeElement.textContent =
        childLocation.lng.toFixed(6);

    childMarker.setLatLng([
        childLocation.lat,
        childLocation.lng
    ]);

    // Calculate distance from safe zone
    const distance = map.distance(
        safeZone.getLatLng(),
        childMarker.getLatLng()
    );

    // Check whether child is safe
    if (distance <= 150) {

        safetyStatus.textContent = "SAFE";
        safetyStatus.style.color = "green";

        gpsAlert.textContent =
            "✅ Child is inside the designated safe zone.";

        gpsAlert.style.background = "#e6f7ee";
        gpsAlert.style.color = "#16834a";

    } else {

        safetyStatus.textContent = "OUTSIDE SAFE ZONE";
        safetyStatus.style.color = "red";

        gpsAlert.textContent =
            "🚨 ALERT! Child has moved outside the safe zone.";

        gpsAlert.style.background = "#fde8e7";
        gpsAlert.style.color = "#c0392b";

    }

}


// ======================================
// SIMULATE CHILD MOVEMENT
// ======================================

function moveChild() {

    movementStep++;

    // Move the simulated child gradually
    childLocation.lat += 0.00015;
    childLocation.lng += 0.00012;

    // Update marker and safety information
    updateGPSDisplay();

    // Follow child on map
    map.panTo([
        childLocation.lat,
        childLocation.lng
    ]);

    console.log(
        "Simulated GPS:",
        childLocation.lat,
        childLocation.lng
    );

}


// ======================================
// START GPS SIMULATION
// ======================================

function startSimulation() {

    if (gpsInterval !== null) {
        return;
    }

    gpsStatus.textContent =
        "🟢 GPS Simulator Connected - Moving";

    gpsInterval = setInterval(moveChild, 3000);

    console.log("GUARDIA GPS Simulation Started");

}


// ======================================
// STOP GPS SIMULATION
// ======================================

function stopSimulation() {

    if (gpsInterval !== null) {

        clearInterval(gpsInterval);

        gpsInterval = null;

    }

    gpsStatus.textContent =
        "⏸️ GPS Simulation Paused";

    console.log("GUARDIA GPS Simulation Stopped");

}


// ======================================
// BUTTON EVENTS
// ======================================

startButton.addEventListener(
    "click",
    startSimulation
);

stopButton.addEventListener(
    "click",
    stopSimulation
);


// ======================================
// INITIAL DISPLAY
// ======================================

updateGPSDisplay();

console.log("GUARDIA GPS System Ready!");
