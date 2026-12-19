import { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

const statuses = ['Open', 'Assigned', 'Done'];

export default function Service() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    return onSnapshot(collection(db, 'serviceRequests'), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setRequests(list);
    });
  }, []);

  const setStatus = (id, status) => updateDoc(doc(db, 'serviceRequests', id), { status });

  return (
    <div>
      <h2>Service desk <span className="live">● Live</span></h2>
      {requests.length === 0 && <p className="muted">No service requests yet.</p>}
      <table>
        <thead><tr><th>Customer</th><th>Service</th><th>Date</th><th>Address</th><th>Status</th></tr></thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.userName}<br /><span className="muted">{r.userPhone}</span></td>
              <td>{r.type}<br /><span className="muted">{r.notes}</span></td>
              <td>{r.date}</td>
              <td>{r.address}</td>
              <td>
                <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
