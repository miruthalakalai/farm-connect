/**
 * Customer Dashboard Module (Modern Marketplace Theme)
 * ----------------------------------------------------
 * Top Navigation: Home | Products | Farmers | Smart Match | Cart |
 *                 Orders | Track Order | Notifications | Language | Profile | Logout
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  const TRACK_STEPS = [
    'Order Placed',
    'Farmer Accepted',
    'Preparing / Harvesting',
    'Packed',
    'Picked Up',
    'In Transit',
    'Delivered'
  ];

  const state = {
    tab: 'home',
    search: '',
    category: 'All',
    farmerFilterId: '',
    locCountry: '',
    locState: '',
    locDistrict: '',
    sortBy: 'featured',
    checkoutOpen: false,
    trackedOrderId: ''
  };

  function t(key, fb) {
    return FarmConnect.I18n.t(key, fb);
  }

  function esc(s) {
    return FarmConnect.UI.escapeHtml(s);
  }

  function getUnreadCount(customerId) {
    return FarmConnect.StorageService.getCollection('notifications').filter(function (n) {
      return n.role === 'customer' && n.userId === customerId && !n.read;
    }).length;
  }

  function getCustomerOrders(customerId) {
    return FarmConnect.StorageService.getCollection('orders').filter(function (o) {
      return o.customerId === customerId;
    });
  }

  function renderHeader(user) {
    const cartCount = FarmConnect.StorageService.getCart('customer').reduce(function (s, i) {
      return s + i.quantityKg;
    }, 0);
    const cartItemsCount = FarmConnect.StorageService.getCart('customer').length;
    const unread = getUnreadCount(user.id);
    const isLowBw = FarmConnect.I18n.isLowBandwidth();

    const navItems = [
      { id: 'home', label: t('navHome', 'Home') },
      { id: 'products', label: t('navProducts', 'Products') },
      { id: 'farmers', label: t('navFarmers', 'Farmers') },
      { id: 'smartmatch', label: t('navSmartMatch', 'Smart Match') },
      { id: 'cart', label: t('navCart', 'Cart'), count: cartItemsCount },
      { id: 'orders', label: t('navOrders', 'Orders') },
      { id: 'track', label: t('navTrackOrder', 'Track Order') },
      { id: 'notifications', label: t('navNotifications', 'Notifications'), count: unread },
      { id: 'profile', label: t('navProfile', 'Profile') }
    ];

    return (
      '<header class="fc-customer-header">' +
      '  <div class="fc-customer-header-top">' +
      '    <div class="fc-customer-brand">' +
      '      <img src="assets/logo.svg" alt="FarmConnect" />' +
      '      <div>' +
      '        <div>FarmConnect <span class="fc-badge fc-badge-green">Buyer Marketplace</span></div>' +
      '        <div style="font-size:0.74rem;font-weight:500;color:#64748b;">' +
      esc(user.fullName) +
      ' (' +
      esc(user.customerType) +
      ') • ' +
      esc(user.district + ', ' + user.state) +
      ' • Cart: ' +
      cartCount +
      ' kg</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="fc-customer-controls">' +
      '      <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.8rem;cursor:pointer;">' +
      '        <input type="checkbox" id="fc-cust-lowbw"' +
      (isLowBw ? ' checked' : '') +
      ' /> ' +
      esc(t('lowBandwidth', 'Low-Bandwidth Mode')) +
      '      </label>' +
      '      ' +
      FarmConnect.I18n.renderLanguageSelect('fc-cust-lang', '') +
      '      <button type="button" id="fc-cust-logout" class="fc-btn fc-btn-sm fc-btn-secondary">' +
      esc(t('logout', 'Logout')) +
      '</button>' +
      '    </div>' +
      '  </div>' +
      '  <nav class="fc-customer-nav" aria-label="Customer Navigation">' +
      navItems
        .map(function (item) {
          const active = state.tab === item.id ? ' active' : '';
          const badge = item.count ? '<span class="fc-nav-pill-count">' + item.count + '</span>' : '';
          return (
            '<button type="button" class="fc-customer-nav-btn' +
            active +
            '" data-ctab="' +
            item.id +
            '">' +
            esc(item.label) +
            badge +
            '</button>'
          );
        })
        .join('') +
      '  </nav>' +
      '</header>'
    );
  }

  function getFilteredProducts() {
    const all = FarmConnect.StorageService.getCollection('products').filter(function (p) {
      return Number(p.quantityKg) > 0;
    });
    const farmers = FarmConnect.StorageService.getCollection('farmers');
    const q = state.search.trim().toLowerCase();

    let list = all.filter(function (p) {
      if (state.category !== 'All' && p.category !== state.category) return false;
      if (state.farmerFilterId && p.farmerId !== state.farmerFilterId) return false;
      if (state.locCountry && p.country !== state.locCountry) return false;
      if (state.locState && p.state !== state.locState) return false;
      if (state.locDistrict && p.district !== state.locDistrict) return false;
      if (q) {
        const farmer = farmers.find(function (f) { return f.id === p.farmerId; });
        const hay = [p.name, p.category, p.district, p.state, p.country, farmer ? farmer.fullName : ''].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (state.sortBy === 'price-asc') {
      list.sort(function (a, b) { return a.pricePerKg - b.pricePerKg; });
    } else if (state.sortBy === 'price-desc') {
      list.sort(function (a, b) { return b.pricePerKg - a.pricePerKg; });
    } else if (state.sortBy === 'urgent') {
      list.sort(function (a, b) { return new Date(a.availableUntil) - new Date(b.availableUntil); });
    }
    return list;
  }

  function renderProductCard(p, farmers) {
    const farmer = farmers.find(function (f) { return f.id === p.farmerId; }) || {
      fullName: 'Verified Grower',
      rating: 4.8,
      verified: true
    };
    return (
      '<article class="fc-product-card">' +
      '  <div style="cursor:pointer;" data-prod-detail="' + esc(p.id) + '">' +
      FarmConnect.UI.renderSmartImg(p.image, p.name, 'fc-aspect-4-3') +
      '  </div>' +
      '  <div class="fc-product-card-body">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
      '      <span class="fc-badge fc-badge-green">' + esc(p.category) + '</span>' +
      (farmer.verified ? '<span class="fc-badge fc-badge-blue">✓ ' + esc(t('verifiedFarmer', 'Verified Farmer')) + '</span>' : '') +
      '    </div>' +
      '    <h3 style="margin:2px 0;font-size:1.08rem;cursor:pointer;" data-prod-detail="' + esc(p.id) + '">' + esc(p.name) + '</h3>' +
      '    <div class="fc-product-price">₹' + esc(p.pricePerKg) + '/kg</div>' +
      '    <div style="font-size:0.84rem;color:#475569;">' +
      '      <div>Available: <strong>' + esc(p.quantityKg) + ' kg</strong> • Until ' + esc(p.availableUntil) + '</div>' +
      '      <div>Farmer: <strong>' + esc(farmer.fullName) + '</strong> (★ ' + esc(farmer.rating) + ')</div>' +
      '      <div>Location: ' + esc(p.district + ', ' + p.state) + '</div>' +
      '    </div>' +
      '    <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">' +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" style="flex:1;" data-cadd="' + esc(p.id) + '">' + esc(t('addToCart', 'Add to Cart')) + '</button>' +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-accent" data-cbuy="' + esc(p.id) + '">' + esc(t('buyNow', 'Buy Now')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderHomeTab(user) {
    const farmers = FarmConnect.StorageService.getCollection('farmers');
    const prods = FarmConnect.StorageService.getCollection('products').filter(function (p) {
      return Number(p.quantityKg) > 0;
    });
    const localProds = prods.filter(function (p) {
      return p.district === user.district || p.state === user.state;
    });
    const featured = (localProds.length ? localProds : prods).slice(0, 3);
    const centers = FarmConnect.StorageService.getCollection('coldStorage');

    return (
      '<section>' +
      '  <div class="fc-mkt-banner">' +
      '    <span class="fc-badge fc-badge-amber">SDG 2: Zero Hunger • Direct From Farms</span>' +
      '    <h1 style="margin:10px 0 6px;font-size:1.65rem;">' + esc(t('welcomeBack', 'Welcome back')) + ', ' + esc(user.fullName) + '</h1>' +
      '    <p style="margin:0 0 16px;color:#d1fae5;max-width:720px;">Buy fresh, traceable farm harvests directly from verified growers in ' + esc(user.district) + ' and worldwide — zero middlemen, fair farmer pricing, less food waste.</p>' +
      '    <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '      <button type="button" class="fc-btn fc-btn-accent" data-ctab-jump="products">Browse All Produce</button>' +
      '      <button type="button" class="fc-btn fc-btn-secondary" data-ctab-jump="smartmatch">Post Requirement / Smart Match</button>' +
      '    </div>' +
      '  </div>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      '    <h2 style="margin:0;">Fresh Harvests Near ' + esc(user.district) + '</h2>' +
      '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-ctab-jump="products">See All (' + prods.length + ')</button>' +
      '  </div>' +
      '  <div class="fc-grid-3" style="margin-bottom:24px;">' +
      featured.map(function (p) { return renderProductCard(p, farmers); }).join('') +
      '  </div>' +
      '  <div class="fc-card">' +
      '    <h3 style="margin:0 0 10px;">Logistics & Cold Storage Transparency</h3>' +
      '    <div class="fc-grid-2">' +
      centers.slice(0, 2).map(function (c) {
        return (
          '<div style="padding:12px;border:1px solid #e2e8f0;border-radius:10px;">' +
          '  <strong>' + esc(c.name) + '</strong> <span class="fc-badge fc-badge-green">' + c.distanceKm + ' km hub</span>' +
          '  <div style="font-size:0.85rem;color:#475569;margin-top:4px;">' + esc(c.district + ', ' + c.state) + ' • ' + esc(c.temperature) + ' • Storage free: ' + c.availableTons + 'T</div>' +
          '</div>'
        );
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderProductsTab() {
    const farmers = FarmConnect.StorageService.getCollection('farmers');
    const categories = ['All', 'Vegetables', 'Fruits', 'Grains & Pulses', 'Leafy Greens', 'Spices & Herbs'];
    const filtered = getFilteredProducts();

    return (
      '<section>' +
      '  <div class="fc-card" style="margin-bottom:20px;">' +
      '    <div class="fc-grid-3" style="margin-bottom:12px;">' +
      '      <div class="fc-field" style="margin-bottom:0;"><label>Search Produce or Farmer</label><input id="fc-mkt-search" class="fc-input" value="' + esc(state.search) + '" placeholder="' + esc(t('searchPlaceholder')) + '" /></div>' +
      '      <div class="fc-field" style="margin-bottom:0;"><label>Category</label><select id="fc-mkt-cat" class="fc-input">' +
      categories.map(function (c) { return '<option value="' + esc(c) + '"' + (c === state.category ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
      '      </select></div>' +
      '      <div class="fc-field" style="margin-bottom:0;"><label>Sort By</label><select id="fc-mkt-sort" class="fc-input">' +
      '        <option value="featured"' + (state.sortBy === 'featured' ? ' selected' : '') + '>Featured Fresh</option>' +
      '        <option value="price-asc"' + (state.sortBy === 'price-asc' ? ' selected' : '') + '>Price: Low to High</option>' +
      '        <option value="price-desc"' + (state.sortBy === 'price-desc' ? ' selected' : '') + '>Price: High to Low</option>' +
      '        <option value="urgent"' + (state.sortBy === 'urgent' ? ' selected' : '') + '>Save Food First (Expiring Soon)</option>' +
      '      </select></div>' +
      '    </div>' +
      FarmConnect.UI.renderLocationFields('mkt-loc', { country: state.locCountry, state: state.locState, district: state.locDistrict }, true) +
      (state.farmerFilterId
        ? '<div style="margin-top:8px;"><span class="fc-badge fc-badge-blue">Filtered by selected farmer</span> <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" id="fc-clear-farmer-filter">Clear Farmer Filter</button></div>'
        : '') +
      '  </div>' +
      (filtered.length === 0
        ? '<div class="fc-empty">No produce matches your current search or location filters.</div>'
        : '<div class="fc-grid-3">' + filtered.map(function (p) { return renderProductCard(p, farmers); }).join('') + '</div>') +
      '</section>'
    );
  }

  function renderFarmersTab() {
    const farmers = FarmConnect.StorageService.getCollection('farmers');
    const products = FarmConnect.StorageService.getCollection('products');

    return (
      '<section>' +
      '  <h2 style="margin:0 0 16px;">Verified FarmConnect Growers</h2>' +
      '  <div class="fc-grid-3">' +
      farmers
        .map(function (f) {
          const count = products.filter(function (p) { return p.farmerId === f.id && Number(p.quantityKg) > 0; }).length;
          return (
            '<div class="fc-card" style="display:flex;flex-direction:column;gap:12px;">' +
            '  <div style="display:flex;align-items:center;gap:14px;">' +
            '    <div class="fc-avatar-circle">' + FarmConnect.UI.renderSmartImg(f.photo || 'assets/images/farmer-1.svg', f.fullName, 'fc-aspect-1-1') + '</div>' +
            '    <div>' +
            '      <h3 style="margin:0;font-size:1.08rem;">' + esc(f.fullName) + '</h3>' +
            '      <div style="font-size:0.84rem;color:#475569;">' + esc(f.farmName) + '</div>' +
            '      <div style="font-size:0.82rem;color:#64748b;">' + esc(f.district + ', ' + f.state + ', ' + f.country) + '</div>' +
            '    </div>' +
            '  </div>' +
            '  <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            (f.verified ? '<span class="fc-badge fc-badge-green">✓ Verified</span>' : '') +
            '    <span class="fc-badge fc-badge-amber">★ ' + f.rating + ' (' + f.reviewsCount + ')</span>' +
            '    <span class="fc-badge fc-badge-blue">' + f.completedOrders + ' Orders</span>' +
            '  </div>' +
            '  <div style="font-size:0.86rem;color:#334155;">Available Products: <strong>' + count + '</strong></div>' +
            '  <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-view-farmer-prods="' + esc(f.id) + '">View Products</button>' +
            '</div>'
          );
        })
        .join('') +
      '  </div>' +
      '</section>'
    );
  }

  function renderSmartMatchTab(user) {
    const matches = FarmConnect.MatchingService.findMatchesForCustomer(user.id);
    const categories = ['Vegetables', 'Fruits', 'Grains & Pulses', 'Leafy Greens', 'Spices & Herbs'];

    return (
      '<section>' +
      '  <div class="fc-grid-2" style="margin-bottom:22px;">' +
      '    <div class="fc-card">' +
      '      <h3 style="margin:0 0 10px;">Post a Produce Requirement for Smart Match</h3>' +
      '      <form id="fc-cust-req-form">' +
      '        <div class="fc-grid-2">' +
      '          <div class="fc-field"><label>Product Name *</label><input class="fc-input" name="productName" required placeholder="e.g. Tomato" /></div>' +
      '          <div class="fc-field"><label>Category</label><select class="fc-input" name="category">' +
      categories.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') +
      '          </select></div>' +
      '        </div>' +
      '        <div class="fc-grid-3">' +
      '          <div class="fc-field"><label>Quantity (kg) *</label><input type="number" min="1" class="fc-input" name="quantityKg" required value="100" /></div>' +
      '          <div class="fc-field"><label>Min ₹/kg *</label><input type="number" min="1" class="fc-input" name="minPrice" required value="20" /></div>' +
      '          <div class="fc-field"><label>Max ₹/kg *</label><input type="number" min="1" class="fc-input" name="maxPrice" required value="28" /></div>' +
      '        </div>' +
      '        <div class="fc-field"><label>Required Date *</label><input type="date" class="fc-input" name="requiredDate" required value="' + new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) + '" /></div>' +
      FarmConnect.UI.renderLocationFields('creq-loc', user, false) +
      '        <button type="submit" class="fc-btn fc-btn-primary">Find Smart Matches</button>' +
      '      </form>' +
      '    </div>' +
      '    <div class="fc-card" style="background:#ecfdf5;border-color:#a7f3d0;">' +
      '      <h3 style="margin:0 0 8px;">How Smart Match Helps Zero Hunger</h3>' +
      '      <p style="font-size:0.9rem;color:#065f46;">By matching your exact quantity, budget, and delivery window with nearby farms, produce moves directly from field to kitchen before post-harvest spoilage occurs.</p>' +
      '      <div style="font-size:0.86rem;background:#ffffff;padding:12px;border-radius:10px;border:1px solid #a7f3d0;margin-top:12px;">' +
      '        <strong>Example Match:</strong> Farmer Tomato (500 kg, ₹24/kg, Madurai) ↔ Buyer Tomato (200 kg, ₹22–25/kg, Madurai) = <strong>92% Match</strong>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <h3 style="margin:0 0 12px;">Matched Farm Listings (' + matches.length + ')</h3>' +
      (matches.length === 0
        ? '<div class="fc-empty">No matches yet. Submit a requirement above to match nearby farmers.</div>'
        : '<div class="fc-grid-2">' +
          matches
            .map(function (m) {
              return (
                '<div class="fc-match-card">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;">' +
                '    <div><strong>' + esc(m.product.name) + '</strong> by ' + esc(m.farmer ? m.farmer.fullName : 'Farmer') + '</div>' +
                '    <span class="fc-match-score-ring">' + m.score + '% Match</span>' +
                '  </div>' +
                '  <div style="font-size:0.86rem;color:#475569;">Farm Price: ₹' + m.product.pricePerKg + '/kg • Available: ' + m.product.quantityKg + ' kg • ' + esc(m.product.district) + '</div>' +
                '  <ul style="margin:4px 0 8px 18px;padding:0;font-size:0.84rem;color:#334155;">' +
                m.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') +
                '  </ul>' +
                '  <div style="display:flex;gap:8px;">' +
                '    <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-cadd="' + esc(m.product.id) + '">Add to Cart</button>' +
                '    <button type="button" class="fc-btn fc-btn-sm fc-btn-accent" data-cbuy="' + esc(m.product.id) + '">Order Now</button>' +
                '  </div>' +
                '</div>'
              );
            })
            .join('') +
          '</div>') +
      '</section>'
    );
  }

  function renderCartTab(user) {
    const cart = FarmConnect.StorageService.getCart('customer');
    if (cart.length === 0) {
      return '<div class="fc-empty">Your shopping cart is empty. Browse fresh harvests under <strong>Products</strong>.</div>';
    }
    const subtotal = cart.reduce(function (s, i) { return s + i.pricePerKg * i.quantityKg; }, 0);
    const totalKg = cart.reduce(function (s, i) { return s + i.quantityKg; }, 0);
    const delivery = totalKg >= 100 ? 120 : 60;
    const total = subtotal + delivery;

    return (
      '<section class="fc-grid-2">' +
      '  <div class="fc-card">' +
      '    <h2 style="margin:0 0 14px;">Shopping Cart (' + cart.length + ' items)</h2>' +
      cart
        .map(function (c) {
          return (
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #e2e8f0;gap:12px;flex-wrap:wrap;">' +
            '  <div>' +
            '    <strong>' + esc(c.name) + '</strong>' +
            '    <div style="font-size:0.83rem;color:#64748b;">₹' + c.pricePerKg + '/kg • Farmer: ' + esc(c.farmerName) + '</div>' +
            '    <div style="font-size:0.85rem;font-weight:700;color:#047857;">Subtotal: ₹' + c.pricePerKg * c.quantityKg + '</div>' +
            '  </div>' +
            '  <div style="display:flex;align-items:center;gap:8px;">' +
            '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-cc-dec="' + esc(c.productId) + '">-5 kg</button>' +
            '    <input type="number" min="1" max="' + c.maxQty + '" value="' + c.quantityKg + '" class="fc-input" style="width:76px;padding:6px 8px;" data-cc-qty="' + esc(c.productId) + '" />' +
            '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-cc-inc="' + esc(c.productId) + '">+5 kg</button>' +
            '    <button type="button" class="fc-btn fc-btn-sm fc-btn-danger" data-cc-rem="' + esc(c.productId) + '">Remove</button>' +
            '  </div>' +
            '</div>'
          );
        })
        .join('') +
      '  </div>' +
      '  <div class="fc-card">' +
      '    <h2 style="margin:0 0 12px;">Checkout & Demo Payment</h2>' +
      '    <div style="background:#f8fafc;padding:14px;border-radius:10px;margin-bottom:14px;font-size:0.92rem;">' +
      '      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Produce Subtotal (' + totalKg + ' kg)</span><strong>₹' + subtotal + '</strong></div>' +
      '      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Farm-to-Buyer Logistics Charge</span><strong>₹' + delivery + '</strong></div>' +
      '      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Platform Packaging / Cold-Chain Fee</span><strong>₹0 (Waived)</strong></div>' +
      '      <div style="display:flex;justify-content:space-between;font-size:1.15rem;border-top:1px solid #cbd5e1;padding-top:8px;"><span>Total Amount</span><strong>₹' + total + '</strong></div>' +
      '    </div>' +
      '    <form id="fc-cust-checkout-form">' +
      '      <div class="fc-field"><label>Delivery Address *</label><textarea id="fc-chk-addr" class="fc-input" rows="2" required>' + esc(user.address) + '</textarea></div>' +
      '      <div class="fc-field"><label>Payment Method (Demo Mode Only)</label><select id="fc-chk-pay" class="fc-input">' +
      '        <option value="UPI (Demo)">UPI Instant Pay (Demo)</option>' +
      '        <option value="Card (Demo)">Debit / Credit Card (Demo)</option>' +
      '        <option value="Net Banking (Demo)">Net Banking (Demo)</option>' +
      '        <option value="Cash on Delivery (Demo)">Cash on Delivery (Demo)</option>' +
      '      </select></div>' +
      '      <p style="font-size:0.78rem;color:#64748b;margin:0 0 12px;">Prototype Notice: No real payment gateway is charged. Orders are simulated locally.</p>' +
      '      <button type="submit" class="fc-btn fc-btn-accent fc-btn-lg" style="width:100%;">Confirm & Pay ₹' + total + ' (Demo)</button>' +
      '    </form>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderOrdersTab(user) {
    const orders = getCustomerOrders(user.id);
    return (
      '<section>' +
      '  <h2 style="margin:0 0 16px;">My Produce Orders (' + orders.length + ')</h2>' +
      (orders.length === 0
        ? '<div class="fc-empty">You have not placed any orders yet.</div>'
        : orders
            .map(function (o) {
              return (
                '<div class="fc-card" style="margin-bottom:14px;">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
                '    <div><strong>Order ' + esc(o.id) + '</strong> • Farmer: <strong>' + esc(o.farmerName) + '</strong></div>' +
                '    <div style="display:flex;gap:8px;">' +
                '      <span class="fc-badge fc-badge-green">' + esc(o.paymentStatus) + '</span>' +
                '      <span class="fc-badge fc-badge-amber">' + esc(o.status) + '</span>' +
                '    </div>' +
                '  </div>' +
                '  <div style="margin:8px 0;font-size:0.9rem;">' +
                o.items.map(function (i) { return esc(i.name) + ' (' + i.quantityKg + ' kg × ₹' + i.pricePerKg + ')'; }).join(', ') +
                ' • <strong>Total Paid: ₹' + o.totalAmount + '</strong></div>' +
                '  <div style="font-size:0.83rem;color:#64748b;">Pickup: ' + esc(o.pickupLocation) + ' → Delivery: ' + esc(o.deliveryLocation) + ' • ETA: ' + esc(o.estimatedDelivery) + '</div>' +
                '  <div style="margin-top:10px;"><button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-track-order="' + esc(o.id) + '">Track Order Timeline</button></div>' +
                '</div>'
              );
            })
            .join('')) +
      '</section>'
    );
  }

  function renderTrackTab(user) {
    const orders = getCustomerOrders(user.id);
    if (orders.length === 0) {
      return '<div class="fc-empty">Place an order first to track live delivery stages.</div>';
    }
    const ord =
      orders.find(function (o) { return o.id === state.trackedOrderId; }) || orders[0];
    const currentStepIdx = TRACK_STEPS.indexOf(ord.status);

    return (
      '<section>' +
      '  <div class="fc-card" style="margin-bottom:18px;">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
      '      <div>' +
      '        <h2 style="margin:0;">Order Tracking: ' + esc(ord.id) + '</h2>' +
      '        <div style="font-size:0.88rem;color:#475569;">Farmer: <strong>' + esc(ord.farmerName) + '</strong> • Payment: <span class="fc-badge fc-badge-green">' + esc(ord.paymentStatus) + '</span></div>' +
      '      </div>' +
      '      <select id="fc-track-select" class="fc-input" style="max-width:260px;">' +
      orders.map(function (o) { return '<option value="' + esc(o.id) + '"' + (o.id === ord.id ? ' selected' : '') + '>' + esc(o.id) + ' (' + esc(o.status) + ')</option>'; }).join('') +
      '      </select>' +
      '    </div>' +
      (ord.status === 'Cancelled'
        ? '<div class="fc-form-error" style="margin-top:14px;">This order was cancelled.</div>'
        : '<div class="fc-timeline">' +
          TRACK_STEPS.map(function (step, idx) {
            const cls = idx < currentStepIdx ? 'done' : idx === currentStepIdx ? 'current' : '';
            return '<div class="fc-timeline-step ' + cls + '">' + (idx + 1) + '. ' + esc(step) + '</div>';
          }).join('') +
          '</div>') +
      '    <div class="fc-grid-3" style="margin-top:14px;font-size:0.86rem;background:#f8fafc;padding:14px;border-radius:10px;">' +
      '      <div><strong>Pickup Location</strong><div>' + esc(ord.pickupLocation) + '</div></div>' +
      '      <div><strong>Delivery Location</strong><div>' + esc(ord.deliveryLocation) + '</div></div>' +
      '      <div><strong>Collection & Cold Hub</strong><div>' + esc(ord.collectionCenter) + ' • ' + esc(ord.distanceKm) + ' km • ETA: ' + esc(ord.estimatedDelivery) + '</div></div>' +
      '    </div>' +
      (ord.status !== 'Delivered' && ord.status !== 'Cancelled'
        ? '<div style="margin-top:14px;"><button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" id="fc-sim-track-next" data-ord="' + esc(ord.id) + '">Advance Delivery Stage (Demo Simulation)</button></div>'
        : '') +
      '  </div>' +
      '</section>'
    );
  }

  function renderNotificationsTab(user) {
    const list = FarmConnect.StorageService.getCollection('notifications').filter(function (n) {
      return n.role === 'customer' && n.userId === user.id;
    });
    return (
      '<section>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">' +
      '    <h2 style="margin:0;">Customer Notifications</h2>' +
      '    <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" id="fc-cnotif-readall">Mark All Read</button>' +
      '  </div>' +
      (list.length === 0
        ? '<div class="fc-empty">No notifications yet.</div>'
        : list
            .map(function (n) {
              return (
                '<div class="fc-card" style="margin-bottom:10px;border-left:4px solid ' + (n.read ? '#cbd5e1' : '#047857') + ';">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + esc(n.title) + '</strong>' +
                (!n.read ? '<span class="fc-badge fc-badge-green">New</span>' : '<span class="fc-badge fc-badge-gray">Read</span>') +
                '  </div>' +
                '  <p style="margin:6px 0 0;font-size:0.9rem;color:#475569;">' + esc(n.message) + '</p>' +
                '</div>'
              );
            })
            .join('')) +
      '</section>'
    );
  }

  function renderProfileTab(user) {
    const types = ['Household', 'Retailer', 'Restaurant', 'Wholesale Buyer', 'Dealer'];
    return (
      '<section class="fc-grid-2">' +
      '  <div class="fc-card">' +
      '    <h2 style="margin:0 0 8px;">' + esc(user.fullName) + '</h2>' +
      '    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">' +
      '      <span class="fc-badge fc-badge-blue">' + esc(user.customerType) + '</span>' +
      '      <span class="fc-badge fc-badge-green">✓ Verified Buyer</span>' +
      '      <span class="fc-badge fc-badge-amber">★ ' + (user.rating || 4.9) + ' • ' + esc(user.paymentReliability || '100% Reliable') + '</span>' +
      '    </div>' +
      '    <div style="font-size:0.92rem;line-height:1.8;">' +
      '      <div><strong>Email:</strong> ' + esc(user.email) + '</div>' +
      '      <div><strong>Mobile:</strong> ' + esc(user.mobile) + '</div>' +
      '      <div><strong>Completed Purchases:</strong> ' + (user.completedPurchases || 0) + '</div>' +
      '      <div><strong>Location:</strong> ' + esc(user.district + ', ' + user.state + ', ' + user.country) + '</div>' +
      '      <div><strong>Delivery Address:</strong> ' + esc(user.address) + '</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="fc-card">' +
      '    <h3 style="margin:0 0 12px;">' + esc(t('editProfile', 'Edit Profile')) + '</h3>' +
      '    <form id="fc-cust-profile-form">' +
      '      <div class="fc-field"><label>Full Name</label><input class="fc-input" name="fullName" required value="' + esc(user.fullName) + '" /></div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Email</label><input class="fc-input" name="email" type="email" required value="' + esc(user.email) + '" /></div>' +
      '        <div class="fc-field"><label>Mobile</label><input class="fc-input" name="mobile" required value="' + esc(user.mobile) + '" /></div>' +
      '      </div>' +
      '      <div class="fc-field"><label>Customer Type</label><select class="fc-input" name="customerType">' +
      types.map(function (tp) { return '<option value="' + esc(tp) + '"' + (tp === user.customerType ? ' selected' : '') + '>' + esc(tp) + '</option>'; }).join('') +
      '      </select></div>' +
      FarmConnect.UI.renderLocationFields('cprof-loc', user, false) +
      '      <div class="fc-field"><label>Delivery Address</label><textarea class="fc-input" name="address" rows="2" required>' + esc(user.address) + '</textarea></div>' +
      '      <button type="submit" class="fc-btn fc-btn-primary">' + esc(t('saveChanges', 'Save Changes')) + '</button>' +
      '    </form>' +
      '  </div>' +
      '</section>'
    );
  }

  function addToCustomerCart(productId, qtyToAdd, goToCart, user) {
    const prod = FarmConnect.StorageService.getCollection('products').find(function (p) { return p.id === productId; });
    if (!prod || Number(prod.quantityKg) <= 0) {
      FarmConnect.UI.toast('This produce is currently out of stock.', 'warning');
      return;
    }
    const farmer = FarmConnect.StorageService.getCollection('farmers').find(function (f) { return f.id === prod.farmerId; });
    const cart = FarmConnect.StorageService.getCart('customer');
    const existing = cart.find(function (c) { return c.productId === productId; });
    const qty = Math.min(prod.quantityKg, Math.max(1, qtyToAdd || 10));
    if (existing) {
      existing.quantityKg = Math.min(prod.quantityKg, existing.quantityKg + qty);
    } else {
      cart.push({
        productId: prod.id,
        name: prod.name,
        pricePerKg: prod.pricePerKg,
        quantityKg: qty,
        maxQty: prod.quantityKg,
        farmerId: prod.farmerId,
        farmerName: farmer ? farmer.fullName : 'Verified Farmer',
        image: prod.image,
        pickupLocation: [prod.village, prod.district, prod.state].filter(Boolean).join(', ')
      });
    }
    FarmConnect.StorageService.saveCart('customer', cart);
    FarmConnect.UI.toast(prod.name + ' added to Cart (' + qty + ' kg).', 'success');
    if (goToCart) state.tab = 'cart';
    FarmConnect.CustomerDashboard.render(user);
  }

  function openProductDetailModal(productId, user) {
    const prod = FarmConnect.StorageService.getCollection('products').find(function (p) { return p.id === productId; });
    if (!prod) return;
    const farmer = FarmConnect.StorageService.getCollection('farmers').find(function (f) { return f.id === prod.farmerId; }) || {
      fullName: 'Verified Grower',
      farmName: 'Local Organic Farm',
      rating: 4.8,
      reviewsCount: 12,
      completedOrders: 24,
      verified: true
    };
    const centers = FarmConnect.StorageService.getCollection('coldStorage');
    const hub = centers.find(function (c) { return c.district === prod.district; }) || centers[0];

    const html =
      '<div class="fc-grid-2">' +
      '  <div>' + FarmConnect.UI.renderSmartImg(prod.image, prod.name, 'fc-aspect-4-3') + '</div>' +
      '  <div>' +
      '    <span class="fc-badge fc-badge-green">' + esc(prod.category) + '</span>' +
      '    <h2 style="margin:8px 0 4px;">' + esc(prod.name) + '</h2>' +
      '    <div class="fc-product-price" style="margin-bottom:8px;">₹' + prod.pricePerKg + ' / kg</div>' +
      '    <p style="font-size:0.9rem;color:#334155;">' + esc(prod.description) + '</p>' +
      '    <div style="font-size:0.86rem;line-height:1.7;background:#f8fafc;padding:10px;border-radius:8px;margin-bottom:10px;">' +
      '      <div><strong>Available Quantity:</strong> ' + prod.quantityKg + ' kg</div>' +
      '      <div><strong>Harvest Date:</strong> ' + esc(prod.harvestDate) + ' • <strong>Available Until:</strong> ' + esc(prod.availableUntil) + '</div>' +
      '      <div><strong>Farmer:</strong> ' + esc(farmer.fullName) + ' (' + esc(farmer.farmName) + ') — ★ ' + farmer.rating + ' (' + farmer.reviewsCount + ' reviews, ' + farmer.completedOrders + ' orders)</div>' +
      '      <div><strong>Logistics Hub:</strong> ' + esc(hub.name) + ' (' + hub.distanceKm + ' km) • Est. Delivery: 4–18 hrs</div>' +
      '    </div>' +
      '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '      <label style="font-size:0.84rem;font-weight:700;">Qty (kg):</label>' +
      '      <input type="number" id="fc-pd-qty" class="fc-input" style="width:90px;" min="1" max="' + prod.quantityKg + '" value="' + Math.min(20, prod.quantityKg) + '" />' +
      '      <button type="button" class="fc-btn fc-btn-primary" id="fc-pd-add">' + esc(t('addToCart', 'Add to Cart')) + '</button>' +
      '      <button type="button" class="fc-btn fc-btn-accent" id="fc-pd-buy">' + esc(t('buyNow', 'Buy Now')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    FarmConnect.UI.openModal(prod.name + ' — Farm Details', html, { wide: true });
    document.getElementById('fc-pd-add').addEventListener('click', function () {
      const q = Number(document.getElementById('fc-pd-qty').value) || 10;
      FarmConnect.UI.closeModal();
      addToCustomerCart(prod.id, q, false, user);
    });
    document.getElementById('fc-pd-buy').addEventListener('click', function () {
      const q = Number(document.getElementById('fc-pd-qty').value) || 10;
      FarmConnect.UI.closeModal();
      addToCustomerCart(prod.id, q, true, user);
    });
  }

  function bindEvents(user) {
    document.querySelectorAll('[data-ctab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-ctab');
        FarmConnect.CustomerDashboard.render(user);
      });
    });

    document.querySelectorAll('[data-ctab-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-ctab-jump');
        FarmConnect.CustomerDashboard.render(user);
      });
    });

    const langEl = document.getElementById('fc-cust-lang');
    if (langEl) {
      langEl.addEventListener('change', function () {
        FarmConnect.I18n.setLang(langEl.value);
        FarmConnect.CustomerDashboard.render(user);
      });
    }

    const lowBwEl = document.getElementById('fc-cust-lowbw');
    if (lowBwEl) {
      lowBwEl.addEventListener('change', function () {
        FarmConnect.I18n.setLowBandwidth(lowBwEl.checked);
      });
    }

    const logoutBtn = document.getElementById('fc-cust-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        FarmConnect.AuthService.logout();
        FarmConnect.UI.toast('Logged out from Customer Marketplace.', 'info');
        FarmConnect.App.navigate('landing');
      });
    }

    // Products filter bindings
    if (state.tab === 'products') {
      const sEl = document.getElementById('fc-mkt-search');
      if (sEl) {
        sEl.addEventListener('input', function () {
          state.search = sEl.value;
          FarmConnect.CustomerDashboard.render(user);
          const refocused = document.getElementById('fc-mkt-search');
          if (refocused) {
            refocused.focus();
            refocused.setSelectionRange(refocused.value.length, refocused.value.length);
          }
        });
      }
      const catEl = document.getElementById('fc-mkt-cat');
      if (catEl) {
        catEl.addEventListener('change', function () {
          state.category = catEl.value;
          FarmConnect.CustomerDashboard.render(user);
        });
      }
      const sortEl = document.getElementById('fc-mkt-sort');
      if (sortEl) {
        sortEl.addEventListener('change', function () {
          state.sortBy = sortEl.value;
          FarmConnect.CustomerDashboard.render(user);
        });
      }
      FarmConnect.UI.bindLocationCascade('mkt-loc', true, function (loc) {
        state.locCountry = loc.country;
        state.locState = loc.state;
        state.locDistrict = loc.district;
        FarmConnect.CustomerDashboard.render(user);
      });
      const clearF = document.getElementById('fc-clear-farmer-filter');
      if (clearF) {
        clearF.addEventListener('click', function () {
          state.farmerFilterId = '';
          FarmConnect.CustomerDashboard.render(user);
        });
      }
    }

    document.querySelectorAll('[data-prod-detail]').forEach(function (el) {
      el.addEventListener('click', function () {
        openProductDetailModal(el.getAttribute('data-prod-detail'), user);
      });
    });

    document.querySelectorAll('[data-cadd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCustomerCart(btn.getAttribute('data-cadd'), 10, false, user);
      });
    });

    document.querySelectorAll('[data-cbuy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCustomerCart(btn.getAttribute('data-cbuy'), 10, true, user);
      });
    });

    document.querySelectorAll('[data-view-farmer-prods]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.farmerFilterId = btn.getAttribute('data-view-farmer-prods');
        state.tab = 'products';
        FarmConnect.CustomerDashboard.render(user);
      });
    });

    // Smart Match requirement form
    if (state.tab === 'smartmatch') {
      FarmConnect.UI.bindLocationCascade('creq-loc', false);
      const reqForm = document.getElementById('fc-cust-req-form');
      if (reqForm) {
        reqForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(reqForm);
          const country = fd.get('country');
          const stateVal = fd.get('state');
          const district = fd.get('district');
          if (!country || !stateVal || !district) {
            FarmConnect.UI.toast('Please select Country, State, and District.', 'error');
            return;
          }
          const reqs = FarmConnect.StorageService.getCollection('buyerRequests');
          reqs.unshift({
            id: 'req_' + Date.now(),
            customerId: user.id,
            customerName: user.fullName,
            customerType: user.customerType,
            productName: String(fd.get('productName') || '').trim(),
            category: fd.get('category'),
            quantityKg: Number(fd.get('quantityKg')) || 50,
            minPrice: Number(fd.get('minPrice')) || 15,
            maxPrice: Number(fd.get('maxPrice')) || 40,
            requiredDate: fd.get('requiredDate'),
            country: country,
            state: stateVal,
            district: district
          });
          FarmConnect.StorageService.saveCollection('buyerRequests', reqs);
          FarmConnect.UI.toast('Requirement saved & Smart Matches refreshed!', 'success');
          FarmConnect.CustomerDashboard.render(user);
        });
      }
    }

    // Cart quantity controls & Checkout
    document.querySelectorAll('[data-cc-inc], [data-cc-dec], [data-cc-rem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        let cart = FarmConnect.StorageService.getCart('customer');
        const inc = btn.getAttribute('data-cc-inc');
        const dec = btn.getAttribute('data-cc-dec');
        const rem = btn.getAttribute('data-cc-rem');
        if (inc) {
          const item = cart.find(function (c) { return c.productId === inc; });
          if (item) item.quantityKg = Math.min(item.maxQty, item.quantityKg + 5);
        } else if (dec) {
          const item = cart.find(function (c) { return c.productId === dec; });
          if (item) item.quantityKg = Math.max(1, item.quantityKg - 5);
        } else if (rem) {
          cart = cart.filter(function (c) { return c.productId !== rem; });
        }
        FarmConnect.StorageService.saveCart('customer', cart);
        FarmConnect.CustomerDashboard.render(user);
      });
    });

    document.querySelectorAll('[data-cc-qty]').forEach(function (input) {
      input.addEventListener('change', function () {
        const pid = input.getAttribute('data-cc-qty');
        const cart = FarmConnect.StorageService.getCart('customer');
        const item = cart.find(function (c) { return c.productId === pid; });
        if (item) {
          item.quantityKg = Math.min(item.maxQty, Math.max(1, Number(input.value) || 1));
          FarmConnect.StorageService.saveCart('customer', cart);
          FarmConnect.CustomerDashboard.render(user);
        }
      });
    });

    const checkoutForm = document.getElementById('fc-cust-checkout-form');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const cart = FarmConnect.StorageService.getCart('customer');
        if (!cart.length) return;
        const addr = document.getElementById('fc-chk-addr').value.trim();
        const payMethod = document.getElementById('fc-chk-pay').value;
        const totalKg = cart.reduce(function (s, i) { return s + i.quantityKg; }, 0);
        const deliveryPerOrder = totalKg >= 100 ? 120 : 60;

        // Group items by farmerId so each farmer receives their dedicated order
        const byFarmer = {};
        cart.forEach(function (item) {
          if (!byFarmer[item.farmerId]) byFarmer[item.farmerId] = [];
          byFarmer[item.farmerId].push(item);
        });

        const orders = FarmConnect.StorageService.getCollection('orders');
        const products = FarmConnect.StorageService.getCollection('products');
        let lastOrderId = '';

        Object.keys(byFarmer).forEach(function (fId, idx) {
          const items = byFarmer[fId];
          const sub = items.reduce(function (s, i) { return s + i.pricePerKg * i.quantityKg; }, 0);
          const dCharge = idx === 0 ? deliveryPerOrder : 40;
          const ordId = 'ORD-' + (Date.now() + idx).toString().slice(-6);
          lastOrderId = ordId;

          orders.unshift({
            id: ordId,
            customerId: user.id,
            customerName: user.fullName,
            customerType: user.customerType,
            farmerId: fId,
            farmerName: items[0].farmerName,
            items: items.map(function (i) {
              return {
                productId: i.productId,
                name: i.name,
                quantityKg: i.quantityKg,
                pricePerKg: i.pricePerKg,
                subtotal: i.pricePerKg * i.quantityKg,
                image: i.image
              };
            }),
            subtotal: sub,
            deliveryCharge: dCharge,
            totalAmount: sub + dCharge,
            paymentMethod: payMethod,
            paymentStatus: payMethod.indexOf('Cash') !== -1 ? 'Pay on Delivery (Demo)' : 'Paid (Demo)',
            status: 'Order Placed',
            pickupLocation: items[0].pickupLocation,
            deliveryLocation: addr,
            collectionCenter: user.district + ' Cold Logistics Hub',
            estimatedDelivery: 'Within 12–24 hours',
            distanceKm: 14.0,
            createdAt: new Date().toISOString()
          });

          // Decrement product stock
          items.forEach(function (it) {
            const p = products.find(function (pr) { return pr.id === it.productId; });
            if (p) {
              p.quantityKg = Math.max(0, Number(p.quantityKg) - it.quantityKg);
              p.ordersCount = (p.ordersCount || 0) + 1;
            }
          });

          FarmConnect.StorageService.addNotification({
            userId: fId,
            role: 'farmer',
            type: 'order',
            title: 'New Produce Order ' + ordId,
            message: user.fullName + ' (' + user.customerType + ') ordered ' + items.map(function (i) { return i.quantityKg + ' kg ' + i.name; }).join(', ') + '.'
          });
        });

        FarmConnect.StorageService.saveCollection('orders', orders);
        FarmConnect.StorageService.saveCollection('products', products);
        FarmConnect.StorageService.saveCart('customer', []);

        const customers = FarmConnect.StorageService.getCollection('customers');
        const cRec = customers.find(function (c) { return c.id === user.id; });
        if (cRec) {
          cRec.completedPurchases = (cRec.completedPurchases || 0) + 1;
          FarmConnect.StorageService.saveCollection('customers', customers);
        }

        FarmConnect.StorageService.addNotification({
          userId: user.id,
          role: 'customer',
          type: 'order',
          title: 'Order Placed & Payment Confirmed (Demo)',
          message: 'Order ' + lastOrderId + ' confirmed via ' + payMethod + '. Track live delivery stages anytime.'
        });

        state.trackedOrderId = lastOrderId;
        state.tab = 'track';
        FarmConnect.UI.toast('Order ' + lastOrderId + ' placed successfully (Demo)!', 'success');
        FarmConnect.CustomerDashboard.render(user);
      });
    }

    document.querySelectorAll('[data-track-order]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.trackedOrderId = btn.getAttribute('data-track-order');
        state.tab = 'track';
        FarmConnect.CustomerDashboard.render(user);
      });
    });

    const trackSel = document.getElementById('fc-track-select');
    if (trackSel) {
      trackSel.addEventListener('change', function () {
        state.trackedOrderId = trackSel.value;
        FarmConnect.CustomerDashboard.render(user);
      });
    }

    const simTrack = document.getElementById('fc-sim-track-next');
    if (simTrack) {
      simTrack.addEventListener('click', function () {
        const oid = simTrack.getAttribute('data-ord');
        const orders = FarmConnect.StorageService.getCollection('orders');
        const ord = orders.find(function (o) { return o.id === oid; });
        if (!ord) return;
        const idx = TRACK_STEPS.indexOf(ord.status);
        if (idx !== -1 && idx < TRACK_STEPS.length - 1) {
          ord.status = TRACK_STEPS[idx + 1];
          FarmConnect.StorageService.saveCollection('orders', orders);
          FarmConnect.StorageService.addNotification({
            userId: user.id,
            role: 'customer',
            type: 'order',
            title: 'Order ' + ord.id + ': ' + ord.status,
            message: 'Simulated tracking update: your order is now "' + ord.status + '".'
          });
          FarmConnect.UI.toast('Order stage updated to: ' + ord.status, 'success');
          FarmConnect.CustomerDashboard.render(user);
        }
      });
    }

    const cNotifRead = document.getElementById('fc-cnotif-readall');
    if (cNotifRead) {
      cNotifRead.addEventListener('click', function () {
        const list = FarmConnect.StorageService.getCollection('notifications').map(function (n) {
          if (n.role === 'customer' && n.userId === user.id) n.read = true;
          return n;
        });
        FarmConnect.StorageService.saveCollection('notifications', list);
        FarmConnect.CustomerDashboard.render(user);
      });
    }

    if (state.tab === 'profile') {
      FarmConnect.UI.bindLocationCascade('cprof-loc', false);
      const profForm = document.getElementById('fc-cust-profile-form');
      if (profForm) {
        profForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(profForm);
          const res = FarmConnect.AuthService.updateProfile('customer', user.id, {
            fullName: fd.get('fullName'),
            email: fd.get('email'),
            mobile: fd.get('mobile'),
            customerType: fd.get('customerType'),
            country: fd.get('country'),
            state: fd.get('state'),
            district: fd.get('district'),
            address: fd.get('address')
          });
          if (!res.ok) {
            FarmConnect.UI.toast(res.error, 'error');
            return;
          }
          FarmConnect.UI.toast('Customer profile updated.', 'success');
          FarmConnect.CustomerDashboard.render(res.user);
        });
      }
    }
  }

  FarmConnect.CustomerDashboard = {
    resetTab: function () {
      state.tab = 'home';
    },
    render: function (user) {
      const freshUser = FarmConnect.AuthService.getCurrentUser() || user;
      const root = document.getElementById('fc-app-root');
      let content = '';
      if (state.tab === 'home') content = renderHomeTab(freshUser);
      else if (state.tab === 'products') content = renderProductsTab();
      else if (state.tab === 'farmers') content = renderFarmersTab();
      else if (state.tab === 'smartmatch') content = renderSmartMatchTab(freshUser);
      else if (state.tab === 'cart') content = renderCartTab(freshUser);
      else if (state.tab === 'orders') content = renderOrdersTab(freshUser);
      else if (state.tab === 'track') content = renderTrackTab(freshUser);
      else if (state.tab === 'notifications') content = renderNotificationsTab(freshUser);
      else if (state.tab === 'profile') content = renderProfileTab(freshUser);

      root.innerHTML =
        '<div class="fc-customer-shell">' +
        renderHeader(freshUser) +
        '<main class="fc-customer-main"><div class="fc-container">' +
        content +
        '</div></main>' +
        '</div>';

      bindEvents(freshUser);
    }
  };
})(window);
