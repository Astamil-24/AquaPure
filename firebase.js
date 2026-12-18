import { initializeApp, getApp, getApps } from 'firebase/app';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence
} from 'firebase/auth';

import { initializeFirestore } from 'firebase/firestore';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyD279gL1XtoT82Yt8s2o3xebzkz_WcAbvo",
  authDomain: "aquapure-6f281.firebaseapp.com",
  projectId: "aquapure-6f281",
  storageBucket: "aquapure-6f281.firebasestorage.app",
  messagingSenderId: "287895320575",
  appId: "1:287895320575:web:9bab9e1608e23a7acfd9ca"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  auth = getAuth(app);
}

const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
});

export { auth, db };