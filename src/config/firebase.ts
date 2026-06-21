import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyA21hcWg1EuqTYnNE2RZFAUthI51dLNlZs",
  authDomain: "laughed-paid.firebaseapp.com",
  projectId: "laughed-paid",
  storageBucket: "laughed-paid.firebasestorage.app",
  messagingSenderId: "906068349482",
  appId: "1:906068349482:web:ecb8c75c75d8add925e953",
  measurementId: "G-K2C8HYBV0W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
