(function () {
  var HUBSPOT_SRC = '//js-eu1.hs-scripts.com/148043334.js';
  var TAWK_SRC = 'https://embed.tawk.to/6995e7286040871c3853a0ee/1jhootu01';
  var loaded = { hubspot: false, tawk: false };

  function injectOnce(url, id) {
    if (!url) return;
    if (id && document.getElementById(id)) return;
    if (document.querySelector('script[src="' + url + '"]')) return;
    var s = document.createElement('script');
    if (id) s.id = id;
    s.type = 'text/javascript';
    s.async = true;
    s.defer = true;
    s.src = url;
    if (url.indexOf('tawk.to') !== -1) {
      s.charset = 'UTF-8';
      s.setAttribute('crossorigin', '*');
    }
    (document.head || document.body || document.documentElement).appendChild(s);
  }

  function loadHubSpot() {
    if (loaded.hubspot) return;
    loaded.hubspot = true;
    injectOnce(HUBSPOT_SRC, 'hs-script-loader');
  }

  function loadTawk() {
    if (loaded.tawk) return;
    loaded.tawk = true;
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    injectOnce(TAWK_SRC, 'tawk-script');
    if (window.Tawk_API) {
      window.Tawk_API.onChatEnded = function () {
        window.open('https://wa.me/393333330834?text=' + encodeURIComponent("Ciao, vorrei info su un'auto dal sito DP Cars."), '_blank');
      };
    }
  }

  function hasConsent(id) {
    try {
      return localStorage.getItem('silktideCookieChoice_' + id) === 'true';
    } catch (e) {
      return false;
    }
  }

  function loadConsentedServices() {
    // Google Maps / eventuali statistiche lato client: delega alla logica esistente della pagina
    if (hasConsent('statistics') && typeof window.checkAndLoadMaps === 'function') {
      try { window.checkAndLoadMaps(); } catch (e) {}
    }
    if (hasConsent('marketing')) {
      loadHubSpot();
      loadTawk();
    }
  }

  window.dpCarsConsent = {
    loadHubSpot: loadHubSpot,
    loadTawk: loadTawk,
    hasConsent: hasConsent,
    requestChat: function () {
      if (hasConsent('marketing')) {
        loadTawk();
        if (window.Tawk_API && typeof window.Tawk_API.maximize === 'function') {
          try { window.Tawk_API.maximize(); } catch (e) {}
        }
        return true;
      }
      if (window.silktideCookieBannerManager && window.silktideCookieBannerManager.updateCookieBannerConfig) {
        // banner/preferences disponibili: apri preferenze se esiste il metodo toggle via icon click
        var icon = document.getElementById('silktide-cookie-icon');
        if (icon) icon.click();
      }
      alert('Per utilizzare la chat è necessario acconsentire ai cookie Marketing nelle preferenze cookie.');
      return false;
    }
  };

  var config = {
    background: { showBackground: false },
    cookieIcon: { position: 'bottomLeft' },
    cookieTypes: [
      {
        id: 'necessary',
        name: 'Necessari',
        description: '<p>Cookie tecnici indispensabili per il funzionamento del sito (navigazione, sicurezza, preferenze essenziali). Non possono essere disattivati.</p>',
        required: true,
        onAccept: function () {}
      },
      {
        id: 'statistics',
        name: 'Statistiche e mappe',
        description: '<p>Servizi per contenuti incorporati e misurazione statistica/esperienza (es. Google Maps). Attivati solo con il tuo consenso.</p>',
        defaultValue: false,
        onAccept: function () {
          if (typeof window.checkAndLoadMaps === 'function') {
            try { window.checkAndLoadMaps(); } catch (e) {}
          }
        },
        onReject: function () {}
      },
      {
        id: 'marketing',
        name: 'Marketing e chat',
        description: '<p>Strumenti di marketing, CRM e chat di supporto di terze parti (HubSpot, Tawk.to). Possono impostare cookie e trattare dati di navigazione/contatto solo con il tuo consenso.</p>',
        defaultValue: false,
        onAccept: function () {
          loadHubSpot();
          loadTawk();
        },
        onReject: function () {}
      }
    ],
    text: {
      banner: {
        description: '<p>Usiamo cookie tecnici e, previo consenso, cookie/tecnologie per mappe, statistiche, marketing e chat. Puoi accettare, rifiutare o personalizzare le scelte. <a href="/cookie-policy.html" target="_blank" rel="noopener noreferrer">Cookie Policy</a> · <a href="/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a></p>',
        acceptAllButtonText: 'Accetta tutti',
        acceptAllButtonAccessibleLabel: 'Accetta tutti i cookie',
        rejectNonEssentialButtonText: 'Rifiuta non necessari',
        rejectNonEssentialButtonAccessibleLabel: 'Rifiuta i cookie non necessari',
        preferencesButtonText: 'Preferenze',
        preferencesButtonAccessibleLabel: 'Apri preferenze cookie'
      },
      preferences: {
        title: 'Personalizza le preferenze cookie',
        description: '<p>Scegli quali categorie abilitare. I cookie necessari sono sempre attivi. Puoi modificare la tua scelta in qualsiasi momento dall\'icona cookie.</p>',
        creditLinkText: 'Informazioni sul consenso',
        creditLinkAccessibleLabel: 'Informazioni sul consenso'
      }
    }
  };

  function init() {
    if (window.silktideCookieBannerManager && typeof window.silktideCookieBannerManager.updateCookieBannerConfig === 'function') {
      window.silktideCookieBannerManager.updateCookieBannerConfig(config);
      // ricarica servizi già consentiti (utile se banner già configurato in precedenza)
      setTimeout(loadConsentedServices, 0);
      setTimeout(loadConsentedServices, 500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', function () { init(); loadConsentedServices(); });
})();
