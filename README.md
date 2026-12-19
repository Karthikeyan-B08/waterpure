PureFlow (WaterPure) project

mobile/  React Native (Expo) Android app          run: npx expo start -c
admin/   React (Vite) admin panel, for Vercel      run: npm run dev
tools/   Product image generator + Cloudinary      run: node generate-images.mjs
firestore.rules   paste into Firebase > Firestore > Rules > Publish

First-time setup of mobile:
  npm install --legacy-peer-deps
  npx expo install react react-native expo-status-bar react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage
  npx expo install --fix
  npm install firebase@latest --legacy-peer-deps
  npx expo start -c
