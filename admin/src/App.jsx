import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import Login from './Login';
import Orders from './Orders';
import Dealers from './Dealers';
import Service from './Service';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('orders');

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (!u) { setUser(null); setLoading(false); return; }
      // Only users whose role is "Admin" in Firestore may enter.
      const snap = await getDoc(doc(db, 'users', u.uid));
      if (snap.exists() && snap.data().role === 'Admin') {
        setUser(u); setError('');
      } else {
        setError('This account is not an admin.');
        await signOut(auth);
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="muted" style={{ padding: 24 }}>Loading...</p>;
  if (!user) return <Login error={error} />;

  return (
    <div className="layout">
      <aside>
        <h1>PureFlow</h1>
        <p className="muted">Admin panel</p>
        {[['orders', 'Orders'], ['dealers', 'Dealers'], ['service', 'Service desk']].map(([key, label]) => (
          <button key={key} className={tab === key ? 'nav active' : 'nav'} onClick={() => setTab(key)}>{label}</button>
        ))}
        <button className="nav logout" onClick={() => signOut(auth)}>Log out</button>
      </aside>
      <main>
        {tab === 'orders' && <Orders />}
        {tab === 'dealers' && <Dealers />}
        {tab === 'service' && <Service />}
      </main>
    </div>
  );
}
