// Cloudinary cloud name (public, safe to keep in the app).
export const CLOUD_NAME = 'tvzgm8em';
export const imageUrl = (slug) =>
  `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,w_600/waterpure/${slug}.jpg`;

// Address of the Spring Boot server (your laptop's Wi-Fi IPv4 address from ipconfig).
// The phone and laptop must be on the same Wi-Fi or hotspot.
export const API_URL = 'http://192.168.184.245:8080';