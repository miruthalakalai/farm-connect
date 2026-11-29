/**
 * Multi-Language Internationalization & Preferences Service
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  FarmConnect.I18n = {
    getLang: function () {
      const prefs = FarmConnect.StorageService.getPrefs();
      return prefs.language || 'en';
    },

    setLang: function (code) {
      const valid = FarmConnect.LANGUAGES.some(function (l) {
        return l.code === code;
      });
      const chosen = valid ? code : 'en';
      FarmConnect.StorageService.savePrefs({ language: chosen });
      return chosen;
    },

    t: function (key, fallback) {
      const lang = this.getLang();
      const dict = FarmConnect.TRANSLATIONS[lang] || FarmConnect.TRANSLATIONS.en;
      if (dict[key]) return dict[key];
      if (FarmConnect.TRANSLATIONS.en[key]) return FarmConnect.TRANSLATIONS.en[key];
      return fallback || key;
    },

    isLowBandwidth: function () {
      return !!FarmConnect.StorageService.getPrefs().lowBandwidth;
    },

    setLowBandwidth: function (enabled) {
      FarmConnect.StorageService.savePrefs({ lowBandwidth: !!enabled });
      this.applyLowBandwidthClass();
    },

    applyLowBandwidthClass: function () {
      if (this.isLowBandwidth()) {
        document.body.classList.add('low-bandwidth');
      } else {
        document.body.classList.remove('low-bandwidth');
      }
    },

    renderLanguageSelect: function (id, extraClass) {
      const current = this.getLang();
      const opts = FarmConnect.LANGUAGES.map(function (lang) {
        const sel = lang.code === current ? ' selected' : '';
        return '<option value="' + lang.code + '"' + sel + '>' + lang.native + ' (' + lang.label + ')</option>';
      }).join('');
      return (
        '<select id="' +
        id +
        '" class="fc-lang-select ' +
        (extraClass || '') +
        '" aria-label="Select Language">' +
        opts +
        '</select>'
      );
    }
  };
})(window);
