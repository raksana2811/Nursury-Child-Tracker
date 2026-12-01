
import { auth, db } from "./firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const alertHistory = document.getElementById("alertHistory");

let unsubscribeAlerts = null;

onAuthStateChanged(auth, (user) => {

    if (unsubscribeAlerts) {
        unsubscribeAlerts();
        unsubscribeAlerts = null;
    }

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const alertsRef = collection(
        db,
        "parents",
        user.uid,
        "alerts"
    );

    const alertsQuery = query(
        alertsRef,
        orderBy("createdAt", "desc")
    );

    unsubscribeAlerts = onSnapshot(
        alertsQuery,
        (snapshot) => {

            alertHistory.replaceChildren();

            if (snapshot.empty) {

                const emptyMessage = document.createElement("p");

                emptyMessage.className = "history-empty";

                emptyMessage.textContent =
                    "No emergency alerts have been recorded.";

                alertHistory.appendChild(emptyMessage);

                return;
            }

            snapshot.forEach((alertDoc) => {

                const alertData = alertDoc.data();

                const item = document.createElement("article");
                item.className = "history-item";

                const title = document.createElement("strong");

                title.textContent =
                    alertData.type === "SOS"
                    ? "🚨 Emergency SOS Alert"
                    : "Emergency Alert";

                const message = document.createElement("p");

                message.textContent =
                    alertData.message || "Emergency alert received.";

                const status = document.createElement("p");

                status.textContent =
                    "Status: " + (alertData.status || "NEW");

                const time = document.createElement("p");

                time.className = "history-meta";

                if (alertData.createdAt &&
                    alertData.createdAt.toDate) {

                    time.textContent =
                        "Received: " +
                        alertData.createdAt.toDate().toLocaleString();

                } else {

                    time.textContent = "Received: Saving timestamp...";
                }

                item.append(title, message, status, time);

                alertHistory.appendChild(item);

            });

        },
        (error) => {

            console.error("Error loading SOS history:", error);

            alertHistory.replaceChildren();

            const errorMessage = document.createElement("p");

            errorMessage.className = "history-error";

            errorMessage.textContent =
                "Unable to load alert history. Please check your connection and Firestore rules.";

            alertHistory.appendChild(errorMessage);
        }
    );

});
