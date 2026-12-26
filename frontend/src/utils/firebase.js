import { initializeApp } from "firebase/app";
import {
    getAuth,
    GoogleAuthProvider
} from "firebase/auth";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
    authDomain: "fresherai-507816.firebaseapp.com",
    projectId: "fresherai-507816",
    storageBucket: "fresherai-507816.firebasestorage.app",
    messagingSenderId: "97019125306",
    appId: "1:97019125306:web:d635749a05e29d1ccb1f03",
    measurementId: "G-BVFX9K458L"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();

provider.setCustomParameters({
    prompt: "select_account"
});

export { auth, provider };