/**
 * FarmConnect Main Application Controller & Strict Role Router
 * ------------------------------------------------------------
 * Manages Landing Page, separate Farmer/Customer Login & Registration portals,
 * Demo Forgot Password flow, Language/Low-Bandwidth preferences, and strict
 * role-based route protection.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  function t(key, fb) {
    return FarmConnect.I18n.t(key, fb);
  }

  function esc(s) {
    return FarmConnect.UI.escapeHtml(s);
  }

  function renderLandingNav() {
    const isLowBw = FarmConnect.I18n.isLowBandwidth();
    return (
      '<header class="fc-landing-nav">' +
      '  <div class="fc-container fc-landing-nav-inner">' +
      '    <a href="#landing" class="fc-brand" data-nav="landing">' +
      '      <img src="assets/logo.svg" alt="FarmConnect Logo" />' +
      '      <div>' +
      '        <div class="fc-brand-title">' + esc(t('appName', 'FarmConnect')) + '</div>' +
      '        <div class="fc-brand-sub">SDG 2: Zero Hunger</div>' +
      '      </div>' +
      '    </a>' +
      '    <nav class="fc-landing-links" aria-label="Landing Navigation">' +
      '      <a href="#about-section">' + esc(t('aboutTitle', 'About FarmConnect')) + '</a>' +
      '      <a href="#how-section">' + esc(t('howItWorksTitle', 'How It Works')) + '</a>' +
      '      <a href="#sdg2-section">' + esc(t('sdg2Title', 'SDG 2: Zero Hunger')) + '</a>' +
      '    </nav>' +
      '    <div class="fc-landing-actions">' +
      '      <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.8rem;cursor:pointer;">' +
      '        <input type="checkbox" id="fc-landing-lowbw"' + (isLowBw ? ' checked' : '') + ' /> ' + esc(t('lowBandwidth', 'Low-Bandwidth Mode')) +
      '      </label>' +
      '      ' + FarmConnect.I18n.renderLanguageSelect('fc-landing-lang', '') +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-primary" data-nav="farmer-login">Farmer ' + esc(t('login', 'Login')) + '</button>' +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-accent" data-nav="customer-login">Buyer ' + esc(t('login', 'Login')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '</header>'
    );
  }

  function renderLandingPage() {
    const coldCenters = FarmConnect.StorageService.getCollection('coldStorage');
    return (
      renderLandingNav() +
      '<main>' +
      '  <section class="fc-hero">' +
      '    <div class="fc-hero-bg" aria-hidden="true"></div>' +
      '    <div class="fc-container fc-hero-grid">' +
      '      <div>' +
      '        <span class="fc-hero-pill">UN SDG 2: Zero Hunger • Direct Farm-to-Buyer Platform</span>' +
      '        <h1>' + esc(t('heroTitle')) + '</h1>' +
      '        <p>' + esc(t('heroSubtitle')) + '</p>' +
      '        <div class="fc-chain-banner">' + esc(t('coreChain')) + '</div>' +
      '        <div style="display:flex;gap:12px;flex-wrap:wrap;">' +
      '          <button type="button" class="fc-btn fc-btn-lg fc-btn-secondary" data-nav="farmer-register">' + esc(t('farmerRegister', 'Farmer Registration')) + '</button>' +
      '          <button type="button" class="fc-btn fc-btn-lg fc-btn-accent" data-nav="customer-register">' + esc(t('customerRegister', 'Customer Registration')) + '</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="fc-hero-media">' +
      FarmConnect.UI.renderSmartImg('assets/images/hero-farm.jpg', 'Farmers harvesting fresh vegetables and fruits on green farmland', 'fc-aspect-16-9') +
      '        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;">' +
      FarmConnect.UI.renderSmartImg('assets/images/prod-tomatoes.jpg', 'Fresh red tomatoes', 'fc-aspect-4-3') +
      FarmConnect.UI.renderSmartImg('assets/images/prod-spinach.jpg', 'Organic leafy spinach', 'fc-aspect-4-3') +
      FarmConnect.UI.renderSmartImg('assets/images/prod-onions.jpg', 'Farm harvested red onions', 'fc-aspect-4-3') +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="fc-role-section">' +
      '    <div class="fc-container fc-grid-2">' +
      '      <div class="fc-role-card fc-role-card-farmer">' +
      '        <div>' +
      '          <span class="fc-badge fc-badge-green">Portal 1 • Growers & Producers</span>' +
      '          <h2 style="margin-top:10px;">' + esc(t('farmerOptionTitle')) + '</h2>' +
      '          <p>' + esc(t('farmerOptionDesc')) + '</p>' +
      '        </div>' +
      '        <div class="fc-role-btns">' +
      '          <button type="button" class="fc-btn fc-btn-primary" data-nav="farmer-login">' + esc(t('farmerLogin', 'Farmer Login')) + '</button>' +
      '          <button type="button" class="fc-btn fc-btn-secondary" data-nav="farmer-register">' + esc(t('farmerRegister', 'Farmer Registration')) + '</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="fc-role-card fc-role-card-customer">' +
      '        <div>' +
      '          <span class="fc-badge fc-badge-amber">Portal 2 • Households, Retailers, Restaurants & Dealers</span>' +
      '          <h2 style="margin-top:10px;">' + esc(t('customerOptionTitle')) + '</h2>' +
      '          <p>' + esc(t('customerOptionDesc')) + '</p>' +
      '        </div>' +
      '        <div class="fc-role-btns">' +
      '          <button type="button" class="fc-btn fc-btn-accent" data-nav="customer-login">' + esc(t('customerLogin', 'Customer Login')) + '</button>' +
      '          <button type="button" class="fc-btn fc-btn-secondary" data-nav="customer-register">' + esc(t('customerRegister', 'Customer Registration')) + '</button>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="about-section" class="fc-section fc-section-alt">' +
      '    <div class="fc-container">' +
      '      <div class="fc-section-head">' +
      '        <h2>' + esc(t('aboutTitle', 'About FarmConnect')) + '</h2>' +
      '        <p>Bridging rural harvests and urban demand with smart matching, transparent pricing, and regional cold-chain hubs.</p>' +
      '      </div>' +
      '      <div class="fc-grid-3">' +
      '        <div class="fc-card"><h3 style="margin:0 0 8px;">Direct Farm-to-Buyer</h3><p style="margin:0;color:var(--fc-muted);">Farmers set fair prices and connect directly with households, restaurants, retailers, and wholesale dealers without multi-layer brokerage delays.</p></div>' +
      '        <div class="fc-card"><h3 style="margin:0 0 8px;">Smart Match & Demo AI</h3><p style="margin:0;color:var(--fc-muted);">Matches perishable produce with active nearby buyers using price, quantity, location, and deadline urgency to prevent spoilage.</p></div>' +
      '        <div class="fc-card"><h3 style="margin:0 0 8px;">Cold Storage & Agri Store</h3><p style="margin:0;color:var(--fc-muted);">Surfaces nearby collection centres with live storage capacity while giving farmers direct access to certified seeds and organic fertilizers.</p></div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="how-section" class="fc-section">' +
      '    <div class="fc-container">' +
      '      <div class="fc-section-head">' +
      '        <h2>' + esc(t('howItWorksTitle', 'How It Works')) + '</h2>' +
      '        <p>Four streamlined steps from harvest field to buyer doorstep.</p>' +
      '      </div>' +
      '      <div class="fc-grid-4">' +
      '        <div class="fc-card"><span class="fc-step-num">1</span><h3 style="margin:0 0 6px;">Separate Role Sign-Up</h3><p style="margin:0;color:var(--fc-muted);font-size:0.9rem;">Farmers and Buyers register on dedicated portals with verified location hierarchy.</p></div>' +
      '        <div class="fc-card"><span class="fc-step-num">2</span><h3 style="margin:0 0 6px;">List Harvest or Demand</h3><p style="margin:0;color:var(--fc-muted);font-size:0.9rem;">Farmers publish harvest dates and deadlines; buyers browse or post requirements.</p></div>' +
      '        <div class="fc-card"><span class="fc-step-num">3</span><h3 style="margin:0 0 6px;">Smart Match & Order</h3><p style="margin:0;color:var(--fc-muted);font-size:0.9rem;">High-score matches (e.g. 92% Tomato Madurai) connect buyers before produce spoils.</p></div>' +
      '        <div class="fc-card"><span class="fc-step-num">4</span><h3 style="margin:0 0 6px;">Tracked Logistics</h3><p style="margin:0;color:var(--fc-muted);font-size:0.9rem;">7-stage order tracking from Farm Accepted through Cold Hub Dispatch to Delivered.</p></div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section id="sdg2-section" class="fc-section">' +
      '    <div class="fc-container">' +
      '      <div class="fc-sdg-box">' +
      '        <span class="fc-badge fc-badge-amber">United Nations Sustainable Development Goal 2</span>' +
      '        <h2 style="margin:10px 0 8px;">' + esc(t('sdg2Title')) + '</h2>' +
      '        <p style="margin:0;max-width:760px;color:#e8f5e9;">Up to 30% of fresh produce is lost between farm and market due to fragmented demand and delayed transport. FarmConnect cuts transit time and connects surplus harvests with nearby cold storage hubs (' + coldCenters.length + ' active regional hubs in prototype) and verified buyers.</p>' +
      '        <div class="fc-sdg-stats">' +
      '          <div class="fc-sdg-stat"><strong>40% Faster</strong><span>Farm-to-buyer dispatch via district-first Smart Match</span></div>' +
      '          <div class="fc-sdg-stat"><strong>8 Languages</strong><span>English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi</span></div>' +
      '          <div class="fc-sdg-stat"><strong>4 Countries</strong><span>Global Country → State → District cascade (India, US, Australia, UK)</span></div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '</main>' +
      '<footer class="fc-landing-footer">' +
      '  <div class="fc-container" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
      '    <div><strong>FarmConnect</strong> — Farmer to Customer Direct Marketplace (SDG 2: Zero Hunger Prototype). Firebase-ready architecture.</div>' +
      '    <button type="button" id="fc-reset-demo-btn" class="fc-btn fc-btn-sm fc-btn-secondary">Reset Demo Data</button>' +
      '  </div>' +
      '</footer>'
    );
  }

  function renderAuthTopBar(titleLabel) {
    return (
      '<header class="fc-landing-nav">' +
      '  <div class="fc-container fc-landing-nav-inner">' +
      '    <a href="#landing" class="fc-brand" data-nav="landing">' +
      '      <img src="assets/logo.svg" alt="FarmConnect" />' +
      '      <div>' +
      '        <div class="fc-brand-title">FarmConnect</div>' +
      '        <div class="fc-brand-sub">' + esc(titleLabel) + '</div>' +
      '      </div>' +
      '    </a>' +
      '    <div class="fc-landing-actions">' +
      FarmConnect.I18n.renderLanguageSelect('fc-auth-lang', '') +
      '      <button type="button" class="fc-btn fc-btn-sm fc-btn-secondary" data-nav="landing">← Back to Home</button>' +
      '    </div>' +
      '  </div>' +
      '</header>'
    );
  }

  function renderFarmerLogin() {
    return (
      '<div class="fc-auth-shell">' +
      renderAuthTopBar('Farmer Authentication Portal') +
      '<div class="fc-auth-wrap">' +
      '  <div class="fc-auth-card fc-auth-card-sm">' +
      '    <span class="fc-auth-badge fc-auth-badge-farmer">Farmer Account Portal (Separate from Customer)</span>' +
      '    <h1 style="margin:0 0 6px;font-size:1.5rem;">' + esc(t('farmerLogin', 'Farmer Login')) + '</h1>' +
      '    <p style="margin:0 0 18px;color:var(--fc-muted);font-size:0.9rem;">Sign in to access your Farmer Dashboard, AI Predictions, and Smart Match.</p>' +
      '    <div id="fc-auth-error" class="fc-form-error fc-hidden"></div>' +
      '    <form id="fc-farmer-login-form">' +
      '      <div class="fc-field"><label>Email or Mobile Number *</label><input class="fc-input" id="fc-fl-id" name="identifier" required placeholder="ravi@farmconnect.demo or 9876543210" /></div>' +
      '      <div class="fc-field"><label>Password *</label><input type="password" class="fc-input" id="fc-fl-pw" name="password" required placeholder="Enter password" /></div>' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;font-size:0.86rem;">' +
      '        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="remember" checked /> Remember Me</label>' +
      '        <button type="button" id="fc-fl-forgot" style="background:none;border:none;color:var(--fc-green-700);font-weight:600;cursor:pointer;padding:0;">Forgot Password?</button>' +
      '      </div>' +
      '      <button type="submit" class="fc-btn fc-btn-primary" style="width:100%;">Login to Farmer Dashboard</button>' +
      '    </form>' +
      '    <div style="margin-top:14px;text-align:center;font-size:0.9rem;">' +
      '      New grower? <a href="#farmer-register" data-nav="farmer-register"><strong>Create New Farmer Account</strong></a>' +
      '    </div>' +
      '    <div class="fc-demo-fill-box">' +
      '      <strong>Demo Farmer Account:</strong> <code>ravi@farmconnect.demo</code> / <code>farmer123</code> ' +
      '      <button type="button" id="fc-fill-demo-farmer" class="fc-btn fc-btn-sm fc-btn-secondary" style="margin-left:8px;">Fill Demo</button>' +
      '    </div>' +
      '  </div>' +
      '</div></div>'
    );
  }

  function renderFarmerRegister() {
    return (
      '<div class="fc-auth-shell">' +
      renderAuthTopBar('Farmer Registration Portal') +
      '<div class="fc-auth-wrap">' +
      '  <div class="fc-auth-card">' +
      '    <span class="fc-auth-badge fc-auth-badge-farmer">Farmer Account Registration</span>' +
      '    <h1 style="margin:0 0 6px;font-size:1.5rem;">' + esc(t('farmerRegister', 'Farmer Registration')) + '</h1>' +
      '    <p style="margin:0 0 18px;color:var(--fc-muted);font-size:0.9rem;">Create an independent Farmer account to list produce and connect directly with buyers.</p>' +
      '    <div id="fc-auth-error" class="fc-form-error fc-hidden"></div>' +
      '    <form id="fc-farmer-reg-form">' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Full Name *</label><input class="fc-input" name="fullName" required placeholder="e.g. Ravi Kumar" /></div>' +
      '        <div class="fc-field"><label>Farm Name (Optional)</label><input class="fc-input" name="farmName" placeholder="e.g. Green Valley Farms" /></div>' +
      '      </div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Email Address *</label><input type="email" class="fc-input" name="email" required placeholder="farmer@example.com" /></div>' +
      '        <div class="fc-field"><label>Mobile Number *</label><input class="fc-input" name="mobile" required placeholder="10-digit mobile number" /></div>' +
      '      </div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Password (min 6 chars) *</label><input type="password" class="fc-input" name="password" required minlength="6" /></div>' +
      '        <div class="fc-field"><label>Confirm Password *</label><input type="password" class="fc-input" name="confirmPassword" required minlength="6" /></div>' +
      '      </div>' +
      FarmConnect.UI.renderLocationFields('freg-loc', { country: 'India', state: 'Tamil Nadu', district: 'Madurai' }, false) +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Village *</label><input class="fc-input" name="village" required placeholder="e.g. Alanganallur" /></div>' +
      '        <div class="fc-field"><label>Profile Photo (Optional)</label><input type="file" id="fc-freg-photo" accept="image/*" class="fc-input" /></div>' +
      '      </div>' +
      '      <input type="hidden" id="fc-freg-photo-val" value="assets/images/farmer-1.svg" />' +
      '      <button type="submit" class="fc-btn fc-btn-primary fc-btn-lg" style="width:100%;">Create Farmer Account</button>' +
      '    </form>' +
      '    <div style="margin-top:14px;text-align:center;font-size:0.9rem;">' +
      '      Already registered as a Farmer? <a href="#farmer-login" data-nav="farmer-login"><strong>Farmer Login</strong></a>' +
      '    </div>' +
      '  </div>' +
      '</div></div>'
    );
  }

  function renderCustomerLogin() {
    return (
      '<div class="fc-auth-shell">' +
      renderAuthTopBar('Customer / Buyer Authentication Portal') +
      '<div class="fc-auth-wrap">' +
      '  <div class="fc-auth-card fc-auth-card-sm">' +
      '    <span class="fc-auth-badge fc-auth-badge-customer">Customer / Buyer Portal (Separate from Farmer)</span>' +
      '    <h1 style="margin:0 0 6px;font-size:1.5rem;">' + esc(t('customerLogin', 'Customer Login')) + '</h1>' +
      '    <p style="margin:0 0 18px;color:var(--fc-muted);font-size:0.9rem;">Sign in to browse verified farm harvests, place orders, and track deliveries.</p>' +
      '    <div id="fc-auth-error" class="fc-form-error fc-hidden"></div>' +
      '    <form id="fc-cust-login-form">' +
      '      <div class="fc-field"><label>Email or Mobile Number *</label><input class="fc-input" id="fc-cl-id" name="identifier" required placeholder="ananya@farmconnect.demo or 9443112233" /></div>' +
      '      <div class="fc-field"><label>Password *</label><input type="password" class="fc-input" id="fc-cl-pw" name="password" required placeholder="Enter password" /></div>' +
      '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;font-size:0.86rem;">' +
      '        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="remember" checked /> Remember Me</label>' +
      '        <button type="button" id="fc-cl-forgot" style="background:none;border:none;color:#ea580c;font-weight:600;cursor:pointer;padding:0;">Forgot Password?</button>' +
      '      </div>' +
      '      <button type="submit" class="fc-btn fc-btn-accent" style="width:100%;">Login to Customer Marketplace</button>' +
      '    </form>' +
      '    <div style="margin-top:14px;text-align:center;font-size:0.9rem;">' +
      '      New buyer? <a href="#customer-register" data-nav="customer-register"><strong>Create New Customer Account</strong></a>' +
      '    </div>' +
      '    <div class="fc-demo-fill-box">' +
      '      <strong>Demo Customer Account:</strong> <code>ananya@farmconnect.demo</code> / <code>customer123</code> ' +
      '      <button type="button" id="fc-fill-demo-customer" class="fc-btn fc-btn-sm fc-btn-secondary" style="margin-left:8px;">Fill Demo</button>' +
      '    </div>' +
      '  </div>' +
      '</div></div>'
    );
  }

  function renderCustomerRegister() {
    const types = ['Household', 'Retailer', 'Restaurant', 'Wholesale Buyer', 'Dealer'];
    return (
      '<div class="fc-auth-shell">' +
      renderAuthTopBar('Customer / Buyer Registration Portal') +
      '<div class="fc-auth-wrap">' +
      '  <div class="fc-auth-card">' +
      '    <span class="fc-auth-badge fc-auth-badge-customer">Customer / Buyer Registration</span>' +
      '    <h1 style="margin:0 0 6px;font-size:1.5rem;">' + esc(t('customerRegister', 'Customer Registration')) + '</h1>' +
      '    <p style="margin:0 0 18px;color:var(--fc-muted);font-size:0.9rem;">Create an independent Buyer account for Households, Retailers, Restaurants, Wholesalers, or Dealers.</p>' +
      '    <div id="fc-auth-error" class="fc-form-error fc-hidden"></div>' +
      '    <form id="fc-cust-reg-form">' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Full Name *</label><input class="fc-input" name="fullName" required placeholder="e.g. Ananya Sundaram" /></div>' +
      '        <div class="fc-field"><label>Customer Type *</label><select class="fc-input" name="customerType" required>' +
      types.map(function (tp) { return '<option value="' + esc(tp) + '">' + esc(tp) + '</option>'; }).join('') +
      '        </select></div>' +
      '      </div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Email Address *</label><input type="email" class="fc-input" name="email" required placeholder="buyer@example.com" /></div>' +
      '        <div class="fc-field"><label>Mobile Number *</label><input class="fc-input" name="mobile" required placeholder="10-digit mobile number" /></div>' +
      '      </div>' +
      '      <div class="fc-grid-2">' +
      '        <div class="fc-field"><label>Password (min 6 chars) *</label><input type="password" class="fc-input" name="password" required minlength="6" /></div>' +
      '        <div class="fc-field"><label>Confirm Password *</label><input type="password" class="fc-input" name="confirmPassword" required minlength="6" /></div>' +
      '      </div>' +
      FarmConnect.UI.renderLocationFields('creg-loc', { country: 'India', state: 'Tamil Nadu', district: 'Madurai' }, false) +
      '      <div class="fc-field"><label>Delivery Address *</label><textarea class="fc-input" name="address" rows="2" required placeholder="Street, landmark, postal code"></textarea></div>' +
      '      <button type="submit" class="fc-btn fc-btn-accent fc-btn-lg" style="width:100%;">Create Customer Account</button>' +
      '    </form>' +
      '    <div style="margin-top:14px;text-align:center;font-size:0.9rem;">' +
      '      Already registered as a Buyer? <a href="#customer-login" data-nav="customer-login"><strong>Customer Login</strong></a>' +
      '    </div>' +
      '  </div>' +
      '</div></div>'
    );
  }

  function openForgotPasswordModal(role) {
    const html =
      '<form id="fc-forgot-form">' +
      '  <p style="margin:0 0 12px;font-size:0.9rem;color:var(--fc-muted);">Demo Password Reset for <strong>' + esc(role.toUpperCase()) + '</strong> account. Enter your registered email or mobile and set a new password.</p>' +
      '  <div id="fc-forgot-msg" class="fc-form-error fc-hidden"></div>' +
      '  <div class="fc-field"><label>Registered Email or Mobile *</label><input class="fc-input" name="identifier" required /></div>' +
      '  <div class="fc-field"><label>New Password (min 6 chars) *</label><input type="password" class="fc-input" name="newPassword" required minlength="6" /></div>' +
      '  <button type="submit" class="fc-btn fc-btn-primary" style="width:100%;">Reset Password (Demo)</button>' +
      '</form>';
    FarmConnect.UI.openModal('Reset ' + (role === 'farmer' ? 'Farmer' : 'Customer') + ' Password', html);
    document.getElementById('fc-forgot-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = FarmConnect.AuthService.resetPasswordDemo(role, fd.get('identifier'), fd.get('newPassword'));
      const msgEl = document.getElementById('fc-forgot-msg');
      if (!res.ok) {
        msgEl.className = 'fc-form-error';
        msgEl.textContent = res.error;
        msgEl.classList.remove('fc-hidden');
        return;
      }
      FarmConnect.UI.closeModal();
      FarmConnect.UI.toast(res.message, 'success');
    });
  }

  function showAuthError(msg) {
    const el = document.getElementById('fc-auth-error');
    if (el) {
      el.textContent = msg;
      el.classList.remove('fc-hidden');
    }
  }

  function bindGlobalViewEvents(view) {
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        FarmConnect.App.navigate(el.getAttribute('data-nav'));
      });
    });

    const langEl = document.getElementById('fc-landing-lang') || document.getElementById('fc-auth-lang');
    if (langEl) {
      langEl.addEventListener('change', function () {
        FarmConnect.I18n.setLang(langEl.value);
        FarmConnect.App.render(view);
      });
    }

    const lowBw = document.getElementById('fc-landing-lowbw');
    if (lowBw) {
      lowBw.addEventListener('change', function () {
        FarmConnect.I18n.setLowBandwidth(lowBw.checked);
      });
    }

    const resetBtn = document.getElementById('fc-reset-demo-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        FarmConnect.StorageService.resetDemoData();
        FarmConnect.UI.toast('Demo database reset to initial sample state.', 'info');
        FarmConnect.App.navigate('landing');
      });
    }

    if (view === 'farmer-login') {
      document.getElementById('fc-fill-demo-farmer').addEventListener('click', function () {
        document.getElementById('fc-fl-id').value = 'ravi@farmconnect.demo';
        document.getElementById('fc-fl-pw').value = 'farmer123';
      });
      document.getElementById('fc-fl-forgot').addEventListener('click', function () {
        openForgotPasswordModal('farmer');
      });
      document.getElementById('fc-farmer-login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = FarmConnect.AuthService.loginFarmer(fd.get('identifier'), fd.get('password'), fd.get('remember'));
        if (!res.ok) {
          showAuthError(res.error);
          return;
        }
        FarmConnect.FarmerDashboard.resetTab();
        FarmConnect.UI.toast('Welcome to Farmer Dashboard, ' + res.user.fullName + '!', 'success');
        FarmConnect.App.navigate('farmer-dashboard');
      });
    }

    if (view === 'farmer-register') {
      FarmConnect.UI.bindLocationCascade('freg-loc', false);
      const photoEl = document.getElementById('fc-freg-photo');
      if (photoEl) {
        photoEl.addEventListener('change', function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          FarmConnect.UI.readAndOptimizeImage(f, function (url) {
            if (url) {
              document.getElementById('fc-freg-photo-val').value = url;
              FarmConnect.UI.toast('Profile photo attached.', 'success');
            }
          });
        });
      }
      document.getElementById('fc-farmer-reg-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = FarmConnect.AuthService.registerFarmer({
          fullName: fd.get('fullName'),
          farmName: fd.get('farmName'),
          email: fd.get('email'),
          mobile: fd.get('mobile'),
          password: fd.get('password'),
          confirmPassword: fd.get('confirmPassword'),
          country: fd.get('country'),
          state: fd.get('state'),
          district: fd.get('district'),
          village: fd.get('village'),
          photo: document.getElementById('fc-freg-photo-val').value
        });
        if (!res.ok) {
          showAuthError(res.error);
          return;
        }
        FarmConnect.FarmerDashboard.resetTab();
        FarmConnect.UI.toast('Farmer account created! Redirecting to Farmer Dashboard.', 'success');
        FarmConnect.App.navigate('farmer-dashboard');
      });
    }

    if (view === 'customer-login') {
      document.getElementById('fc-fill-demo-customer').addEventListener('click', function () {
        document.getElementById('fc-cl-id').value = 'ananya@farmconnect.demo';
        document.getElementById('fc-cl-pw').value = 'customer123';
      });
      document.getElementById('fc-cl-forgot').addEventListener('click', function () {
        openForgotPasswordModal('customer');
      });
      document.getElementById('fc-cust-login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = FarmConnect.AuthService.loginCustomer(fd.get('identifier'), fd.get('password'), fd.get('remember'));
        if (!res.ok) {
          showAuthError(res.error);
          return;
        }
        FarmConnect.CustomerDashboard.resetTab();
        FarmConnect.UI.toast('Welcome to Customer Marketplace, ' + res.user.fullName + '!', 'success');
        FarmConnect.App.navigate('customer-dashboard');
      });
    }

    if (view === 'customer-register') {
      FarmConnect.UI.bindLocationCascade('creg-loc', false);
      document.getElementById('fc-cust-reg-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = FarmConnect.AuthService.registerCustomer({
          fullName: fd.get('fullName'),
          customerType: fd.get('customerType'),
          email: fd.get('email'),
          mobile: fd.get('mobile'),
          password: fd.get('password'),
          confirmPassword: fd.get('confirmPassword'),
          country: fd.get('country'),
          state: fd.get('state'),
          district: fd.get('district'),
          address: fd.get('address')
        });
        if (!res.ok) {
          showAuthError(res.error);
          return;
        }
        FarmConnect.CustomerDashboard.resetTab();
        FarmConnect.UI.toast('Customer account created! Redirecting to Customer Marketplace.', 'success');
        FarmConnect.App.navigate('customer-dashboard');
      });
    }
  }

  FarmConnect.App = {
    /**
     * Enforces strict Role-Based Route Protection:
     * - Unauthenticated users cannot open dashboards.
     * - Farmers cannot access Customer dashboard or Customer auth portals while logged in.
     * - Customers cannot access Farmer dashboard or Farmer auth portals while logged in.
     */
    guardView: function (requestedView) {
      const sess = FarmConnect.AuthService.getSession();
      const view = requestedView || 'landing';

      if (sess) {
        if (sess.role === 'farmer') {
          if (view.indexOf('customer') === 0) {
            FarmConnect.UI.toast('Access restricted: Farmers cannot open Customer pages. Logout first to switch roles.', 'warning');
            return 'farmer-dashboard';
          }
          if (view === 'landing' || view === 'farmer-login' || view === 'farmer-register') {
            return 'farmer-dashboard';
          }
          return 'farmer-dashboard';
        }
        if (sess.role === 'customer') {
          if (view.indexOf('farmer') === 0) {
            FarmConnect.UI.toast('Access restricted: Customers cannot open Farmer pages. Logout first to switch roles.', 'warning');
            return 'customer-dashboard';
          }
          if (view === 'landing' || view === 'customer-login' || view === 'customer-register') {
            return 'customer-dashboard';
          }
          return 'customer-dashboard';
        }
      } else {
        if (view === 'farmer-dashboard') {
          FarmConnect.UI.toast('Please log in as a Farmer to access the Farmer Dashboard.', 'warning');
          return 'farmer-login';
        }
        if (view === 'customer-dashboard') {
          FarmConnect.UI.toast('Please log in as a Customer to access the Customer Dashboard.', 'warning');
          return 'customer-login';
        }
      }
      return view;
    },

    navigate: function (viewName) {
      const safeView = this.guardView(viewName);
      if (global.location.hash !== '#' + safeView) {
        global.location.hash = '#' + safeView;
      }
      this.render(safeView);
    },

    render: function (requestedView) {
      const safeView = this.guardView(requestedView);
      const sess = FarmConnect.AuthService.getSession();
      const root = document.getElementById('fc-app-root');

      if (safeView === 'farmer-dashboard' && sess && sess.role === 'farmer') {
        FarmConnect.FarmerDashboard.render(sess.user);
        return;
      }
      if (safeView === 'customer-dashboard' && sess && sess.role === 'customer') {
        FarmConnect.CustomerDashboard.render(sess.user);
        return;
      }

      if (safeView === 'farmer-login') root.innerHTML = renderFarmerLogin();
      else if (safeView === 'farmer-register') root.innerHTML = renderFarmerRegister();
      else if (safeView === 'customer-login') root.innerHTML = renderCustomerLogin();
      else if (safeView === 'customer-register') root.innerHTML = renderCustomerRegister();
      else root.innerHTML = renderLandingPage();

      bindGlobalViewEvents(safeView);
    },

    init: function () {
      FarmConnect.StorageService.initSeed();
      FarmConnect.I18n.applyLowBandwidthClass();

      const modalClose = document.getElementById('fc-modal-close');
      const modalBackdrop = document.getElementById('fc-modal-backdrop');
      if (modalClose) modalClose.addEventListener('click', FarmConnect.UI.closeModal);
      if (modalBackdrop) {
        modalBackdrop.addEventListener('click', function (e) {
          if (e.target === modalBackdrop) FarmConnect.UI.closeModal();
        });
      }

      function handleHash() {
        const raw = (global.location.hash || '#landing').replace('#', '');
        const validViews = [
          'landing',
          'farmer-login',
          'farmer-register',
          'customer-login',
          'customer-register',
          'farmer-dashboard',
          'customer-dashboard'
        ];
        const target = validViews.indexOf(raw) !== -1 ? raw : 'landing';
        FarmConnect.App.render(target);
      }

      global.addEventListener('hashchange', handleHash);
      handleHash();
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    FarmConnect.App.init();
  });
})(window);
