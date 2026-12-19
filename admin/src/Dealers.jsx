import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export default function Dealers() {
  const [dealers, setDealers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'Dealer'));
    return onSnapshot(q, (snap) => setDealers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const setStatus = (id, status) => updateDoc(doc(db, 'users', id), { status });

  return (
    <div>
      <h2>Dealers</h2>
      {dealers.length === 0 && <p className="muted">No dealer requests yet.</p>}
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {dealers.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.phone}</td>
              <td><span className={'tag ' + d.status}>{d.status}</span></td>
              <td>
                <button className="btn ok" onClick={() => setStatus(d.id, 'approved')}>Approve</button>{' '}
                <button className="btn bad" onClick={() => setStatus(d.id, 'rejected')}>Reject</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
