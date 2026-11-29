/**
 * Separate Farmer & Customer Authentication Service
 * -------------------------------------------------
 * Enforces strict separation between Farmer and Customer accounts,
 * duplicate email/mobile prevention, validation, password reset (demo),
 * session persistence, and profile updates.
 * Structured to map 1:1 onto Firebase Authentication + Firestore.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/[\s\-()]/g, '').trim();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
  }

  function isValidPhone(phone) {
    return /^\+?[0-9]{7,15}$/.test(normalizePhone(phone));
  }

  function hashDemoPassword(pw) {
    // Simple deterministic demo obfuscation (replace with Firebase Auth in production)
    return 'fc_pw_' + btoa(unescape(encodeURIComponent(String(pw))));
  }

  function verifyPassword(plain, storedHash) {
    return hashDemoPassword(plain) === storedHash || plain === storedHash;
  }

  function stripSecret(user) {
    if (!user) return null;
    const copy = Object.assign({}, user);
    delete copy.passwordHash;
    return copy;
  }

  FarmConnect.AuthService = {
    hashDemoPassword: hashDemoPassword,

    getSession: function () {
      const sess = FarmConnect.StorageService.getSession();
      if (!sess || !sess.userId || !sess.role) return null;
      const collection = sess.role === 'farmer' ? 'farmers' : 'customers';
      const users = FarmConnect.StorageService.getCollection(collection);
      const user = users.find(function (u) {
        return u.id === sess.userId;
      });
      if (!user) {
        FarmConnect.StorageService.clearSession();
        return null;
      }
      return { role: sess.role, user: stripSecret(user), rememberMe: !!sess.rememberMe };
    },

    getCurrentUser: function () {
      const sess = this.getSession();
      return sess ? sess.user : null;
    },

    getCurrentRole: function () {
      const sess = this.getSession();
      return sess ? sess.role : null;
    },

    registerFarmer: function (payload) {
      const fullName = String(payload.fullName || '').trim();
      const email = normalizeEmail(payload.email);
      const mobile = normalizePhone(payload.mobile);
      const password = String(payload.password || '');
      const confirmPassword = String(payload.confirmPassword || '');
      const country = String(payload.country || '').trim();
      const state = String(payload.state || '').trim();
      const district = String(payload.district || '').trim();
      const village = String(payload.village || '').trim();
      const farmName = String(payload.farmName || '').trim();
      const photo = payload.photo || 'assets/images/farmer-1.svg';

      if (fullName.length < 2) return { ok: false, error: 'Please enter your full name (minimum 2 characters).' };
      if (!isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
      if (!isValidPhone(mobile)) return { ok: false, error: 'Please enter a valid mobile number (7–15 digits).' };
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters long.' };
      if (password !== confirmPassword) return { ok: false, error: 'Password and Confirm Password do not match.' };
      if (!country || !state || !district) return { ok: false, error: 'Please select Country, State / Province, and District / Area.' };
      if (!village) return { ok: false, error: 'Please enter your village or locality name.' };

      const farmers = FarmConnect.StorageService.getCollection('farmers');
      const customers = FarmConnect.StorageService.getCollection('customers');
      const duplicateFarmer = farmers.find(function (f) {
        return normalizeEmail(f.email) === email || normalizePhone(f.mobile) === mobile;
      });
      if (duplicateFarmer) {
        return { ok: false, error: 'A Farmer account with this email or mobile number already exists.' };
      }
      const crossAccount = customers.find(function (c) {
        return normalizeEmail(c.email) === email || normalizePhone(c.mobile) === mobile;
      });
      if (crossAccount) {
        return {
          ok: false,
          error: 'This email or mobile number is already registered as a Customer account. Farmer and Customer accounts must remain separate.'
        };
      }

      const newFarmer = {
        id: 'farmer_' + Date.now(),
        role: 'farmer',
        fullName: fullName,
        email: email,
        mobile: mobile,
        passwordHash: hashDemoPassword(password),
        country: country,
        state: state,
        district: district,
        village: village,
        farmName: farmName || fullName + ' Farms',
        photo: photo,
        verified: true,
        rating: 4.8,
        reviewsCount: 1,
        completedOrders: 0,
        joinedAt: new Date().toISOString()
      };

      farmers.push(newFarmer);
      FarmConnect.StorageService.saveCollection('farmers', farmers);
      FarmConnect.StorageService.saveSession({ userId: newFarmer.id, role: 'farmer', rememberMe: true }, true);

      FarmConnect.StorageService.addNotification({
        userId: newFarmer.id,
        role: 'farmer',
        type: 'info',
        title: 'Welcome to FarmConnect!',
        message: 'Your Farmer account is active. Add your first harvest listing to connect with nearby buyers.'
      });

      return { ok: true, user: stripSecret(newFarmer), role: 'farmer' };
    },

    registerCustomer: function (payload) {
      const fullName = String(payload.fullName || '').trim();
      const email = normalizeEmail(payload.email);
      const mobile = normalizePhone(payload.mobile);
      const password = String(payload.password || '');
      const confirmPassword = String(payload.confirmPassword || '');
      const customerType = String(payload.customerType || '').trim();
      const country = String(payload.country || '').trim();
      const state = String(payload.state || '').trim();
      const district = String(payload.district || '').trim();
      const address = String(payload.address || '').trim();

      const allowedTypes = ['Household', 'Retailer', 'Restaurant', 'Wholesale Buyer', 'Dealer'];
      if (fullName.length < 2) return { ok: false, error: 'Please enter your full name (minimum 2 characters).' };
      if (!isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
      if (!isValidPhone(mobile)) return { ok: false, error: 'Please enter a valid mobile number (7–15 digits).' };
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters long.' };
      if (password !== confirmPassword) return { ok: false, error: 'Password and Confirm Password do not match.' };
      if (allowedTypes.indexOf(customerType) === -1) return { ok: false, error: 'Please select a valid Customer Type.' };
      if (!country || !state || !district) return { ok: false, error: 'Please select Country, State / Province, and District / Area.' };
      if (address.length < 5) return { ok: false, error: 'Please provide your delivery address.' };

      const customers = FarmConnect.StorageService.getCollection('customers');
      const farmers = FarmConnect.StorageService.getCollection('farmers');

      const duplicateCustomer = customers.find(function (c) {
        return normalizeEmail(c.email) === email || normalizePhone(c.mobile) === mobile;
      });
      if (duplicateCustomer) {
        return { ok: false, error: 'A Customer account with this email or mobile number already exists.' };
      }
      const crossAccount = farmers.find(function (f) {
        return normalizeEmail(f.email) === email || normalizePhone(f.mobile) === mobile;
      });
      if (crossAccount) {
        return {
          ok: false,
          error: 'This email or mobile number is already registered as a Farmer account. Customer and Farmer accounts must remain separate.'
        };
      }

      const newCustomer = {
        id: 'customer_' + Date.now(),
        role: 'customer',
        fullName: fullName,
        email: email,
        mobile: mobile,
        passwordHash: hashDemoPassword(password),
        customerType: customerType,
        country: country,
        state: state,
        district: district,
        address: address,
        verified: true,
        rating: 4.9,
        completedPurchases: 0,
        paymentReliability: '100% Reliable',
        joinedAt: new Date().toISOString()
      };

      customers.push(newCustomer);
      FarmConnect.StorageService.saveCollection('customers', customers);
      FarmConnect.StorageService.saveSession({ userId: newCustomer.id, role: 'customer', rememberMe: true }, true);

      FarmConnect.StorageService.addNotification({
        userId: newCustomer.id,
        role: 'customer',
        type: 'info',
        title: 'Welcome to FarmConnect Marketplace!',
        message: 'Browse verified farm harvests directly from growers near ' + district + '.'
      });

      return { ok: true, user: stripSecret(newCustomer), role: 'customer' };
    },

    loginFarmer: function (identifier, password, rememberMe) {
      const idNorm = String(identifier || '').trim();
      const emailNorm = normalizeEmail(idNorm);
      const phoneNorm = normalizePhone(idNorm);
      if (!idNorm || !password) {
        return { ok: false, error: 'Please enter both Email / Mobile Number and Password.' };
      }

      const farmers = FarmConnect.StorageService.getCollection('farmers');
      const farmer = farmers.find(function (f) {
        return normalizeEmail(f.email) === emailNorm || normalizePhone(f.mobile) === phoneNorm;
      });

      if (!farmer) {
        const customers = FarmConnect.StorageService.getCollection('customers');
        const isCustomer = customers.some(function (c) {
          return normalizeEmail(c.email) === emailNorm || normalizePhone(c.mobile) === phoneNorm;
        });
        if (isCustomer) {
          return {
            ok: false,
            error: 'This account belongs to a Customer. Please use the Customer Login portal instead.'
          };
        }
        return { ok: false, error: 'No Farmer account found with that email or mobile number.' };
      }

      if (!verifyPassword(password, farmer.passwordHash)) {
        return { ok: false, error: 'Incorrect password. Please try again or use Forgot Password.' };
      }

      FarmConnect.StorageService.saveSession({ userId: farmer.id, role: 'farmer', rememberMe: !!rememberMe }, !!rememberMe);
      return { ok: true, user: stripSecret(farmer), role: 'farmer' };
    },

    loginCustomer: function (identifier, password, rememberMe) {
      const idNorm = String(identifier || '').trim();
      const emailNorm = normalizeEmail(idNorm);
      const phoneNorm = normalizePhone(idNorm);
      if (!idNorm || !password) {
        return { ok: false, error: 'Please enter both Email / Mobile Number and Password.' };
      }

      const customers = FarmConnect.StorageService.getCollection('customers');
      const customer = customers.find(function (c) {
        return normalizeEmail(c.email) === emailNorm || normalizePhone(c.mobile) === phoneNorm;
      });

      if (!customer) {
        const farmers = FarmConnect.StorageService.getCollection('farmers');
        const isFarmer = farmers.some(function (f) {
          return normalizeEmail(f.email) === emailNorm || normalizePhone(f.mobile) === phoneNorm;
        });
        if (isFarmer) {
          return {
            ok: false,
            error: 'This account belongs to a Farmer. Please use the Farmer Login portal instead.'
          };
        }
        return { ok: false, error: 'No Customer account found with that email or mobile number.' };
      }

      if (!verifyPassword(password, customer.passwordHash)) {
        return { ok: false, error: 'Incorrect password. Please try again or use Forgot Password.' };
      }

      FarmConnect.StorageService.saveSession({ userId: customer.id, role: 'customer', rememberMe: !!rememberMe }, !!rememberMe);
      return { ok: true, user: stripSecret(customer), role: 'customer' };
    },

    resetPasswordDemo: function (role, identifier, newPassword) {
      const idNorm = String(identifier || '').trim();
      const emailNorm = normalizeEmail(idNorm);
      const phoneNorm = normalizePhone(idNorm);
      if (!idNorm) return { ok: false, error: 'Please enter your registered email or mobile number.' };
      if (!newPassword || String(newPassword).length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const collection = role === 'farmer' ? 'farmers' : 'customers';
      const list = FarmConnect.StorageService.getCollection(collection);
      const idx = list.findIndex(function (u) {
        return normalizeEmail(u.email) === emailNorm || normalizePhone(u.mobile) === phoneNorm;
      });
      if (idx === -1) {
        return { ok: false, error: 'No ' + role + ' account found matching "' + idNorm + '".' };
      }
      list[idx].passwordHash = hashDemoPassword(newPassword);
      FarmConnect.StorageService.saveCollection(collection, list);
      return { ok: true, message: 'Password updated successfully (Demo Reset). You can now log in.' };
    },

    updateProfile: function (role, userId, updates) {
      const collection = role === 'farmer' ? 'farmers' : 'customers';
      const list = FarmConnect.StorageService.getCollection(collection);
      const idx = list.findIndex(function (u) {
        return u.id === userId;
      });
      if (idx === -1) return { ok: false, error: 'Account not found.' };

      const target = list[idx];
      if (updates.email && normalizeEmail(updates.email) !== normalizeEmail(target.email)) {
        if (!isValidEmail(updates.email)) return { ok: false, error: 'Invalid email address.' };
        const emailTaken =
          FarmConnect.StorageService.getCollection('farmers').some(function (u) {
            return u.id !== userId && normalizeEmail(u.email) === normalizeEmail(updates.email);
          }) ||
          FarmConnect.StorageService.getCollection('customers').some(function (u) {
            return u.id !== userId && normalizeEmail(u.email) === normalizeEmail(updates.email);
          });
        if (emailTaken) return { ok: false, error: 'Email address is already in use.' };
        target.email = normalizeEmail(updates.email);
      }

      if (updates.mobile && normalizePhone(updates.mobile) !== normalizePhone(target.mobile)) {
        if (!isValidPhone(updates.mobile)) return { ok: false, error: 'Invalid mobile number.' };
        const phoneTaken =
          FarmConnect.StorageService.getCollection('farmers').some(function (u) {
            return u.id !== userId && normalizePhone(u.mobile) === normalizePhone(updates.mobile);
          }) ||
          FarmConnect.StorageService.getCollection('customers').some(function (u) {
            return u.id !== userId && normalizePhone(u.mobile) === normalizePhone(updates.mobile);
          });
        if (phoneTaken) return { ok: false, error: 'Mobile number is already in use.' };
        target.mobile = normalizePhone(updates.mobile);
      }

      const editableFields =
        role === 'farmer'
          ? ['fullName', 'country', 'state', 'district', 'village', 'farmName', 'photo']
          : ['fullName', 'customerType', 'country', 'state', 'district', 'address'];

      editableFields.forEach(function (field) {
        if (updates[field] !== undefined && updates[field] !== '') {
          target[field] = updates[field];
        }
      });

      list[idx] = target;
      FarmConnect.StorageService.saveCollection(collection, list);
      return { ok: true, user: stripSecret(target) };
    },

    logout: function () {
      FarmConnect.StorageService.clearSession();
    }
  };
})(window);
