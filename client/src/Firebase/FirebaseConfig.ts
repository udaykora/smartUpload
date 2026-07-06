// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyBukx8BX6X5h0HXiUJSFLUa8cMt5f-Pr1k",
  authDomain: "smartupload-79b29.firebaseapp.com",
  databaseURL: "https://smartupload-79b29-default-rtdb.firebaseio.com",
  projectId: "smartupload-79b29",
  storageBucket: "smartupload-79b29.firebasestorage.app",
  messagingSenderId: "354366604782",
  appId: "1:354366604782:web:7d17306b3330ae0877faff",
  measurementId: "G-G62ZWQEQZB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);