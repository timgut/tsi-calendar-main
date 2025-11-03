// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCBZw1f6K9LATVfNJkvxS_q0WmrRwejwdk",
  authDomain: "tsi-db-6edf1.firebaseapp.com",
  projectId: "tsi-db-6edf1",
  storageBucket: "tsi-db-6edf1.appspot.com",
  messagingSenderId: "33258502624",
  appId: "1:33258502624:web:393c15a54bef4a8f655385",
  measurementId: "G-9Y4FT88FDJ",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);

export { db };
