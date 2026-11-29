/**
 * LocalStorage Persistence Service (Firestore-Compatible Schema)
 * Handles atomic read/write for farmers, customers, products, buyerRequests,
 * orders, storeProducts, storeOrders, notifications, coldStorageCenters, cart, and preferences.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  const STORAGE_KEYS = {
    initialized: 'fc_v2_initialized',
    farmers: 'fc_v2_farmers',
    customers: 'fc_v2_customers',
    products: 'fc_v2_products',
    buyerRequests: 'fc_v2_buyer_requests',
    orders: 'fc_v2_orders',
    storeProducts: 'fc_v2_store_products',
    storeOrders: 'fc_v2_store_orders',
    notifications: 'fc_v2_notifications',
    coldStorage: 'fc_v2_cold_storage',
    session: 'fc_v2_session',
    cart: 'fc_v2_customer_cart',
    storeCart: 'fc_v2_farmer_store_cart',
    prefs: 'fc_v2_preferences'
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getItem(key, fallback) {
    const raw = global.localStorage.getItem(key);
    return safeParse(raw, fallback);
  }

  function setItem(key, value) {
    global.localStorage.setItem(key, JSON.stringify(value));
  }

  FarmConnect.StorageService = {
    KEYS: STORAGE_KEYS,

    initSeed: function () {
      const alreadyInit = global.localStorage.getItem(STORAGE_KEYS.initialized);
      if (alreadyInit) return;
      const seed = FarmConnect.SEED_DATA;
      setItem(STORAGE_KEYS.farmers, seed.farmers);
      setItem(STORAGE_KEYS.customers, seed.customers);
      setItem(STORAGE_KEYS.products, seed.products);
      setItem(STORAGE_KEYS.buyerRequests, seed.buyerRequests);
      setItem(STORAGE_KEYS.orders, seed.orders);
      setItem(STORAGE_KEYS.storeProducts, seed.storeProducts);
      setItem(STORAGE_KEYS.storeOrders, seed.storeOrders);
      setItem(STORAGE_KEYS.notifications, seed.notifications);
      setItem(STORAGE_KEYS.coldStorage, seed.coldStorageCenters);
      setItem(STORAGE_KEYS.cart, []);
      setItem(STORAGE_KEYS.storeCart, []);
      setItem(STORAGE_KEYS.prefs, { language: 'en', lowBandwidth: false });
      global.localStorage.setItem(STORAGE_KEYS.initialized, '1');
    },

    resetDemoData: function () {
      Object.values(STORAGE_KEYS).forEach(function (k) {
        global.localStorage.removeItem(k);
      });
      global.sessionStorage.removeItem(STORAGE_KEYS.session);
      this.initSeed();
    },

    getCollection: function (name) {
      const key = STORAGE_KEYS[name];
      if (!key) return [];
      return getItem(key, []);
    },

    saveCollection: function (name, list) {
      const key = STORAGE_KEYS[name];
      if (!key) return;
      setItem(key, list);
    },

    getPrefs: function () {
      return getItem(STORAGE_KEYS.prefs, { language: 'en', lowBandwidth: false });
    },

    savePrefs: function (prefs) {
      const current = this.getPrefs();
      const updated = Object.assign({}, current, prefs);
      setItem(STORAGE_KEYS.prefs, updated);
      return updated;
    },

    getSession: function () {
      const localSess = safeParse(global.localStorage.getItem(STORAGE_KEYS.session), null);
      if (localSess) return localSess;
      return safeParse(global.sessionStorage.getItem(STORAGE_KEYS.session), null);
    },

    saveSession: function (sessionObj, rememberMe) {
      global.localStorage.removeItem(STORAGE_KEYS.session);
      global.sessionStorage.removeItem(STORAGE_KEYS.session);
      if (!sessionObj) return;
      if (rememberMe) {
        setItem(STORAGE_KEYS.session, sessionObj);
      } else {
        global.sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(sessionObj));
      }
    },

    clearSession: function () {
      global.localStorage.removeItem(STORAGE_KEYS.session);
      global.sessionStorage.removeItem(STORAGE_KEYS.session);
    },

    getCart: function (type) {
      const key = type === 'store' ? STORAGE_KEYS.storeCart : STORAGE_KEYS.cart;
      return getItem(key, []);
    },

    saveCart: function (type, items) {
      const key = type === 'store' ? STORAGE_KEYS.storeCart : STORAGE_KEYS.cart;
      setItem(key, items);
    },

    addNotification: function (notif) {
      const list = this.getCollection('notifications');
      const item = Object.assign(
        {
          id: 'notif_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          read: false,
          createdAt: new Date().toISOString()
        },
        notif
      );
      list.unshift(item);
      this.saveCollection('notifications', list);
      return item;
    }
  };
})(window);
