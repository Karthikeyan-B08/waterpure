import { auth } from '../firebase';
import { API_URL } from '../data/config';

// Sends a request to our Spring Boot server together with the user's Firebase login token.
async function post(path, body) {
  const token = await auth.currentUser.getIdToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000); // give up after 20 seconds
  let res;
  try {
    res = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    throw new Error(
      e.name === 'AbortError'
        ? 'The server did not answer in 20 seconds. Check the IntelliJ log and that API_URL in config.js is your current laptop IP.'
        : 'Cannot reach the server. Check that Spring Boot is running and API_URL in config.js is your laptop IP.'
    );
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Server error ' + res.status);
  return data;
}

export const createPayment = (orderId) => post('/api/payments/create', { orderId });
export const verifyPayment = (details) => post('/api/payments/verify', details);
export const sendTestNotification = () => post('/api/notify/test', {});