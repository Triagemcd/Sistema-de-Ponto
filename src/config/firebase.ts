import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Configuração do Firebase
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSybUlYwD9nMqGB_kW7zB55LeqO4LT78ReXM4",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "bipagem-sistema-v2.firebaseapp.com",
  databaseURL: "https://bipagem-sistema-v2-default-rtdb.firebaseio.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "bipagem-sistema-v2",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "bipagem-sistema-v2.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "256505479137",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:256505479137:web:f1c5f5e2045ba303b41ca0",
  measurementId: "G-YVN2JT3KBJ"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar serviços
export const db = getFirestore(app);

export default app;
