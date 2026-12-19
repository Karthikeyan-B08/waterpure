// Same Firebase project as the mobile app. Paste the same web config here.
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAygeU96Ec8yuOVlNfJjkYwKLYwjE1Y2wY',
  authDomain: 'waterpurifier-2.firebaseapp.com',
  projectId: 'waterpurifier-2',
  storageBucket: 'waterpurifier-2.firebasestorage.app',
  messagingSenderId: '460738597883',
  appId: '1:460738597883:web:414f68a33998457035315e',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
