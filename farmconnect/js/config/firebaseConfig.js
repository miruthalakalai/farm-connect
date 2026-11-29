/**
 * FarmConnect Firebase Integration Blueprint
 * ----------------------------------------
 * This prototype currently runs on a structured LocalStorage persistence engine
 * (storageService.js & authService.js) so it works offline without credentials.
 *
 * To migrate to Firebase Production:
 * 1. Include Firebase v10+ modular SDK scripts in index.html.
 * 2. Replace the placeholder values below with your Firebase Console project keys.
 * 3. Toggle `useFirebase: true` and swap the adapter methods inside:
 *    - js/services/authService.js  -> Firebase Authentication (createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail)
 *    - js/services/storageService.js -> Cloud Firestore (collections: farmers, customers, products, buyerRequests, orders, storeOrders, notifications)
 *    - js/components/ui.js -> Firebase Storage (uploadBytes / getDownloadURL for product & profile photos)
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  FarmConnect.FIREBASE_CONFIG = {
    useFirebase: false,
    demoModeLabel: 'Prototype Local Storage Mode (Firebase-Ready Architecture)',
    credentials: {
      apiKey: 'REPLACE_WITH_FIREBASE_API_KEY',
      authDomain: 'farmconnect-sdg2.firebaseapp.com',
      projectId: 'farmconnect-sdg2',
      storageBucket: 'farmconnect-sdg2.appspot.com',
      messagingSenderId: '000000000000',
      appId: '1:000000000000:web:farmconnectsdg2demo'
    },
    collections: {
      farmers: 'farmers',
      customers: 'customers',
      products: 'products',
      buyerRequests: 'buyer_requests',
      orders: 'produce_orders',
      storeProducts: 'agri_store_products',
      storeOrders: 'agri_store_orders',
      notifications: 'notifications',
      storageCenters: 'cold_storage_centers'
    }
  };
})(window);
