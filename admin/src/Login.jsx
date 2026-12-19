import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';

export default function Login({ error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setMessage('Wrong email or password.');
    }
  };

  return (
    <div className="login">
      <form onSubmit={submit} className="login-box">
        <h1>PureFlow Admin</h1>
        <p className="muted">Sign in with your admin account</p>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn cta">Sign in</button>
        {(message || error) && <p className="error">{message || error}</p>}
      </form>
    </div>
  );
}
