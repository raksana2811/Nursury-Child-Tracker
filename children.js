
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    updateDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// HTML elements
const childForm = document.getElementById("childForm");
const addChildForm = document.getElementById("addChildForm");
const childList = document.getElementById("childList");
const message = document.getElementById("message");

const childIdInput = document.getElementById("childId");
const childNameInput = document.getElementById("childName");
const childDOBInput = document.getElementById("childDOB");
const childGenderInput = document.getElementById("childGender");

const showFormBtn = document.getElementById("showFormBtn");
const cancelBtn = document.getElementById("cancelBtn");

// Get Save button even if its ID is missing
const saveChildBtn = addChildForm.querySelector(
    'button[type="submit"]'
);

let currentUser = null;

// Display messages
function showMessage(text, color = "black") {
    message.textContent = text;
    message.style.color = color;
}

// Reset form
function resetChildForm() {
    addChildForm.reset();
    childIdInput.value = "";
    saveChildBtn.textContent = "Save Child";
}

// Open Add Child form
showFormBtn.addEventListener("click", () => {
    resetChildForm();
    childForm.style.display = "block";
    showMessage("");
    childNameInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Cancel form
cancelBtn.addEventListener("click", () => {
    childForm.style.display = "none";
    resetChildForm();
    showMessage("");
});

// Check login status
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;
    await loadChildren();
});

// Load child profiles
async function loadChildren() {
    if (!currentUser) return;

    try {
        const childrenRef = collection(
            db,
            "parents",
            currentUser.uid,
            "children"
        );

        const snapshot = await getDocs(childrenRef);

        childList.innerHTML = "";

        if (snapshot.empty) {
            childList.innerHTML = "<p>No children added yet.</p>";
            return;
        }

        snapshot.forEach((childDoc) => {
            const child = childDoc.data();

            const card = document.createElement("div");
            card.className = "child-card";

            const heading = document.createElement("h3");
            heading.textContent = "👶 " + child.name;

            const dob = document.createElement("p");
            dob.textContent = "Date of Birth: " + child.dob;

            const gender = document.createElement("p");
            gender.textContent = "Gender: " + child.gender;

            // Edit button
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "save-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                // Open the form
                childForm.style.display = "block";

                // Fill existing child details
                childNameInput.value = child.name || "";
                childDOBInput.value = child.dob || "";
                childGenderInput.value = child.gender || "";

                // Store child document ID
                childIdInput.value = childDoc.id;

                // Change button text
                saveChildBtn.textContent = "Update Child";

                showMessage("Editing child profile.", "#078b8e");

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                childNameInput.focus();
            });

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {
                const confirmed = confirm(
                    "Are you sure you want to delete this child?"
                );

                if (!confirmed) return;

                try {
                    await deleteDoc(
                        doc(
                            db,
                            "parents",
                            currentUser.uid,
                            "children",
                            childDoc.id
                        )
                    );

                    showMessage(
                        "Child profile deleted successfully!",
                        "green"
                    );

                    await loadChildren();

                } catch (error) {
                    console.error("Delete Error:", error);
                    showMessage(
                        "Unable to delete child. Please try again.",
                        "red"
                    );
                }
            });

            card.append(
                heading,
                dob,
                gender,
                editButton,
                deleteButton
            );

            childList.appendChild(card);
        });

    } catch (error) {
        console.error("Load Children Error:", error);
        childList.textContent = "Unable to load children.";
    }
}

// Add or update child profile
addChildForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        showMessage("Please log in first.", "red");
        return;
    }

    const name = childNameInput.value.trim();
    const dob = childDOBInput.value;
    const gender = childGenderInput.value;

    // Validate fields
    if (!name || !dob || !gender) {
        showMessage("Please complete all fields.", "red");
        return;
    }

    // Validate date
    const selectedDate = new Date(dob + "T00:00:00");
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (selectedDate > today) {
        showMessage(
            "Date of birth cannot be in the future.",
            "red"
        );
        return;
    }

    const childId = childIdInput.value;

    try {
        saveChildBtn.disabled = true;

        if (childId) {
            showMessage("Updating child profile...", "blue");

            await updateDoc(
                doc(
                    db,
                    "parents",
                    currentUser.uid,
                    "children",
                    childId
                ),
                {
                    name: name,
                    dob: dob,
                    gender: gender
                }
            );

            showMessage(
                "Child profile updated successfully!",
                "green"
            );

        } else {
            showMessage("Saving child profile...", "blue");

            await addDoc(
                collection(
                    db,
                    "parents",
                    currentUser.uid,
                    "children"
                ),
                {
                    name: name,
                    dob: dob,
                    gender: gender,
                    createdAt: serverTimestamp()
                }
            );

            showMessage(
                "Child profile saved successfully!",
                "green"
            );
        }

        resetChildForm();
        childForm.style.display = "none";

        await loadChildren();

    } catch (error) {
        console.error("Save/Update Error:", error);

        showMessage(
            "Unable to save changes: " + error.message,
            "red"
        );

    } finally {
        saveChildBtn.disabled = false;
    }
});
