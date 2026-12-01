
import { initializeApp } from
"https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyC3JlL5-r2gUNttuZCA7a_pVk0HaRs6Uc8",
    authDomain: "guardia-95aa6.firebaseapp.com",
    projectId: "guardia-95aa6",
    storageBucket: "guardia-95aa6.firebasestorage.app",
    messagingSenderId: "646827587413",
    appId: "1:646827587413:web:7781d130368f01bf5a21dc"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

console.log("Guardia Firebase Connected!");
