
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

console.log("Guardia Authentication Loaded!");

// Display messages on the page
function showMessage(message, color = "red") {
    const messageElement = document.getElementById("message");

    if (messageElement) {
        messageElement.textContent = message;
        messageElement.style.color = color;
    } else {
        alert(message);
    }
}

// PARENT REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            showMessage("Creating your account...", "blue");

            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = userCredential.user;

            await updateProfile(user, {
                displayName: name
            });

            await setDoc(doc(db, "parents", user.uid), {
                name: name,
                email: email,
                createdAt: serverTimestamp()
            });

            showMessage(
                "Account created successfully!",
                "green"
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            console.error("Registration Error:", error);

            showMessage(error.message);

        }

    });

}

// PARENT LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        console.log("LOGIN BUTTON CLICKED!");

console.log("Email:", document.getElementById("email").value);

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            showMessage("Logging in...", "blue");

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            showMessage("Login successful!", "green");

            window.location.href = "dashboard.html";

        } catch (error) {

            console.error("Login Error:", error);

            showMessage(
                "Login failed. Please check your email and password."
            );

        }

    });

}
