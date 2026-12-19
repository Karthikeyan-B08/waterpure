import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAygeU96Ec8yuOVlNfJjkYwKLYwjE1Y2wY',
  authDomain: 'waterpurifier-2.firebaseapp.com',
  projectId: 'waterpurifier-2',
  storageBucket: 'waterpurifier-2.firebasestorage.app',
  messagingSenderId: '460738597883',
  appId: '1:460738597883:web:414f68a33998457035315e',
};

const app = initializeApp(firebaseConfig);
// AsyncStorage keeps the user logged in after the app is closed.
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);
