import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Asks Android for permission and saves this phone's push address (FCM token) in the user's
// Firestore profile. The Spring Boot server reads it from there when it wants to notify the user.
export async function registerForPush(uid) {
  if (Platform.OS !== 'android') return;

  // Expo Go cannot receive push on Android (removed in SDK 53). Only the development build can.
  const inExpoGo = Constants.executionEnvironment === 'storeClient' || Constants.appOwnership === 'expo';
  if (inExpoGo) {
    console.log('PUSH: skipped. Expo Go cannot receive push. Use the development build.');
    return;
  }

  try {
    // Loaded only here, so Expo Go never runs the push code.
    const Notifications = require('expo-notifications');

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });

    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) {
      console.log('PUSH: permission not granted');
      return;
    }
    const token = (await Notifications.getDevicePushTokenAsync()).data; // the FCM token
    await updateDoc(doc(db, 'users', uid), { fcmToken: token });
    console.log('PUSH: registered this phone');
  } catch (e) {
    console.log('PUSH SETUP ERROR:', e.message);
  }
}