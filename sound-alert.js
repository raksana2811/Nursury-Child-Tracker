
import { auth, db } from "./firebase.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

let audioContext;
let soundEnabled = false;
let unsubscribe = null;
const seenAlertIds = new Set();

const enableButton = document.getElementById("enableSoundBtn");
const soundStatus = document.getElementById("soundStatus");

// Enable audio after the parent clicks the button
enableButton.addEventListener("click", async () => {
    try {
        audioContext = audioContext || new AudioContext();
        await audioContext.resume();

        soundEnabled = true;
        soundStatus.textContent = "✅ Emergency sound enabled";
        enableButton.textContent = "🔊 Sound Enabled";

        playEmergencySound();
    } catch (error) {
        console.error("Audio error:", error);
        soundStatus.textContent = "Unable to enable sound.";
    }
});

// Play emergency sound
function playEmergencySound() {
    if (!audioContext || !soundEnabled) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);

    gain.gain.setValueAtTime(0.25, audioContext.currentTime);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();

    oscillator.stop(audioContext.currentTime + 1.5);
}

// Listen for new SOS alerts
onAuthStateChanged(auth, (user) => {
    if (unsubscribe) unsubscribe();

    if (!user) return;

    const alertsRef = collection(db, "parents", user.uid, "alerts");
    const sosQuery = query(alertsRef, where("type", "==", "SOS"));

    let initialSnapshot = true;

    unsubscribe = onSnapshot(sosQuery, (snapshot) => {
        if (initialSnapshot) {
            snapshot.forEach((doc) => seenAlertIds.add(doc.id));
            initialSnapshot = false;
            return;
        }

        snapshot.docChanges().forEach((change) => {
            if (change.type === "added" &&
                !seenAlertIds.has(change.doc.id)) {

                seenAlertIds.add(change.doc.id);

                if (change.doc.data().status === "NEW") {
                    playEmergencySound();
                    soundStatus.textContent = "🚨 New SOS alert received!";
                }
            }
        });
    }, (error) => {
        console.error("SOS sound listener error:", error);
    });
});
