# FarmConnect – Farmer to Customer Direct Marketplace (SDG 2: Zero Hunger)

**FarmConnect** connects farmers directly with households, retailers, restaurants, wholesale buyers, and dealers to eliminate middlemen delays and reduce post-harvest food wastage.

> **Core Concept:** `Farmer → Right Buyer → Right Price → Right Time → Faster Sale → Less Food Waste`

---

## Features Implemented

1. **Landing Page**
   - FarmConnect logo, natural agricultural imagery, hero showcase, About FarmConnect, How It Works, and UN SDG 2: Zero Hunger impact section.
   - Clear split portals for **Farmer** and **Customer / Buyer** with Login and Registration.
   - Multi-language selector (8 languages) and **Low-Bandwidth Mode** toggle.

2. **Separate Authentication System & Route Protection**
   - Independent **Farmer Login & Registration** (`Full Name, Email, Mobile, Password, Confirm Password, Country, State/Province, District/Area, Village, optional Farm Name, optional Profile Photo`).
   - Independent **Customer Login & Registration** (`Full Name, Email, Mobile, Password, Confirm Password, Customer Type [Household, Retailer, Restaurant, Wholesale Buyer, Dealer], Country, State/Province, District/Area, Address`).
   - Duplicate email/mobile checks across accounts, Remember Me session persistence, Demo Forgot Password reset, Profile View & Edit Profile, Logout to Landing Page.
   - Strict route guards: Farmer login opens only the Farmer Dashboard; Customer login opens only the Customer Dashboard; unauthenticated users cannot open protected dashboards.

3. **Farmer Dashboard (Agricultural Green Theme)**
   - **Home**: KPI summary, Smart Match preview, nearby Cold Storage & Collection Centres with capacity & distance.
   - **My Products**: Add, Edit, Delete harvest listings with image upload (plus sample images), quantity, price, harvest date, available-until deadline, and cascading location selector.
   - **AI Prediction (Demo Data)**: Demand forecast chart, Food Wastage Risk meter, Suggested Selling Price, Best Buyer Match, Suggested Quantity, and Harvest Recommendations.
   - **Fertilizers & Seeds Store**: Separate agricultural input ecommerce flow (`Browse → Product Details → Add to Cart → Checkout → Order Tracking`).
   - **Orders**: Manage New Buyer Requests, Accepted, Preparing, Completed, and Cancelled orders; advance order lifecycle stages (`Farmer Accepted → Preparing / Harvesting → Packed → Picked Up → In Transit → Delivered`).
   - **Smart Match**: Matches farmer inventory with active customer requirements using product name, location, quantity, price range, and required date (including the **92% Tomato – Madurai** match showcase).
   - **Notifications & Profile**: Real-time demo notifications, wastage/demand checks, and profile editing.

4. **Customer Dashboard (Modern Marketplace Theme)**
   - **Home & Products Marketplace**: Search bar, category filter, cascading global location filter, sorting (including *Expiring Soon / Save Food*), verified farmer badges, ratings, and Product Details modal.
   - **Farmers Directory**: Browse verified farmers, ratings, completed orders, and filter marketplace products by farmer.
   - **Smart Match**: Post buyer produce requirements and view percentage-scored farmer matches.
   - **Cart, Demo Checkout & 7-Stage Order Tracking**: Quantity controls, price breakdown, demo payment methods, order confirmation, and live 7-step timeline (`Order Placed → Farmer Accepted → Preparing / Harvesting → Packed → Picked Up → In Transit → Delivered`) with cold storage/logistics details.

5. **Global Cascading Location System & 8-Language Support**
   - `Country → State / Province → District / Area` for **India, United States, Australia, and United Kingdom** (easily extensible in `js/data/locations.js`).
   - Languages: **English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi** (persisted in user preferences).

---

## Quick Start & Setup

No build step or server installation is required.

1. Extract the ZIP archive (or open the `farmconnect` folder).
2. Double-click `index.html` to open directly in any modern browser, **or** serve locally:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
3. Use the built-in **Fill Demo** buttons on the login screens or log in with:
   - **Demo Farmer:** `ravi@farmconnect.demo` / `farmer123`
   - **Demo Customer:** `ananya@farmconnect.demo` / `customer123`

---

## Folder Structure

```text
farmconnect/
├── index.html
├── README.md
├── assets/
│   ├── logo.svg
│   └── images/
├── css/
│   ├── styles.css
│   ├── landing.css
│   ├── farmer.css
│   └── customer.css
└── js/
    ├── config/firebaseConfig.js
    ├── data/
    │   ├── locations.js
    │   ├── translations.js
    │   └── seedData.js
    ├── services/
    │   ├── storageService.js
    │   ├── authService.js
    │   ├── i18nService.js
    │   └── matchingService.js
    ├── components/ui.js
    ├── farmer/farmerDashboard.js
    ├── customer/customerDashboard.js
    └── app.js
```

---

## Firebase Integration Guide (Future Production)

All persistence and authentication calls are isolated inside `js/config/firebaseConfig.js`, `js/services/authService.js`, and `js/services/storageService.js`:
- **Firebase Auth**: Replace `hashDemoPassword` / `loginFarmer` / `loginCustomer` / `register*` with `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, and `sendPasswordResetEmail`.
- **Cloud Firestore**: Replace `StorageService.getCollection` / `saveCollection` with Firestore collection queries (`farmers`, `customers`, `products`, `buyer_requests`, `produce_orders`, `agri_store_orders`, `notifications`).
- **Firebase Storage**: Replace `UI.readAndOptimizeImage` base64 Data URLs with `uploadBytes` + `getDownloadURL`.

*Note: AI Predictions, payment processing, and shipment simulation steps in this prototype use clearly labeled demo data.*
