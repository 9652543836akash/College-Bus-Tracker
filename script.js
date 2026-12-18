// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAhlKL1jAKV_pBhAZR6d5cVupX8j2oiupE",
  authDomain: "collegebustracker-2e446.firebaseapp.com",
  databaseURL: "https://collegebustracker-2e446-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "collegebustracker-2e446",
  storageBucket: "collegebustracker-2e446.firebasestorage.app",
  messagingSenderId: "914529101744",
  appId: "1:914529101744:web:0c413f0f1186c65732d875",
  measurementId: "G-C1877H7S8F"
};
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const database = firebase.database();
function sendLocation(position) {
  function receiveLocation() {
    if (!currentUser || currentUser.uid !== VIEWER_UID) {
        return;
    }

    database.ref("busLocations/testBus").on("value", function(snapshot) {
        const data = snapshot.val();

        if (data) {
            initializeMap(data.latitude, data.longitude);

            coordinates.textContent =
                "Latitude: " + data.latitude.toFixed(6) +
                " | Longitude: " + data.longitude.toFixed(6);

            statusText.textContent = "Friend's Bus Location Received";
        }
    });
  }
    if (!currentUser || currentUser.uid !== SENDER_UID) {
        return;
    }

    database.ref("busLocations/testBus").set({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        updatedAt: Date.now()
    });
}
const statusText = document.getElementById("status");
const coordinates = document.getElementById("coordinates");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authStatus = document.getElementById("authStatus");
loginBtn.addEventListener("click", function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    auth.signInWithEmailAndPassword(email, password)
        .then(() => {
            authStatus.textContent = "Login successful";
        })
        .catch(error => {
            authStatus.textContent = error.message;
        });
});

logoutBtn.addEventListener("click", function () {
    auth.signOut()
        .then(() => {
            authStatus.textContent = "Logged out";
        });
});
const SENDER_UID = "YOUR_FRIEND_UID";
const VIEWER_UID = "YOUR_POCO_UID";
let currentUser = null;

auth.onAuthStateChanged(function (user) {
    currentUser = user;

    if (user) {
    authStatus.textContent = "Logged in: " + user.email;

    if (user.uid === VIEWER_UID) {
        receiveLocation();
    }
} else {
    authStatus.textContent = "Not logged in";
    }
});
let watchId = null;
let map = null;
let marker = null;

function initializeMap(lat, lon) {
    if (!map) {
        map = L.map("map").setView([lat, lon], 16);

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution: "&copy; OpenStreetMap contributors"
            }
        ).addTo(map);

        marker = L.marker([lat, lon]).addTo(map);
        marker.bindPopup("Your GPS location").openPopup();
    } else {
        marker.setLatLng([lat, lon]);
        map.setView([lat, lon], 16);
    }
}

startBtn.addEventListener("click", function () {

    if (!navigator.geolocation) {
        statusText.textContent = "GPS is not supported";
        return;
    }

    statusText.textContent = "Getting GPS location...";

    watchId = navigator.geolocation.watchPosition(
        function (position) {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
          sendLocation(position);

            initializeMap(lat, lon);

            coordinates.textContent =
                "Latitude: " + lat.toFixed(6) +
                " | Longitude: " + lon.toFixed(6);

            statusText.textContent = "GPS Tracking Active";
        },

        function (error) {
            statusText.textContent =
                "GPS Error: " + error.message;
        },

        {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 15000
        }
    );
});

stopBtn.addEventListener("click", function () {

    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }

    statusText.textContent = "Tracking Stopped";
});
