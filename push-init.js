import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getFirestore, doc, setDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyBWsG1Sff77sPU2idUjotR_r6bOn6_TLI4",
  authDomain: "qalat-ashur.firebaseapp.com",
  projectId: "qalat-ashur",
  storageBucket: "qalat-ashur.firebasestorage.app",
  messagingSenderId: "349947615007",
  appId: "1:349947615007:web:e4ba3545b75575f533422a"
};

const VAPID_KEY = "BFK-WNVZrIGFNAnV-cY1IR9gQUW3RCWck8kBdIPHUBwzdyXb_zHbDWShZvneNrNaI22gbCvR5YWvsAYU9hMlhxc";

async function initBackgroundPush() {
  try {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const swReg = await navigator.serviceWorker.register('./pwa.js');

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;

    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swReg
    });

    if (token) {
      const tokensRef = doc(db, 'artifacts', 'qalat-ashur', 'public', 'data', 'fcm_tokens', 'all_devices');
      await setDoc(tokensRef, { tokens: arrayUnion(token) }, { merge: true });
    }

    onMessage(messaging, (payload) => {
      if (payload.notification && typeof window.showLiveBroadcastBanner === 'function') {
        window.showLiveBroadcastBanner({
          type: 'إشعار مدرسي',
          title: payload.notification.title,
          body: payload.notification.body,
          targetTab: 'announcements'
        });
      }
    });
  } catch (e) {
    console.warn('Push init notice:', e);
  }
}

window.addEventListener('load', () => {
  setTimeout(initBackgroundPush, 1500);
});
