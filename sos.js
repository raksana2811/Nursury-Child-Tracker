
import { auth, db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const sosButton = document.getElementById("sosButton");
const sosMessage = document.getElementById("sosMessage");

let currentUser = null;

onAuthStateChanged(auth, (user) => {
    currentUser = user;

    if (!user) {
        window.location.href = "login.html";
    }
});

sosButton.addEventListener("click", async () => {

    if (!currentUser) {
        alert("Please log in first.");
        return;
    }

    const confirmSOS = confirm(
        "Are you sure you want to send an emergency SOS alert?"
    );

    if (!confirmSOS) return;

    sosButton.disabled = true;
    sosButton.textContent = "Sending Alert...";

    try {

        await addDoc(
            collection(db, "parents", currentUser.uid, "alerts"),
            {
                type: "SOS",
                message: "Emergency SOS alert activated!",
                status: "NEW",
                createdAt: serverTimestamp()
            }
        );

        sosMessage.textContent =
            "🚨 SOS ALERT SAVED SUCCESSFULLY!";

        sosMessage.classList.add("active");

        alert("GUARDIA: SOS alert saved successfully!");

    } catch (error) {

        console.error("SOS Error:", error);

        sosMessage.textContent =
            "Unable to save SOS alert. Please try again.";

        alert("Error: " + error.message);

    } finally {

        sosButton.disabled = false;
        sosButton.textContent = "🚨 SEND SOS ALERT";

    }

});
