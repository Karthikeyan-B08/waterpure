import React, { createContext, useContext, useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Firebase login user
  const [profile, setProfile] = useState(null); // our own data: name, role, status
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopProfile = null;
    const stopAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (stopProfile) stopProfile();
      if (!u) { setProfile(null); setLoading(false); return; }
      // Live listener: when the admin approves a dealer, this updates by itself.
      stopProfile = onSnapshot(
        doc(db, 'users', u.uid),
        (snap) => {
          setProfile(snap.data() || null);
          setLoading(false);
        },
        (error) => {
          console.log('PROFILE ERROR:', error.message);
          setLoading(false);
        }
      );
    });
    return () => { stopAuth(); if (stopProfile) stopProfile(); };
  }, []);

  const signup = async (name, email, password, role, phone) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', cred.user.uid), {
      name, email, phone, role,
      status: role === 'Dealer' ? 'pending' : 'approved', // dealers wait for admin approval
      createdAt: serverTimestamp(),
    });
  };
  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, profile, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
