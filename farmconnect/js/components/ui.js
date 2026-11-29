/**
 * Reusable UI Helpers & Components
 * --------------------------------
 * Toast alerts, Modal dialog, Cascading Location Selector (Country -> State -> District),
 * Image File Reader with client-side canvas optimization, and HTML escaping.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  FarmConnect.UI = {
    escapeHtml: escapeHtml,

    formatCurrency: function (amount) {
      const n = Number(amount) || 0;
      return '₹' + n.toLocaleString('en-IN');
    },

    toast: function (message, type) {
      const container = document.getElementById('fc-toast-container');
      if (!container) return;
      const el = document.createElement('div');
      el.className = 'fc-toast fc-toast-' + (type || 'info');
      el.innerHTML =
        '<span class="fc-toast-dot"></span>' +
        '<span class="fc-toast-msg">' +
        escapeHtml(message) +
        '</span>';
      container.appendChild(el);
      setTimeout(function () {
        el.classList.add('fc-toast-hide');
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 280);
      }, 3600);
    },

    openModal: function (title, bodyHtml, options) {
      const backdrop = document.getElementById('fc-modal-backdrop');
      const titleEl = document.getElementById('fc-modal-title');
      const bodyEl = document.getElementById('fc-modal-body');
      const dialog = document.getElementById('fc-modal-dialog');
      if (!backdrop || !titleEl || !bodyEl || !dialog) return;

      titleEl.textContent = title;
      bodyEl.innerHTML = bodyHtml;
      dialog.className = 'fc-modal-dialog ' + (options && options.wide ? 'fc-modal-wide' : '');
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
    },

    closeModal: function () {
      const backdrop = document.getElementById('fc-modal-backdrop');
      if (!backdrop) return;
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    },

    /**
     * Renders a synchronized 3-level cascading Location selector:
     * Country -> State/Province -> District/Area
     * Changing Country resets State & District. Changing State resets District.
     */
    renderLocationFields: function (prefix, values, includeAllOption) {
      const countries = FarmConnect.LocationData.getCountries();
      const selCountry = (values && values.country) || '';
      const selState = (values && values.state) || '';
      const selDistrict = (values && values.district) || '';

      const states = selCountry ? FarmConnect.LocationData.getStates(selCountry) : [];
      const districts = selCountry && selState ? FarmConnect.LocationData.getDistricts(selCountry, selState) : [];

      const emptyLabelCountry = includeAllOption ? 'All Countries' : 'Select Country';
      const emptyLabelState = includeAllOption ? 'All States / Provinces' : 'Select State / Province';
      const emptyLabelDistrict = includeAllOption ? 'All Districts / Areas' : 'Select District / Area';

      return (
        '<div class="fc-location-grid">' +
        '  <div class="fc-field">' +
        '    <label for="' + prefix + '-country">Country</label>' +
        '    <select id="' + prefix + '-country" name="country" class="fc-input">' +
        '      <option value="">' + emptyLabelCountry + '</option>' +
        countries
          .map(function (c) {
            return '<option value="' + escapeHtml(c) + '"' + (c === selCountry ? ' selected' : '') + '>' + escapeHtml(c) + '</option>';
          })
          .join('') +
        '    </select>' +
        '  </div>' +
        '  <div class="fc-field">' +
        '    <label for="' + prefix + '-state">State / Province</label>' +
        '    <select id="' + prefix + '-state" name="state" class="fc-input"' + (!selCountry ? ' disabled' : '') + '>' +
        '      <option value="">' + emptyLabelState + '</option>' +
        states
          .map(function (s) {
            return '<option value="' + escapeHtml(s) + '"' + (s === selState ? ' selected' : '') + '>' + escapeHtml(s) + '</option>';
          })
          .join('') +
        '    </select>' +
        '  </div>' +
        '  <div class="fc-field">' +
        '    <label for="' + prefix + '-district">District / Area</label>' +
        '    <select id="' + prefix + '-district" name="district" class="fc-input"' + (!selState ? ' disabled' : '') + '>' +
        '      <option value="">' + emptyLabelDistrict + '</option>' +
        districts
          .map(function (d) {
            return '<option value="' + escapeHtml(d) + '"' + (d === selDistrict ? ' selected' : '') + '>' + escapeHtml(d) + '</option>';
          })
          .join('') +
        '    </select>' +
        '  </div>' +
        '</div>'
      );
    },

    bindLocationCascade: function (prefix, includeAllOption, onChangeCallback) {
      const cEl = document.getElementById(prefix + '-country');
      const sEl = document.getElementById(prefix + '-state');
      const dEl = document.getElementById(prefix + '-district');
      if (!cEl || !sEl || !dEl) return;

      const emptyLabelState = includeAllOption ? 'All States / Provinces' : 'Select State / Province';
      const emptyLabelDistrict = includeAllOption ? 'All Districts / Areas' : 'Select District / Area';

      cEl.addEventListener('change', function () {
        const country = cEl.value;
        const states = country ? FarmConnect.LocationData.getStates(country) : [];
        sEl.innerHTML =
          '<option value="">' +
          emptyLabelState +
          '</option>' +
          states
            .map(function (s) {
              return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
            })
            .join('');
        sEl.value = '';
        sEl.disabled = !country;

        dEl.innerHTML = '<option value="">' + emptyLabelDistrict + '</option>';
        dEl.value = '';
        dEl.disabled = true;

        if (typeof onChangeCallback === 'function') onChangeCallback({ country: country, state: '', district: '' });
      });

      sEl.addEventListener('change', function () {
        const country = cEl.value;
        const state = sEl.value;
        const districts = country && state ? FarmConnect.LocationData.getDistricts(country, state) : [];
        dEl.innerHTML =
          '<option value="">' +
          emptyLabelDistrict +
          '</option>' +
          districts
            .map(function (d) {
              return '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
            })
            .join('');
        dEl.value = '';
        dEl.disabled = !state;

        if (typeof onChangeCallback === 'function') onChangeCallback({ country: country, state: state, district: '' });
      });

      dEl.addEventListener('change', function () {
        if (typeof onChangeCallback === 'function') {
          onChangeCallback({ country: cEl.value, state: sEl.value, district: dEl.value });
        }
      });
    },

    /**
     * Compresses an uploaded image file to a lightweight Data URL (max 640px)
     * so LocalStorage stays fast and images never distort.
     */
    readAndOptimizeImage: function (file, callback) {
      if (!file || !file.type.startsWith('image/')) {
        callback(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const maxW = 640;
          const scale = Math.min(1, maxW / img.width);
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          callback(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = function () {
          callback(ev.target.result);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    },

    renderSmartImg: function (src, alt, aspectClass, extraClass) {
      const safeSrc = escapeHtml(src || 'assets/images/prod-tomatoes.jpg');
      const safeAlt = escapeHtml(alt || 'Agricultural produce');
      return (
        '<div class="fc-img-box ' +
        (aspectClass || 'fc-aspect-4-3') +
        ' ' +
        (extraClass || '') +
        '">' +
        '  <img src="' +
        safeSrc +
        '" alt="' +
        safeAlt +
        '" loading="lazy" />' +
        '  <div class="fc-low-bw-placeholder">' +
        '    <span>[Image Hidden — Low-Bandwidth Mode]</span>' +
        '    <small>' +
        safeAlt +
        '</small>' +
        '  </div>' +
        '</div>'
      );
    }
  };
})(window);
