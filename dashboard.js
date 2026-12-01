
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

console.log("GUARDIA Dashboard Started!");

const parentName = document.getElementById("parentName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const logoutBtn = document.getElementById("logoutBtn");

onAuthStateChanged(auth, async (user) => {

    console.log("Login status:", user);

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    // Show Firebase account details immediately
    const name = user.displayName || "Parent";
    const email = user.email || "No email";

    parentName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = email;

    // Get additional parent details from Firestore
    try {

        const parentRef = doc(db, "parents", user.uid);
        const parentSnapshot = await getDoc(parentRef);

        if (parentSnapshot.exists()) {

            const data = parentSnapshot.data();

            parentName.textContent = data.name || name;
            profileName.textContent = data.name || name;
            profileEmail.textContent = data.email || email;

        }

        console.log("Parent details loaded!");

    } catch (error) {

        console.error("Firestore Error:", error);
        console.log("Showing Firebase account details instead.");

    }

});

// Logout button
if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        try {

            await signOut(auth);
            window.location.href = "login.html";

        } catch (error) {

            console.error("Logout Error:", error);
            alert("Logout failed. Please try again.");

        }

    });

}
