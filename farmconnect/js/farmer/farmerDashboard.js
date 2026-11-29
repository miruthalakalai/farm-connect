/**
 * Farmer Dashboard Module
 * -----------------------
 * Top Navigation: Home | My Products | AI Prediction | Fertilizers & Seeds |
 *                 Orders | Smart Match | Notifications | Language | Profile | Logout
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  const PRESET_IMAGES = [
    { label: 'Tomatoes', path: 'assets/images/prod-tomatoes.jpg' },
    { label: 'Spinach / Greens', path: 'assets/images/prod-spinach.jpg' },
    { label: 'Red Onions', path: 'assets/images/prod-onions.jpg' },
    { label: 'Mangoes', path: 'assets/images/prod-mangoes.svg' },
    { label: 'Ponni Rice', path: 'assets/images/prod-rice.svg' },
    { label: 'Bananas', path: 'assets/images/prod-bananas.svg' }
  ];

  const state = {
    tab: 'home',
    storeTab: 'browse',
    orderFilter: 'all',
    selectedAiProductId: null
  };

  function t(key, fb) {
    return FarmConnect.I18n.t(key, fb);
  }

  function esc(s) {
    return FarmConnect.UI.escapeHtml(s);
  }

  function getUnreadCount(farmerId) {
    return FarmConnect.StorageService.getCollection('notifications').filter(function (n) {
      return n.role === 'farmer' && n.userId === farmerId && !n.read;
    }).length;
  }

  function getFarmerProducts(farmerId) {
    return FarmConnect.StorageService.getCollection('products').filter(function (p) {
      return p.farmerId === farmerId;
    });
  }

  function getFarmerOrders(farmerId) {
    return FarmConnect.StorageService.getCollection('orders').filter(function (o) {
      return o.farmerId === farmerId;
    });
  }

  function daysLeft(dateStr) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  function renderHeader(user) {
    const unread = getUnreadCount(user.id);
    const storeCartCount = FarmConnect.StorageService.getCart('store').reduce(function (sum, i) {
      return sum + i.quantity;
    }, 0);
    const pendingOrders = getFarmerOrders(user.id).filter(function (o) {
      return o.status === 'Order Placed';
    }).length;
    const isLowBw = FarmConnect.I18n.isLowBandwidth();

    const navItems = [
      { id: 'home', label: t('navHome', 'Home') },
      { id: 'products', label: t('navMyProducts', 'My Products') },
      { id: 'ai', label: t('navAiPrediction', 'AI Prediction') },
      { id: 'store', label: t('navStore', 'Fertilizers & Seeds'), count: storeCartCount },
      { id: 'orders', label: t('navOrders', 'Orders'), count: pendingOrders },
      { id: 'smartmatch', label: t('navSmartMatch', 'Smart Match') },
      { id: 'notifications', label: t('navNotifications', 'Notifications'), count: unread },
      { id: 'profile', label: t('navProfile', 'Profile') }
    ];

    return (
      '<header class="fc-farmer-header">' +
      '  <div class="fc-farmer-header-top">' +
      '    <div class="fc-farmer-brand">' +
      '      <img src="assets/logo.svg" alt="FarmConnect" />' +
      '      <div>' +
      '        <div>FarmConnect <span class="fc-badge fc-badge-amber">Farmer Portal</span></div>' +
      '        <div style="font-size:0.74rem;font-weight:500;color:#cbe6ce">' +
      esc(user.farmName || user.fullName) +
      ' • ' +
      esc(user.district + ', ' + user.state) +
      '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="fc-farmer-controls">' +
      '      <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.8rem;cursor:pointer;">' +
      '        <input type="checkbox" id="fc-farmer-lowbw"' +
      (isLowBw ? ' checked' : '') +
      ' /> ' +
      esc(t('lowBandwidth', 'Low-Bandwidth Mode')) +
      '      </label>' +
      '      ' +
      FarmConnect.I18n.renderLanguageSelect('fc-farmer-lang', '') +
      '      <button type="button" id="fc-farmer-logout" class="fc-btn fc-btn-sm fc-btn-secondary">' +
      esc(t('logout', 'Logout')) +
      '</button>' +
      '    </div>' +
      '  </div>' +
      '  <nav class="fc-farmer-nav" aria-label="Farmer Navigation">' +
      navItems
        .map(function (item) {
          const active = state.tab === item.id ? ' active' : '';
          const badge = item.count ? '<span class="fc-nav-pill-count">' + item.count + '</span>' : '';
          return (
            '<button type="button" class="fc-farmer-nav-btn' +
            active +
            '" data-ftab="' +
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

  function renderHomeTab(user) {
    const myProds = getFarmerProducts(user.id);
    const myOrders = getFarmerOrders(user.id);
    const matches = FarmConnect.MatchingService.findMatchesForFarmer(user.id);
    const centers = FarmConnect.StorageService.getCollection('coldStorage');
    const nearbyCenters = centers.filter(function (c) {
      return c.country === user.country;
    });

    const newReqCount = myOrders.filter(function (o) {
      return o.status === 'Order Placed';
    }).length;
    const completedCount = myOrders.filter(function (o) {
      return o.status === 'Delivered';
    }).length;
    const savedKg = myOrders.reduce(function (sum, o) {
      if (o.status === 'Cancelled') return sum;
      return (
        sum +
        o.items.reduce(function (s2, it) {
          return s2 + (Number(it.quantityKg) || 0);
        }, 0)
      );
    }, 180);

    return (
      '<section>' +
      '  <div class="fc-card" style="margin-bottom:20px;background:linear-gradient(120deg,#ffffff 0%,#e8f5e9 100%);">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">' +
      '      <div>' +
      '        <span class="fc-badge fc-badge-green">SDG 2: Zero Hunger • Direct Sale</span>' +
      '        <h1 style="margin:8px 0 4px;font-size:1.5rem;">' +
      esc(t('welcomeBack', 'Welcome back')) +
      ', ' +
      esc(user.fullName) +
      '</h1>' +
      '        <p style="margin:0;color:var(--fc-muted);">' +
      esc(t('coreChain')) +
      '</p>' +
      '      </div>' +
      '      <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '        <button type="button" class="fc-btn fc-btn-primary" id="fc-home-add-prod">+ Add New Harvest</button>' +
      '        <button type="button" class="fc-btn fc-btn-secondary" data-ftab-jump="smartmatch">View Smart Matches (' +
      matches.length +
      ')</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="fc-grid-4" style="margin-bottom:22px;">' +
      '    <div class="fc-kpi-card"><div class="fc-kpi-label">Active Produce Listings</div><div class="fc-kpi-val">' +
      myProds.length +
      '</div></div>' +
      '    <div class="fc-kpi-card"><div class="fc-kpi-label">New Buyer Orders</div><div class="fc-kpi-val">' +
      newReqCount +
      '</div></div>' +
      '    <div class="fc-kpi-card"><div class="fc-kpi-label">Smart Buyer Matches</div><div class="fc-kpi-val">' +
      matches.length +
      '</div></div>' +
      '    <div class="fc-kpi-card"><div class="fc-kpi-label">Food Waste Prevented</div><div class="fc-kpi-val">' +
      savedKg +
      ' kg</div></div>' +
      '  </div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-card">' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '        <h3 style="margin:0;">Top Smart Matches (Zero Waste Priority)</h3>' +
      '        <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-ftab-jump="smartmatch">Open All</button>' +
      '      </div>' +
      (matches.length
        ? matches
            .slice(0, 3)
            .map(function (m) {
              return (
                '<div style="padding:12px;border:1px solid var(--fc-border);border-radius:10px;margin-bottom:10px;">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '    <strong>' +
                esc(m.product.name) +
                ' → ' +
                esc(m.request.customerName) +
                '</strong>' +
                '    <span class="fc-match-score-ring">' +
                m.score +
                '% Match</span>' +
                '  </div>' +
                '  <div style="font-size:0.84rem;color:var(--fc-muted);margin-top:4px;">Demand: ' +
                m.request.quantityKg +
                ' kg at ₹' +
                m.request.minPrice +
                '–' +
                m.request.maxPrice +
                '/kg • ' +
                esc(m.request.district) +
                '</div>' +
                '</div>'
              );
            })
            .join('')
        : '<div class="fc-empty">Add produce listings to see matching buyers.</div>') +
      '    </div>' +
      '    <div class="fc-card">' +
      '      <h3 style="margin:0 0 12px;">Nearby Collection Centres & Cold Storage</h3>' +
      (nearbyCenters.length ? nearbyCenters : centers)
        .map(function (c) {
          const pct = Math.round((c.availableTons / c.capacityTons) * 100);
          return (
            '<div style="padding:12px;border:1px solid var(--fc-border);border-radius:10px;margin-bottom:10px;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;">' +
            '    <strong>' +
            esc(c.name) +
            '</strong>' +
            '    <span class="fc-badge fc-badge-green">' +
            c.distanceKm +
            ' km away</span>' +
            '  </div>' +
            '  <div style="font-size:0.83rem;color:var(--fc-muted);margin-top:4px;">' +
            esc(c.district + ', ' + c.state) +
            ' • ' +
            esc(c.temperature) +
            '</div>' +
            '  <div style="font-size:0.82rem;margin-top:6px;">Available Capacity: <strong>' +
            c.availableTons +
            ' / ' +
            c.capacityTons +
            ' Tons (' +
            pct +
            '% free)</strong></div>' +
            '</div>'
          );
        })
        .join('') +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderMyProductsTab(user) {
    const prods = getFarmerProducts(user.id);
    return (
      '<section>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
      '    <div>' +
      '      <h2 style="margin:0;">' +
      esc(t('navMyProducts', 'My Products')) +
      '</h2>' +
      '      <p style="margin:4px 0 0;color:var(--fc-muted);font-size:0.9rem;">Manage harvest quantities, deadlines, pricing, and locations.</p>' +
      '    </div>' +
      '    <button type="button" class="fc-btn fc-btn-primary" id="fc-btn-open-add-prod">+ Add Harvest Product</button>' +
      '  </div>' +
      (prods.length === 0
        ? '<div class="fc-empty">No products listed yet. Click <strong>+ Add Harvest Product</strong> to list your produce.</div>'
        : '<div class="fc-grid-3">' +
          prods
            .map(function (p) {
              const dl = daysLeft(p.availableUntil);
              let statusBadge = '<span class="fc-badge fc-badge-green">Available</span>';
              if (Number(p.quantityKg) <= 0) {
                statusBadge = '<span class="fc-badge fc-badge-gray">Sold Out</span>';
              } else if (dl <= 2) {
                statusBadge = '<span class="fc-badge fc-badge-red">Expiring in ' + Math.max(0, dl) + 'd</span>';
              } else if (dl <= 5) {
                statusBadge = '<span class="fc-badge fc-badge-amber">Sell within ' + dl + 'd</span>';
              }
              return (
                '<article class="fc-card" style="padding:14px;display:flex;flex-direction:column;gap:10px;">' +
                FarmConnect.UI.renderSmartImg(p.image, p.name, 'fc-aspect-4-3') +
                '  <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">' +
                '    <div>' +
                '      <span class="fc-badge fc-badge-gray">' +
                esc(p.category) +
                '</span>' +
                '      <h3 style="margin:6px 0 2px;font-size:1.1rem;">' +
                esc(p.name) +
                '</h3>' +
                '    </div>' +
                statusBadge +
                '  </div>' +
                '  <div style="font-size:0.88rem;color:var(--fc-muted);">' +
                '    <div><strong>Price:</strong> ₹' +
                esc(p.pricePerKg) +
                '/kg • <strong>Qty:</strong> ' +
                esc(p.quantityKg) +
                ' kg</div>' +
                '    <div><strong>Harvest:</strong> ' +
                esc(p.harvestDate) +
                ' • <strong>Until:</strong> ' +
                esc(p.availableUntil) +
                '</div>' +
                '    <div><strong>Location:</strong> ' +
                esc(p.district + ', ' + p.state + ', ' + p.country) +
                '</div>' +
                '    <div><strong>Orders Received:</strong> ' +
                (p.ordersCount || 0) +
                '</div>' +
                '  </div>' +
                '  <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">' +
                '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-edit-prod="' +
                esc(p.id) +
                '">Edit</button>' +
                '    <button type="button" class="fc-btn fc-btn-sm fc-btn-danger" data-del-prod="' +
                esc(p.id) +
                '">Delete</button>' +
                '  </div>' +
                '</article>'
              );
            })
            .join('') +
          '</div>') +
      '</section>'
    );
  }

  function openProductFormModal(user, existingProd) {
    const isEdit = !!existingProd;
    const p = existingProd || {
      name: '',
      category: 'Vegetables',
      quantityKg: 100,
      pricePerKg: 25,
      harvestDate: new Date().toISOString().slice(0, 10),
      availableUntil: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
      country: user.country,
      state: user.state,
      district: user.district,
      village: user.village || '',
      image: PRESET_IMAGES[0].path,
      description: ''
    };

    const categories = ['Vegetables', 'Fruits', 'Grains & Pulses', 'Leafy Greens', 'Spices & Herbs'];
    const html =
      '<form id="fc-prod-form">' +
      '  <div id="fc-prod-form-err" class="fc-form-error fc-hidden"></div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-field"><label>Product Name *</label><input class="fc-input" name="name" required value="' +
      esc(p.name) +
      '" placeholder="e.g. Tomato" /></div>' +
      '    <div class="fc-field"><label>Category *</label><select class="fc-input" name="category">' +
      categories
        .map(function (c) {
          return '<option value="' + esc(c) + '"' + (c === p.category ? ' selected' : '') + '>' + esc(c) + '</option>';
        })
        .join('') +
      '    </select></div>' +
      '  </div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-field"><label>Available Quantity (kg) *</label><input type="number" min="1" class="fc-input" name="quantityKg" required value="' +
      esc(p.quantityKg) +
      '" /></div>' +
      '    <div class="fc-field"><label>Expected Price (₹/kg) *</label><input type="number" min="1" class="fc-input" name="pricePerKg" required value="' +
      esc(p.pricePerKg) +
      '" /></div>' +
      '  </div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-field"><label>Harvest Date *</label><input type="date" class="fc-input" name="harvestDate" required value="' +
      esc(p.harvestDate) +
      '" /></div>' +
      '    <div class="fc-field"><label>Available-Until Deadline *</label><input type="date" class="fc-input" name="availableUntil" required value="' +
      esc(p.availableUntil) +
      '" /></div>' +
      '  </div>' +
      FarmConnect.UI.renderLocationFields('prod-loc', { country: p.country, state: p.state, district: p.district }, false) +
      '  <div class="fc-field"><label>Village / Farm Locality</label><input class="fc-input" name="village" value="' +
      esc(p.village) +
      '" /></div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-field"><label>Upload Product Image</label><input type="file" id="fc-prod-img-file" accept="image/*" class="fc-input" /></div>' +
      '    <div class="fc-field"><label>Or Choose Sample Produce Photo</label><select id="fc-prod-img-preset" class="fc-input">' +
      PRESET_IMAGES.map(function (img) {
        return '<option value="' + esc(img.path) + '"' + (p.image === img.path ? ' selected' : '') + '>' + esc(img.label) + '</option>';
      }).join('') +
      '    </select></div>' +
      '  </div>' +
      '  <div class="fc-field"><label>Description</label><textarea class="fc-input" name="description" rows="2" placeholder="Freshness, farming method, grade...">' +
      esc(p.description) +
      '</textarea></div>' +
      '  <input type="hidden" name="image" id="fc-prod-img-val" value="' +
      esc(p.image) +
      '" />' +
      '  <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">' +
      '    <button type="button" class="fc-btn fc-btn-secondary" id="fc-prod-cancel">Cancel</button>' +
      '    <button type="submit" class="fc-btn fc-btn-primary">' +
      (isEdit ? 'Save Product Changes' : 'Publish Product') +
      '</button>' +
      '  </div>' +
      '</form>';

    FarmConnect.UI.openModal(isEdit ? 'Edit Product: ' + p.name : 'Add New Harvest Product', html, { wide: true });
    FarmConnect.UI.bindLocationCascade('prod-loc', false);

    document.getElementById('fc-prod-cancel').addEventListener('click', FarmConnect.UI.closeModal);
    document.getElementById('fc-prod-img-preset').addEventListener('change', function (e) {
      document.getElementById('fc-prod-img-val').value = e.target.value;
    });
    document.getElementById('fc-prod-img-file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      FarmConnect.UI.readAndOptimizeImage(file, function (dataUrl) {
        if (dataUrl) {
          document.getElementById('fc-prod-img-val').value = dataUrl;
          FarmConnect.UI.toast('Product image uploaded and optimized!', 'success');
        }
      });
    });

    document.getElementById('fc-prod-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errEl = document.getElementById('fc-prod-form-err');
      const name = String(fd.get('name') || '').trim();
      const country = String(fd.get('country') || '').trim();
      const stateVal = String(fd.get('state') || '').trim();
      const district = String(fd.get('district') || '').trim();
      const qty = Number(fd.get('quantityKg'));
      const price = Number(fd.get('pricePerKg'));

      if (!name || !country || !stateVal || !district || qty <= 0 || price <= 0) {
        errEl.textContent = 'Please complete all required fields, including Country, State, and District.';
        errEl.classList.remove('fc-hidden');
        return;
      }

      const list = FarmConnect.StorageService.getCollection('products');
      if (isEdit) {
        const idx = list.findIndex(function (item) {
          return item.id === existingProd.id && item.farmerId === user.id;
        });
        if (idx !== -1) {
          list[idx] = Object.assign({}, list[idx], {
            name: name,
            category: fd.get('category'),
            quantityKg: qty,
            pricePerKg: price,
            harvestDate: fd.get('harvestDate'),
            availableUntil: fd.get('availableUntil'),
            country: country,
            state: stateVal,
            district: district,
            village: fd.get('village') || user.village,
            image: document.getElementById('fc-prod-img-val').value || PRESET_IMAGES[0].path,
            description: fd.get('description') || 'Farm fresh produce.'
          });
        }
      } else {
        list.unshift({
          id: 'prod_' + Date.now(),
          farmerId: user.id,
          name: name,
          category: fd.get('category'),
          quantityKg: qty,
          pricePerKg: price,
          harvestDate: fd.get('harvestDate'),
          availableUntil: fd.get('availableUntil'),
          country: country,
          state: stateVal,
          district: district,
          village: fd.get('village') || user.village,
          image: document.getElementById('fc-prod-img-val').value || PRESET_IMAGES[0].path,
          description: fd.get('description') || 'Directly harvested fresh farm produce.',
          ordersCount: 0
        });
      }
      FarmConnect.StorageService.saveCollection('products', list);
      FarmConnect.UI.closeModal();
      FarmConnect.UI.toast(isEdit ? 'Product updated.' : 'New product published to Marketplace!', 'success');
      FarmConnect.FarmerDashboard.render(user);
    });
  }

  function renderAiPredictionTab(user) {
    const prods = getFarmerProducts(user.id);
    if (!prods.length) {
      return '<div class="fc-empty">List at least one product under <strong>My Products</strong> to view Demo AI Predictions.</div>';
    }
    const activeProd =
      prods.find(function (p) {
        return p.id === state.selectedAiProductId;
      }) || prods[0];
    const pred = FarmConnect.MatchingService.getDemoAiPrediction(activeProd);
    const riskBadge =
      pred.riskLevel === 'High'
        ? '<span class="fc-badge fc-badge-red">High Risk (' + pred.riskPercent + '%)</span>'
        : pred.riskLevel === 'Moderate'
        ? '<span class="fc-badge fc-badge-amber">Moderate Risk (' + pred.riskPercent + '%)</span>'
        : '<span class="fc-badge fc-badge-green">Low Risk (' + pred.riskPercent + '%)</span>';

    return (
      '<section>' +
      '  <div class="fc-card" style="margin-bottom:18px;border-left:4px solid #d97706;background:#fffbeb;">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
      '      <div>' +
      '        <span class="fc-badge fc-badge-amber">' +
      esc(t('demoAiBadge', 'Demo AI Model — Sample Predictions Only')) +
      '</span>' +
      '        <h2 style="margin:8px 0 4px;">' +
      esc(t('navAiPrediction', 'AI Prediction')) +
      '</h2>' +
      '        <p style="margin:0;color:#78350f;font-size:0.88rem;">Simulated demand & spoilage analytics based on your harvest deadline, category, and regional pricing. Connect a live ML API in production.</p>' +
      '      </div>' +
      '      <div style="min-width:240px;">' +
      '        <label style="font-size:0.8rem;font-weight:700;display:block;margin-bottom:4px;">Select Produce to Analyze</label>' +
      '        <select id="fc-ai-prod-select" class="fc-input">' +
      prods
        .map(function (p) {
          return '<option value="' + esc(p.id) + '"' + (p.id === activeProd.id ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.quantityKg + ' kg — ' + esc(p.district) + ')</option>';
        })
        .join('') +
      '        </select>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="fc-grid-3" style="margin-bottom:20px;">' +
      '    <div class="fc-card"><div class="fc-kpi-label">' +
      esc(t('demandPrediction', 'Demand Prediction')) +
      '</div><div class="fc-kpi-val">' +
      esc(pred.demandLabel) +
      ' (' +
      pred.demandScore +
      '/100)</div><small style="color:var(--fc-muted);">Sample forecast for ' +
      esc(activeProd.district) +
      '</small></div>' +
      '    <div class="fc-card"><div class="fc-kpi-label">' +
      esc(t('foodWastageRisk', 'Food Wastage Risk')) +
      '</div><div style="margin-top:8px;">' +
      riskBadge +
      '</div><div style="font-size:0.85rem;color:var(--fc-muted);margin-top:8px;">' +
      pred.daysLeft +
      ' day(s) left before ' +
      esc(activeProd.availableUntil) +
      '</div></div>' +
      '    <div class="fc-card"><div class="fc-kpi-label">' +
      esc(t('suggestedPrice', 'Suggested Selling Price')) +
      '</div><div class="fc-kpi-val">₹' +
      pred.suggestedPrice +
      '/kg</div><small style="color:var(--fc-muted);">Target band: ' +
      esc(pred.suggestedRange) +
      '</small></div>' +
      '  </div>' +
      '  <div class="fc-grid-2">' +
      '    <div class="fc-card">' +
      '      <h3 style="margin:0 0 8px;">7-Day Demand Index (Demo Data)</h3>' +
      '      <div class="fc-chart-bars">' +
      pred.weeklyTrend
        .map(function (pt) {
          return (
            '<div class="fc-chart-bar-col">' +
            '  <div class="fc-chart-bar" style="height:' +
            pt.demand +
            '%;"><span>' +
            pt.demand +
            '</span></div>' +
            '  <small style="font-size:0.74rem;color:var(--fc-muted);">' +
            esc(pt.day) +
            '</small>' +
            '</div>'
          );
        })
        .join('') +
      '      </div>' +
      '      <div style="margin-top:14px;font-size:0.88rem;">' +
      '        <div><strong>' +
      esc(t('bestBuyerMatch', 'Best Buyer Match')) +
      ':</strong> ' +
      esc(pred.bestBuyerMatch) +
      '</div>' +
      '        <div style="margin-top:4px;"><strong>' +
      esc(t('suggestedQty', 'Suggested Quantity')) +
      ':</strong> ' +
      esc(pred.suggestedQty) +
      '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="fc-card">' +
      '      <h3 style="margin:0 0 12px;">' +
      esc(t('harvestAdvice', 'Harvest & Selling Recommendations')) +
      '</h3>' +
      pred.recommendations
        .map(function (rec) {
          return '<div style="padding:12px;background:#f3faf4;border:1px solid #cce3d0;border-radius:10px;margin-bottom:10px;font-size:0.9rem;">' + esc(rec) + '</div>';
        })
        .join('') +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderStoreTab(user) {
    const items = FarmConnect.StorageService.getCollection('storeProducts');
    const cart = FarmConnect.StorageService.getCart('store');
    const storeOrders = FarmConnect.StorageService.getCollection('storeOrders').filter(function (o) {
      return o.farmerId === user.id;
    });
    const cartCount = cart.reduce(function (s, i) {
      return s + i.quantity;
    }, 0);

    let bodyHtml = '';
    if (state.storeTab === 'browse') {
      bodyHtml =
        '<div class="fc-grid-2">' +
        items
          .map(function (item) {
            return (
              '<article class="fc-card" style="display:flex;gap:16px;flex-wrap:wrap;">' +
              '  <div style="width:180px;flex-shrink:0;">' +
              FarmConnect.UI.renderSmartImg(item.image, item.name, 'fc-aspect-4-3') +
              '  </div>' +
              '  <div style="flex:1;min-width:210px;display:flex;flex-direction:column;gap:6px;">' +
              '    <span class="fc-badge fc-badge-green">' +
              esc(item.category) +
              '</span>' +
              '    <h3 style="margin:2px 0;font-size:1.08rem;">' +
              esc(item.name) +
              '</h3>' +
              '    <div style="font-size:0.84rem;color:var(--fc-muted);">Brand: ' +
              esc(item.brand) +
              ' • Weight: ' +
              esc(item.weight) +
              ' • ★ ' +
              item.rating +
              ' (' +
              item.reviewsCount +
              ')</div>' +
              '    <div style="font-size:1.15rem;font-weight:800;color:#1b5e20;">₹' +
              item.price +
              '</div>' +
              '    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">' +
              '      <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-store-detail="' +
              esc(item.id) +
              '">Product Details</button>' +
              '      <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-store-add="' +
              esc(item.id) +
              '">Add to Cart</button>' +
              '      <button type="button" class="fc-btn fc-btn-sm fc-btn-accent" data-store-buy="' +
              esc(item.id) +
              '">Buy Now</button>' +
              '    </div>' +
              '  </div>' +
              '</article>'
            );
          })
          .join('') +
        '</div>';
    } else if (state.storeTab === 'cart') {
      const subtotal = cart.reduce(function (s, c) {
        return s + c.price * c.quantity;
      }, 0);
      const delivery = cart.length ? 60 : 0;
      const total = subtotal + delivery;
      bodyHtml =
        cart.length === 0
          ? '<div class="fc-empty">Your Fertilizers & Seeds cart is empty. Browse inputs to add items.</div>'
          : '<div class="fc-grid-2">' +
            '  <div class="fc-card">' +
            '    <h3 style="margin:0 0 12px;">Store Cart Items</h3>' +
            cart
              .map(function (c) {
                return (
                  '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--fc-border);gap:10px;">' +
                  '  <div><strong>' +
                  esc(c.name) +
                  '</strong><div style="font-size:0.82rem;color:var(--fc-muted);">' +
                  esc(c.weight) +
                  ' • ₹' +
                  c.price +
                  ' each</div></div>' +
                  '  <div style="display:flex;align-items:center;gap:8px;">' +
                  '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-sc-dec="' +
                  esc(c.id) +
                  '">-</button>' +
                  '    <strong>' +
                  c.quantity +
                  '</strong>' +
                  '    <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-sc-inc="' +
                  esc(c.id) +
                  '">+</button>' +
                  '    <button type="button" class="fc-btn fc-btn-sm fc-btn-danger" data-sc-rem="' +
                  esc(c.id) +
                  '">Remove</button>' +
                  '  </div>' +
                  '</div>'
                );
              })
              .join('') +
            '  </div>' +
            '  <div class="fc-card">' +
            '    <h3 style="margin:0 0 12px;">Checkout (Demo Payment)</h3>' +
            '    <div style="font-size:0.9rem;margin-bottom:12px;">' +
            '      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Subtotal</span><strong>₹' +
            subtotal +
            '</strong></div>' +
            '      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Agri Delivery Charge</span><strong>₹' +
            delivery +
            '</strong></div>' +
            '      <div style="display:flex;justify-content:space-between;font-size:1.1rem;border-top:1px solid var(--fc-border);padding-top:8px;"><span>Total Amount</span><strong>₹' +
            total +
            '</strong></div>' +
            '    </div>' +
            '    <div class="fc-field"><label>Farm Delivery Address</label><input id="fc-store-addr" class="fc-input" value="' +
            esc((user.farmName ? user.farmName + ', ' : '') + user.village + ', ' + user.district + ', ' + user.state) +
            '" /></div>' +
            '    <button type="button" id="fc-store-checkout-btn" class="fc-btn fc-btn-primary" style="width:100%;">Place Store Order (Demo Pay ₹' +
            total +
            ')</button>' +
            '  </div>' +
            '</div>';
    } else {
      const stages = ['Ordered', 'Packed', 'Shipped', 'Delivered'];
      bodyHtml =
        storeOrders.length === 0
          ? '<div class="fc-empty">No store orders placed yet.</div>'
          : storeOrders
              .map(function (ord) {
                const idx = stages.indexOf(ord.status);
                return (
                  '<div class="fc-card" style="margin-bottom:14px;">' +
                  '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
                  '    <div><strong>Order ' +
                  esc(ord.id) +
                  '</strong> • <span class="fc-badge fc-badge-green">' +
                  esc(ord.paymentStatus) +
                  '</span></div>' +
                  '    <strong>Total: ₹' +
                  ord.totalAmount +
                  '</strong>' +
                  '  </div>' +
                  '  <div style="font-size:0.86rem;color:var(--fc-muted);margin:6px 0;">Items: ' +
                  ord.items
                    .map(function (i) {
                      return esc(i.name) + ' × ' + i.quantity;
                    })
                    .join(', ') +
                  ' • Delivery: ' +
                  esc(ord.deliveryAddress) +
                  '</div>' +
                  '  <div class="fc-grid-4" style="margin-top:10px;">' +
                  stages
                    .map(function (st, sIdx) {
                      const cls = sIdx < idx ? 'fc-badge-green' : sIdx === idx ? 'fc-badge-amber' : 'fc-badge-gray';
                      return '<div style="padding:8px;border:1px solid var(--fc-border);border-radius:8px;text-align:center;"><span class="fc-badge ' + cls + '">' + esc(st) + '</span></div>';
                    })
                    .join('') +
                  '  </div>' +
                  (ord.status !== 'Delivered'
                    ? '<div style="margin-top:12px;"><button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-store-adv="' +
                      esc(ord.id) +
                      '">Advance Shipment Step (Demo)</button></div>'
                    : '') +
                  '</div>'
                );
              })
              .join('');
    }

    return (
      '<section>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
      '    <div>' +
      '      <h2 style="margin:0;">Fertilizers & Seeds Store</h2>' +
      '      <p style="margin:4px 0 0;color:var(--fc-muted);font-size:0.9rem;">Browse → Product Details → Add to Cart → Checkout → Order Tracking</p>' +
      '    </div>' +
      '    <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '      <button type="button" class="fc-btn fc-btn-sm ' +
      (state.storeTab === 'browse' ? 'fc-btn-primary' : 'fc-btn-secondary') +
      '" data-store-tab="browse">Browse Store</button>' +
      '      <button type="button" class="fc-btn fc-btn-sm ' +
      (state.storeTab === 'cart' ? 'fc-btn-primary' : 'fc-btn-secondary') +
      '" data-store-tab="cart">Cart (' +
      cartCount +
      ')</button>' +
      '      <button type="button" class="fc-btn fc-btn-sm ' +
      (state.storeTab === 'tracking' ? 'fc-btn-primary' : 'fc-btn-secondary') +
      '" data-store-tab="tracking">Order Tracking (' +
      storeOrders.length +
      ')</button>' +
      '    </div>' +
      '  </div>' +
      bodyHtml +
      '</section>'
    );
  }

  function renderOrdersTab(user) {
    const orders = getFarmerOrders(user.id);
    const tabs = [
      { id: 'all', label: 'All (' + orders.length + ')' },
      { id: 'new', label: 'New Buyer Requests' },
      { id: 'accepted', label: 'Accepted Orders' },
      { id: 'preparing', label: 'Preparing / Dispatch' },
      { id: 'completed', label: 'Completed Orders' },
      { id: 'cancelled', label: 'Cancelled Orders' }
    ];

    const filtered = orders.filter(function (o) {
      if (state.orderFilter === 'all') return true;
      if (state.orderFilter === 'new') return o.status === 'Order Placed';
      if (state.orderFilter === 'accepted') return o.status === 'Farmer Accepted';
      if (state.orderFilter === 'preparing') return ['Preparing / Harvesting', 'Packed', 'Picked Up', 'In Transit'].indexOf(o.status) !== -1;
      if (state.orderFilter === 'completed') return o.status === 'Delivered';
      if (state.orderFilter === 'cancelled') return o.status === 'Cancelled';
      return true;
    });

    const nextFlow = {
      'Order Placed': 'Farmer Accepted',
      'Farmer Accepted': 'Preparing / Harvesting',
      'Preparing / Harvesting': 'Packed',
      'Packed': 'Picked Up',
      'Picked Up': 'In Transit',
      'In Transit': 'Delivered'
    };

    return (
      '<section>' +
      '  <h2 style="margin:0 0 12px;">Farmer Produce Orders</h2>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">' +
      tabs
        .map(function (tb) {
          return (
            '<button type="button" class="fc-btn fc-btn-sm ' +
            (state.orderFilter === tb.id ? 'fc-btn-primary' : 'fc-btn-secondary') +
            '" data-forder-filter="' +
            tb.id +
            '">' +
            esc(tb.label) +
            '</button>'
          );
        })
        .join('') +
      '  </div>' +
      (filtered.length === 0
        ? '<div class="fc-empty">No orders in this category.</div>'
        : filtered
            .map(function (o) {
              const nextStatus = nextFlow[o.status];
              return (
                '<div class="fc-card" style="margin-bottom:14px;">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
                '    <div><strong>' +
                esc(o.id) +
                '</strong> • Buyer: <strong>' +
                esc(o.customerName) +
                '</strong> <span class="fc-badge fc-badge-blue">' +
                esc(o.customerType) +
                '</span></div>' +
                '    <div style="display:flex;gap:8px;align-items:center;">' +
                '      <span class="fc-badge fc-badge-green">' +
                esc(o.paymentStatus) +
                '</span>' +
                '      <span class="fc-badge fc-badge-amber">' +
                esc(o.status) +
                '</span>' +
                '    </div>' +
                '  </div>' +
                '  <div style="margin:10px 0;font-size:0.9rem;">' +
                o.items
                  .map(function (it) {
                    return esc(it.name) + ' — ' + it.quantityKg + ' kg @ ₹' + it.pricePerKg + '/kg (₹' + it.subtotal + ')';
                  })
                  .join(' | ') +
                ' • <strong>Total: ₹' +
                o.totalAmount +
                '</strong></div>' +
                '  <div style="font-size:0.83rem;color:var(--fc-muted);">Pickup: ' +
                esc(o.pickupLocation) +
                ' → Delivery: ' +
                esc(o.deliveryLocation) +
                ' • Hub: ' +
                esc(o.collectionCenter) +
                '</div>' +
                '  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">' +
                (nextStatus
                  ? '<button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-forder-adv="' +
                    esc(o.id) +
                    '" data-next-status="' +
                    esc(nextStatus) +
                    '">Move to: ' +
                    esc(nextStatus) +
                    '</button>'
                  : '') +
                (o.status === 'Order Placed' || o.status === 'Farmer Accepted'
                  ? '<button type="button" class="fc-btn fc-btn-sm fc-btn-danger" data-forder-cancel="' + esc(o.id) + '">Cancel Order</button>'
                  : '') +
                '  </div>' +
                '</div>'
              );
            })
            .join('')) +
      '</section>'
    );
  }

  function renderSmartMatchTab(user) {
    const matches = FarmConnect.MatchingService.findMatchesForFarmer(user.id);
    return (
      '<section>' +
      '  <div class="fc-card" style="margin-bottom:18px;background:#e8f5e9;">' +
      '    <h2 style="margin:0 0 6px;">Smart Match — Reduce Food Wastage</h2>' +
      '    <p style="margin:0;color:#1b5e20;font-size:0.92rem;">Matches your available harvest with verified buyer demand using Produce Name, Location, Quantity, Expected Price, and Required Date.</p>' +
      '  </div>' +
      (matches.length === 0
        ? '<div class="fc-empty">No active buyer matches found for your current listings.</div>'
        : '<div class="fc-grid-2">' +
          matches
            .map(function (m) {
              return (
                '<div class="fc-match-card">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '    <div>' +
                '      <span class="fc-badge fc-badge-blue">' +
                esc(m.request.customerType) +
                '</span>' +
                '      <h3 style="margin:6px 0 2px;">' +
                esc(m.product.name) +
                ' ↔ ' +
                esc(m.request.customerName) +
                '</h3>' +
                '    </div>' +
                '    <span class="fc-match-score-ring">' +
                m.score +
                '% Match</span>' +
                '  </div>' +
                '  <div class="fc-grid-2" style="background:#f7faf7;padding:12px;border-radius:10px;font-size:0.86rem;">' +
                '    <div><strong>Your Harvest</strong><div>' +
                esc(m.product.name) +
                ' – ' +
                m.product.quantityKg +
                ' kg – ₹' +
                m.product.pricePerKg +
                '/kg – ' +
                esc(m.product.district) +
                '</div></div>' +
                '    <div><strong>Buyer Requirement</strong><div>' +
                esc(m.request.productName) +
                ' – ' +
                m.request.quantityKg +
                ' kg – ₹' +
                m.request.minPrice +
                '–' +
                m.request.maxPrice +
                '/kg – ' +
                esc(m.request.district) +
                '</div></div>' +
                '  </div>' +
                '  <div>' +
                '    <strong style="font-size:0.84rem;">Why this buyer is a good match:</strong>' +
                '    <ul style="margin:6px 0 0 18px;padding:0;font-size:0.84rem;color:var(--fc-muted);">' +
                m.reasons
                  .map(function (r) {
                    return '<li>' + esc(r) + '</li>';
                  })
                  .join('') +
                '    </ul>' +
                '  </div>' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-top:1px solid var(--fc-border);padding-top:10px;">' +
                '    <span style="font-size:0.85rem;color:#14532d;font-weight:700;">Saves ' +
                m.potentialSavedKg +
                ' kg produce • Est. ₹' +
                m.estimatedValue +
                '</span>' +
                '    <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-accept-match="' +
                esc(m.id) +
                '">Accept & Create Direct Order</button>' +
                '  </div>' +
                '</div>'
              );
            })
            .join('') +
          '</div>') +
      '</section>'
    );
  }

  function renderNotificationsTab(user) {
    const list = FarmConnect.StorageService.getCollection('notifications').filter(function (n) {
      return n.role === 'farmer' && n.userId === user.id;
    });
    return (
      '<section>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">' +
      '    <h2 style="margin:0;">Farmer Notifications</h2>' +
      '    <div style="display:flex;gap:8px;">' +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" id="fc-fnotif-scan">Run Wastage & Price Check</button>' +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" id="fc-fnotif-readall">Mark All Read</button>' +
      '    </div>' +
      '  </div>' +
      (list.length === 0
        ? '<div class="fc-empty">No notifications yet.</div>'
        : list
            .map(function (n) {
              return (
                '<div class="fc-card" style="margin-bottom:10px;border-left:4px solid ' +
                (n.read ? '#cbd5e1' : '#2e7d32') +
                ';">' +
                '  <div style="display:flex;justify-content:space-between;align-items:center;">' +
                '    <strong>' +
                esc(n.title) +
                '</strong>' +
                (!n.read ? '<span class="fc-badge fc-badge-green">New</span>' : '<span class="fc-badge fc-badge-gray">Read</span>') +
                '  </div>' +
                '  <p style="margin:6px 0 0;font-size:0.9rem;color:var(--fc-muted);">' +
                esc(n.message) +
                '</p>' +
                '</div>'
              );
            })
            .join('')) +
      '</section>'
    );
  }

  function renderProfileTab(user) {
    return (
      '<section class="fc-grid-2">' +
      '  <div class="fc-card">' +
      '    <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;">' +
      '      <div class="fc-avatar-circle">' +
      FarmConnect.UI.renderSmartImg(user.photo || 'assets/images/farmer-1.svg', user.fullName, 'fc-aspect-1-1') +
      '      </div>' +
      '      <div>' +
      '        <h2 style="margin:0;">' +
      esc(user.fullName) +
      '</h2>' +
      '        <div style="color:var(--fc-muted);font-size:0.9rem;">' +
      esc(user.farmName) +
      '</div>' +
      '        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">' +
      '          <span class="fc-badge fc-badge-green">Verified Farmer</span>' +
      '          <span class="fc-badge fc-badge-amber">★ ' +
      (user.rating || 4.8) +
      ' (' +
      (user.reviewsCount || 1) +
      ' reviews)</span>' +
      '          <span class="fc-badge fc-badge-blue">' +
      (user.completedOrders || 0) +
      ' Completed Orders</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div style="font-size:0.92rem;line-height:1.8;">' +
      '      <div><strong>Email:</strong> ' +
      esc(user.email) +
      '</div>' +
      '      <div><strong>Mobile:</strong> ' +
      esc(user.mobile) +
      '</div>' +
      '      <div><strong>Location:</strong> ' +
      esc(FarmConnect.LocationData.formatLocation(user)) +
      '</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="fc-card">' +
      '    <h3 style="margin:0 0 12px;">' +
      esc(t('editProfile', 'Edit Profile')) +
      '</h3>' +
      '    <form id="fc-farmer-profile-form">' +
      '      <div class="fc-field"><label>Full Name</label><input class="fc-input" name="fullName" required value="' +
      esc(user.fullName) +
      '" /></div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Email</label><input class="fc-input" name="email" type="email" required value="' +
      esc(user.email) +
      '" /></div>' +
      '        <div class="fc-field"><label>Mobile</label><input class="fc-input" name="mobile" required value="' +
      esc(user.mobile) +
      '" /></div>' +
      '      </div>' +
      '      <div class="fc-field"><label>Farm Name</label><input class="fc-input" name="farmName" value="' +
      esc(user.farmName) +
      '" /></div>' +
      FarmConnect.UI.renderLocationFields('fprof-loc', user, false) +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Village</label><input class="fc-input" name="village" required value="' +
      esc(user.village) +
      '" /></div>' +
      '        <div class="fc-field"><label>Update Profile Photo</label><input type="file" id="fc-fprof-photo" accept="image/*" class="fc-input" /></div>' +
      '      </div>' +
      '      <input type="hidden" name="photo" id="fc-fprof-photo-val" value="' +
      esc(user.photo || '') +
      '" />' +
      '      <button type="submit" class="fc-btn fc-btn-primary">' +
      esc(t('saveChanges', 'Save Changes')) +
      '</button>' +
      '    </form>' +
      '  </div>' +
      '</section>'
    );
  }

  function bindEvents(user) {
    document.querySelectorAll('[data-ftab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-ftab');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    document.querySelectorAll('[data-ftab-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-ftab-jump');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    const langEl = document.getElementById('fc-farmer-lang');
    if (langEl) {
      langEl.addEventListener('change', function () {
        FarmConnect.I18n.setLang(langEl.value);
        FarmConnect.FarmerDashboard.render(user);
      });
    }

    const lowBwEl = document.getElementById('fc-farmer-lowbw');
    if (lowBwEl) {
      lowBwEl.addEventListener('change', function () {
        FarmConnect.I18n.setLowBandwidth(lowBwEl.checked);
      });
    }

    const logoutBtn = document.getElementById('fc-farmer-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        FarmConnect.AuthService.logout();
        FarmConnect.UI.toast('Logged out from Farmer Portal.', 'info');
        FarmConnect.App.navigate('landing');
      });
    }

    const addBtn = document.getElementById('fc-btn-open-add-prod') || document.getElementById('fc-home-add-prod');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        openProductFormModal(user, null);
      });
    }
    const homeAddBtn = document.getElementById('fc-home-add-prod');
    if (homeAddBtn && homeAddBtn !== addBtn) {
      homeAddBtn.addEventListener('click', function () {
        openProductFormModal(user, null);
      });
    }

    document.querySelectorAll('[data-edit-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-edit-prod');
        const prod = getFarmerProducts(user.id).find(function (p) {
          return p.id === id;
        });
        if (prod) openProductFormModal(user, prod);
      });
    });

    document.querySelectorAll('[data-del-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-del-prod');
        const list = FarmConnect.StorageService.getCollection('products').filter(function (p) {
          return !(p.id === id && p.farmerId === user.id);
        });
        FarmConnect.StorageService.saveCollection('products', list);
        FarmConnect.UI.toast('Product removed.', 'info');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    const aiSel = document.getElementById('fc-ai-prod-select');
    if (aiSel) {
      aiSel.addEventListener('change', function () {
        state.selectedAiProductId = aiSel.value;
        FarmConnect.FarmerDashboard.render(user);
      });
    }

    // Store bindings
    document.querySelectorAll('[data-store-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.storeTab = btn.getAttribute('data-store-tab');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    function addStoreItem(itemId, goToCart) {
      const items = FarmConnect.StorageService.getCollection('storeProducts');
      const prod = items.find(function (i) {
        return i.id === itemId;
      });
      if (!prod) return;
      const cart = FarmConnect.StorageService.getCart('store');
      const existing = cart.find(function (c) {
        return c.id === itemId;
      });
      if (existing) existing.quantity += 1;
      else cart.push({ id: prod.id, name: prod.name, price: prod.price, weight: prod.weight, quantity: 1 });
      FarmConnect.StorageService.saveCart('store', cart);
      FarmConnect.UI.toast(prod.name + ' added to Store Cart.', 'success');
      if (goToCart) state.storeTab = 'cart';
      FarmConnect.FarmerDashboard.render(user);
    }

    document.querySelectorAll('[data-store-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addStoreItem(btn.getAttribute('data-store-add'), false);
      });
    });

    document.querySelectorAll('[data-store-buy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addStoreItem(btn.getAttribute('data-store-buy'), true);
      });
    });

    document.querySelectorAll('[data-store-detail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-store-detail');
        const item = FarmConnect.StorageService.getCollection('storeProducts').find(function (i) {
          return i.id === id;
        });
        if (!item) return;
        const html =
          FarmConnect.UI.renderSmartImg(item.image, item.name, 'fc-aspect-16-9') +
          '<div style="margin-top:14px;">' +
          '  <span class="fc-badge fc-badge-green">' + esc(item.category) + '</span>' +
          '  <h3 style="margin:6px 0;">' + esc(item.name) + ' — ₹' + item.price + '</h3>' +
          '  <div style="font-size:0.86rem;color:var(--fc-muted);margin-bottom:10px;">Brand: ' + esc(item.brand) + ' • Weight: ' + esc(item.weight) + ' • ★ ' + item.rating + '</div>' +
          '  <p><strong>Description:</strong> ' + esc(item.description) + '</p>' +
          '  <p><strong>Benefits:</strong> ' + esc(item.benefits) + '</p>' +
          '  <p><strong>Usage Instructions:</strong> ' + esc(item.usageInstructions) + '</p>' +
          '  <p><strong>Suitable Crops:</strong> ' + esc(item.suitableCrops) + '</p>' +
          '  <div style="margin-top:12px;"><strong>Farmer Reviews:</strong>' +
          item.reviews
            .map(function (r) {
              return '<div style="padding:8px;background:#f7faf7;border-radius:8px;margin-top:6px;font-size:0.85rem;"><strong>' + esc(r.author) + '</strong> (★ ' + r.rating + '): ' + esc(r.text) + '</div>';
            })
            .join('') +
          '  </div>' +
          '  <div style="display:flex;gap:10px;margin-top:16px;">' +
          '    <button type="button" class="fc-btn fc-btn-primary" id="fc-sd-add">Add to Cart</button>' +
          '    <button type="button" class="fc-btn fc-btn-accent" id="fc-sd-buy">Buy Now</button>' +
          '  </div>' +
          '</div>';
        FarmConnect.UI.openModal(item.name, html, { wide: true });
        document.getElementById('fc-sd-add').addEventListener('click', function () {
          FarmConnect.UI.closeModal();
          addStoreItem(item.id, false);
        });
        document.getElementById('fc-sd-buy').addEventListener('click', function () {
          FarmConnect.UI.closeModal();
          addStoreItem(item.id, true);
        });
      });
    });

    document.querySelectorAll('[data-sc-inc], [data-sc-dec], [data-sc-rem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        let cart = FarmConnect.StorageService.getCart('store');
        const inc = btn.getAttribute('data-sc-inc');
        const dec = btn.getAttribute('data-sc-dec');
        const rem = btn.getAttribute('data-sc-rem');
        if (inc) {
          const item = cart.find(function (c) { return c.id === inc; });
          if (item) item.quantity += 1;
        } else if (dec) {
          const item = cart.find(function (c) { return c.id === dec; });
          if (item) item.quantity = Math.max(1, item.quantity - 1);
        } else if (rem) {
          cart = cart.filter(function (c) { return c.id !== rem; });
        }
        FarmConnect.StorageService.saveCart('store', cart);
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    const storeCheckoutBtn = document.getElementById('fc-store-checkout-btn');
    if (storeCheckoutBtn) {
      storeCheckoutBtn.addEventListener('click', function () {
        const cart = FarmConnect.StorageService.getCart('store');
        if (!cart.length) return;
        const addr = document.getElementById('fc-store-addr').value.trim();
        const subtotal = cart.reduce(function (s, c) { return s + c.price * c.quantity; }, 0);
        const orders = FarmConnect.StorageService.getCollection('storeOrders');
        orders.unshift({
          id: 'STR-' + Date.now().toString().slice(-6),
          farmerId: user.id,
          items: cart,
          deliveryCharge: 60,
          totalAmount: subtotal + 60,
          paymentStatus: 'Paid (Demo)',
          status: 'Ordered',
          deliveryAddress: addr || user.district,
          createdAt: new Date().toISOString()
        });
        FarmConnect.StorageService.saveCollection('storeOrders', orders);
        FarmConnect.StorageService.saveCart('store', []);
        state.storeTab = 'tracking';
        FarmConnect.UI.toast('Fertilizer & Seed order placed (Demo Payment)!', 'success');
        FarmConnect.FarmerDashboard.render(user);
      });
    }

    document.querySelectorAll('[data-store-adv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-store-adv');
        const stages = ['Ordered', 'Packed', 'Shipped', 'Delivered'];
        const orders = FarmConnect.StorageService.getCollection('storeOrders');
        const ord = orders.find(function (o) { return o.id === id; });
        if (ord) {
          const i = stages.indexOf(ord.status);
          if (i !== -1 && i < stages.length - 1) ord.status = stages[i + 1];
          FarmConnect.StorageService.saveCollection('storeOrders', orders);
          FarmConnect.UI.toast('Store order updated to: ' + ord.status, 'success');
          FarmConnect.FarmerDashboard.render(user);
        }
      });
    });

    // Farmer Produce Orders bindings
    document.querySelectorAll('[data-forder-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.orderFilter = btn.getAttribute('data-forder-filter');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    document.querySelectorAll('[data-forder-adv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-forder-adv');
        const nextStatus = btn.getAttribute('data-next-status');
        const orders = FarmConnect.StorageService.getCollection('orders');
        const ord = orders.find(function (o) { return o.id === id && o.farmerId === user.id; });
        if (!ord) return;
        ord.status = nextStatus;
        FarmConnect.StorageService.saveCollection('orders', orders);
        if (nextStatus === 'Delivered') {
          const farmers = FarmConnect.StorageService.getCollection('farmers');
          const f = farmers.find(function (item) { return item.id === user.id; });
          if (f) {
            f.completedOrders = (f.completedOrders || 0) + 1;
            FarmConnect.StorageService.saveCollection('farmers', farmers);
          }
        }
        FarmConnect.StorageService.addNotification({
          userId: ord.customerId,
          role: 'customer',
          type: 'order',
          title: 'Order ' + ord.id + ': ' + nextStatus,
          message: 'Farmer ' + user.fullName + ' updated your order status to "' + nextStatus + '".'
        });
        FarmConnect.UI.toast('Order ' + ord.id + ' moved to ' + nextStatus, 'success');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    document.querySelectorAll('[data-forder-cancel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-forder-cancel');
        const orders = FarmConnect.StorageService.getCollection('orders');
        const ord = orders.find(function (o) { return o.id === id && o.farmerId === user.id; });
        if (!ord) return;
        ord.status = 'Cancelled';
        FarmConnect.StorageService.saveCollection('orders', orders);
        FarmConnect.StorageService.addNotification({
          userId: ord.customerId,
          role: 'customer',
          type: 'warning',
          title: 'Order ' + ord.id + ' Cancelled',
          message: 'Order ' + ord.id + ' was cancelled by the farmer.'
        });
        FarmConnect.UI.toast('Order ' + ord.id + ' cancelled.', 'warning');
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    // Smart Match accept
    document.querySelectorAll('[data-accept-match]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const matchId = btn.getAttribute('data-accept-match');
        const matches = FarmConnect.MatchingService.findMatchesForFarmer(user.id);
        const match = matches.find(function (m) { return m.id === matchId; });
        if (!match) return;
        const orders = FarmConnect.StorageService.getCollection('orders');
        const qty = match.potentialSavedKg;
        const sub = qty * match.product.pricePerKg;
        const newOrd = {
          id: 'ORD-' + Date.now().toString().slice(-6),
          customerId: match.request.customerId,
          customerName: match.request.customerName,
          customerType: match.request.customerType,
          farmerId: user.id,
          farmerName: user.fullName,
          items: [
            {
              productId: match.product.id,
              name: match.product.name,
              quantityKg: qty,
              pricePerKg: match.product.pricePerKg,
              subtotal: sub,
              image: match.product.image
            }
          ],
          subtotal: sub,
          deliveryCharge: 80,
          totalAmount: sub + 80,
          paymentMethod: 'Smart Match Direct (Demo)',
          paymentStatus: 'Pending Buyer Payment',
          status: 'Farmer Accepted',
          pickupLocation: match.product.village + ', ' + match.product.district + ', ' + match.product.state,
          deliveryLocation: (match.buyer && match.buyer.address) || match.request.district,
          collectionCenter: match.product.district + ' Agro Collection Hub',
          estimatedDelivery: 'Within 24 hours',
          distanceKm: 12.5,
          createdAt: new Date().toISOString()
        };
        orders.unshift(newOrd);
        FarmConnect.StorageService.saveCollection('orders', orders);
        FarmConnect.StorageService.addNotification({
          userId: match.request.customerId,
          role: 'customer',
          type: 'match',
          title: 'Smart Match Accepted (' + match.score + '%)',
          message: user.fullName + ' accepted your requirement for ' + qty + ' kg ' + match.product.name + ' (Order ' + newOrd.id + ').'
        });
        FarmConnect.UI.toast('Direct Match Order ' + newOrd.id + ' created!', 'success');
        state.tab = 'orders';
        FarmConnect.FarmerDashboard.render(user);
      });
    });

    // Notifications
    const readAllBtn = document.getElementById('fc-fnotif-readall');
    if (readAllBtn) {
      readAllBtn.addEventListener('click', function () {
        const list = FarmConnect.StorageService.getCollection('notifications').map(function (n) {
          if (n.role === 'farmer' && n.userId === user.id) n.read = true;
          return n;
        });
        FarmConnect.StorageService.saveCollection('notifications', list);
        FarmConnect.FarmerDashboard.render(user);
      });
    }

    const scanBtn = document.getElementById('fc-fnotif-scan');
    if (scanBtn) {
      scanBtn.addEventListener('click', function () {
        FarmConnect.StorageService.addNotification({
          userId: user.id,
          role: 'farmer',
          type: 'warning',
          title: 'High Demand & Price Update (Demo Alert)',
          message: 'Demand in ' + user.district + ' is trending high today. Consider prioritizing harvests expiring within 3 days.'
        });
        FarmConnect.UI.toast('Generated fresh demand & wastage risk alert.', 'info');
        FarmConnect.FarmerDashboard.render(user);
      });
    }

    // Profile Edit
    if (state.tab === 'profile') {
      FarmConnect.UI.bindLocationCascade('fprof-loc', false);
      const photoInput = document.getElementById('fc-fprof-photo');
      if (photoInput) {
        photoInput.addEventListener('change', function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          FarmConnect.UI.readAndOptimizeImage(f, function (url) {
            if (url) {
              document.getElementById('fc-fprof-photo-val').value = url;
              FarmConnect.UI.toast('Profile photo ready — click Save Changes.', 'success');
            }
          });
        });
      }
      const profForm = document.getElementById('fc-farmer-profile-form');
      if (profForm) {
        profForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(profForm);
          const res = FarmConnect.AuthService.updateProfile('farmer', user.id, {
            fullName: fd.get('fullName'),
            email: fd.get('email'),
            mobile: fd.get('mobile'),
            farmName: fd.get('farmName'),
            country: fd.get('country'),
            state: fd.get('state'),
            district: fd.get('district'),
            village: fd.get('village'),
            photo: document.getElementById('fc-fprof-photo-val').value
          });
          if (!res.ok) {
            FarmConnect.UI.toast(res.error, 'error');
            return;
          }
          FarmConnect.UI.toast('Farmer profile updated successfully.', 'success');
          FarmConnect.FarmerDashboard.render(res.user);
        });
      }
    }
  }

  FarmConnect.FarmerDashboard = {
    resetTab: function () {
      state.tab = 'home';
    },
    render: function (user) {
      const freshUser = FarmConnect.AuthService.getCurrentUser() || user;
      const root = document.getElementById('fc-app-root');
      let content = '';
      if (state.tab === 'home') content = renderHomeTab(freshUser);
      else if (state.tab === 'products') content = renderMyProductsTab(freshUser);
      else if (state.tab === 'ai') content = renderAiPredictionTab(freshUser);
      else if (state.tab === 'store') content = renderStoreTab(freshUser);
      else if (state.tab === 'orders') content = renderOrdersTab(freshUser);
      else if (state.tab === 'smartmatch') content = renderSmartMatchTab(freshUser);
      else if (state.tab === 'notifications') content = renderNotificationsTab(freshUser);
      else if (state.tab === 'profile') content = renderProfileTab(freshUser);

      root.innerHTML =
        '<div class="fc-farmer-shell">' +
        renderHeader(freshUser) +
        '<main class="fc-farmer-main"><div class="fc-container">' +
        content +
        '</div></main>' +
        '</div>';

      bindEvents(freshUser);
    }
  };
})(window);
