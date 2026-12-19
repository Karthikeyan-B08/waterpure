import { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

const statuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // onSnapshot = live listener. A new order from the phone appears here with no refresh.
    const stop = onSnapshot(collection(db, 'orders'), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(list);
    });
    return stop;
  }, []);

  const changeStatus = (id, status) => updateDoc(doc(db, 'orders', id), { status });

  return (
    <div>
      <h2>Orders <span className="live">● Live</span></h2>
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      <table>
        <thead>
          <tr><th>Order ID</th><th>Customer</th><th>Type</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td title={o.id}><b>#{o.id.slice(0, 8)}</b></td>
              <td>
                 {o.userName}<br /><span className="muted">{o.address}</span>
                  {o.location && (
                   <>
                    <br />
                     <a href={`https://www.openstreetmap.org/?mlat=${o.location.lat}&mlon=${o.location.lng}#map=17/${o.location.lat}/${o.location.lng}`} target="_blank" rel="noreferrer">View on map</a>
                   </>
                 )}
              </td>
              <td><span className={o.role === 'Dealer' ? 'tag copper' : 'tag'}>{o.role}</span></td>
              <td>{o.items.map((i, n) => <div key={n}>{i.qty} x {i.name}</div>)}</td>
              <td>₹{o.total.toLocaleString('en-IN')}</td>
              <td><span className={o.paymentStatus === 'Paid' ? 'tag approved' : 'tag pending'}>{o.paymentStatus}</span></td>
              <td>
                <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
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
