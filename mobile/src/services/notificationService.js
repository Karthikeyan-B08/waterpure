import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { auth, db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export async function registerForPushNotifications() {
  try {
    if (!Device.isDevice) {
      throw new Error('Push notifications require a physical device.');
    }

    // Create Android notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'PureFlow Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2196F3',
      });
    }

    // Check notification permissions
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      throw new Error('Notification permission not granted.');
    }

    // Get native FCM device token
    const deviceToken = await Notifications.getDevicePushTokenAsync();

const user = auth.currentUser;

if (!user) {
  throw new Error('User is not logged in.');
}

await setDoc(
  doc(db, 'users', user.uid),
  {
    fcmToken: deviceToken.data,
    fcmTokenUpdatedAt: serverTimestamp(),
  },
  { merge: true }
);

console.log('PureFlow FCM token saved to Firestore');

return deviceToken.data;

  } catch (error) {
    console.error('Push notification registration failed:', error);
    return null;
  }
}