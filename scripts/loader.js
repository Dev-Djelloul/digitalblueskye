const CONSENT_KEY = 'dbs_consent_v1';
const CONSENT_VERSION = 1;
const CONSENT_ID_KEY = 'dbs_consent_id';
const CONSENT_SENT_KEY = 'dbs_consent_sent_v1';
const CONSENT_DELAY_MS = 0;

function resolveApiUrl(path) {
  const defaultBase = 'https://api.digitalblueskye.com';
  const explicitBase = String(window.DBS_API_BASE || '').trim();
  const inferredBase =
    window.location.hostname.startsWith('www.')
      ? `${window.location.protocol}//api.${window.location.hostname.slice(4)}`
      : '';
  const base = (explicitBase || inferredBase || defaultBase).replace(/\/+$/, '');
  return base ? `${base}${path}` : path;
}

function isCookiesPolicyPage() {
  const path = (window.location.pathname || '').toLowerCase();
  return (
    path.endsWith('/pages/cookies-policy.html') ||
    path.endsWith('/cookies-policy.html') ||
    path.endsWith('/pages/cookies-policy') ||
    path.endsWith('/cookies-policy') ||
    path.endsWith('/pages/cookies-policy/') ||
    path.endsWith('/cookies-policy/')
  );
}

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

function setDefaultConsent() {
  const defaults = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500
  };

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'default', defaults);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(['consent', 'default', defaults]);
  }
}

function applyConsent(consent) {
  if (typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('consent', 'update', {
    ad_storage: consent.marketing ? 'granted' : 'denied',
    ad_user_data: consent.marketing ? 'granted' : 'denied',
    ad_personalization: consent.marketing ? 'granted' : 'denied',
    analytics_storage: consent.analytics ? 'granted' : 'denied'
  });
}

function getSavedConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function saveConsent(consent) {
  try {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        version: CONSENT_VERSION,
        timestamp: new Date().toISOString(),
        ...consent
      })
    );
  } catch (error) {
    // Ignore storage errors
  }
}

function getConsentSentMarker() {
  try {
    return localStorage.getItem(CONSENT_SENT_KEY) || '';
  } catch (error) {
    return '';
  }
}

function markConsentSent(consent) {
  try {
    if (consent && consent.timestamp) {
      localStorage.setItem(CONSENT_SENT_KEY, consent.timestamp);
    }
  } catch (error) {
    // Ignore storage errors
  }
}

function shouldSendConsent(consent) {
  if (!consent || !consent.timestamp) {
    return false;
  }
  return getConsentSentMarker() !== consent.timestamp;
}

function getConsentId() {
  try {
    let consentId = localStorage.getItem(CONSENT_ID_KEY);
    if (!consentId) {
      consentId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CONSENT_ID_KEY, consentId);
    }
    return consentId;
  } catch (error) {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function sendConsentToServer(consent) {
  function detectInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /FBAN|FBAV|FB_IAB|Instagram|Line|Twitter|LinkedInApp|Snapchat|WhatsApp|TikTok|Pinterest|GSA|; wv|WebView|wv\)/i.test(ua);
  }

  function normalizeLanguage(value) {
    if (!value) return '';
    return value.toString().trim().toLowerCase().split(/[-_]/)[0] || '';
  }

  const language =
    normalizeLanguage(
      document.documentElement.lang ||
        localStorage.getItem('language') ||
        'fr'
    ) || 'fr';
  const theme =
    document.documentElement.getAttribute('data-theme') ||
    localStorage.getItem('theme') ||
    'dark';

  const viewportWidth = Number.isFinite(window.innerWidth) ? Math.round(window.innerWidth) : null;
  const viewportHeight = Number.isFinite(window.innerHeight) ? Math.round(window.innerHeight) : null;
  const devicePixelRatio =
    typeof window.devicePixelRatio === 'number' && Number.isFinite(window.devicePixelRatio)
      ? Math.round(window.devicePixelRatio * 100) / 100
      : null;
  const screenWidth =
    window.screen && Number.isFinite(window.screen.width) ? Math.round(window.screen.width) : null;
  const screenHeight =
    window.screen && Number.isFinite(window.screen.height) ? Math.round(window.screen.height) : null;
  const navigatorLanguage =
    typeof navigator.language === 'string' ? navigator.language.trim().slice(0, 16) : '';
  const uaData =
    navigator.userAgentData && typeof navigator.userAgentData === 'object'
      ? {
          brands: navigator.userAgentData.brands,
          mobile: navigator.userAgentData.mobile,
          platform: navigator.userAgentData.platform
        }
      : null;

  fetch(resolveApiUrl('/backend/consent.php'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consent_id: getConsentId(),
      analytics: !!consent.analytics,
      marketing: !!consent.marketing,
      language: language,
      theme: theme,
      viewport_width: viewportWidth,
      viewport_height: viewportHeight,
      device_pixel_ratio: devicePixelRatio,
      screen_width: screenWidth,
      screen_height: screenHeight,
      navigator_language: navigatorLanguage,
      ua_data: uaData,
      in_app_browser: detectInAppBrowser(),
      page_url: window.location.href
    })
  }).catch(() => {
    // Fail silently
  });
}

function getConsentCopy() {
  function getCookie(name) {
    const cookieString = `; ${document.cookie}`;
    const parts = cookieString.split(`; ${name}=`);
    if (parts.length === 2) {
      return decodeURIComponent(parts.pop().split(';').shift());
    }
    return '';
  }

  function normalizeLanguage(value) {
    if (!value) return '';
    return value.toString().trim().toLowerCase().split(/[-_]/)[0] || '';
  }

  const lang = normalizeLanguage(
    getCookie('language') ||
      localStorage.getItem('language') ||
      document.documentElement.lang ||
      'fr'
  ) || 'fr';
  const copy = {
    fr: {
      title: 'Vos cookies, votre choix',
      description:
        "Le strict nécessaire fait fonctionner le site. La mesure d'audience et la publicité ne s'activent qu'avec votre accord.",
      necessary: 'Strictement nécessaires',
      necessaryNote: 'Obligatoire',
      analytics: "Mesure d'audience",
      analyticsNote: 'GA4',
      marketing: 'Marketing et publicité',
      marketingNote: 'Ads',
      necessaryDesc: 'Langue, thème, connexion à votre compte et ce choix.',
      analyticsDesc: 'Pages consultées, avec Google Analytics, pour améliorer le site.',
      marketingDesc: 'Annonces KLIPY dans le sélecteur de GIF, qui peuvent financer le site.',
      acceptAll: 'Tout accepter',
      rejectAll: 'Tout refuser',
      customize: 'Personnaliser',
      close: 'Fermer',
      save: 'Enregistrer mes choix',
      info: 'Vous pouvez modifier vos choix à tout moment.',
      privacy: 'Politique de confidentialité',
      cookies: 'Gestion des cookies',
      terms: "Conditions d'utilisation",
      manage: 'Cookies'
    },
    en: {
      title: 'Your cookies, your choice',
      description:
        'What is strictly necessary runs the site. Audience measurement and advertising only start with your consent.',
      necessary: 'Strictly necessary',
      necessaryNote: 'Required',
      analytics: 'Analytics',
      analyticsNote: 'GA4',
      marketing: 'Marketing & advertising',
      marketingNote: 'Ads',
      necessaryDesc: 'Language, theme, your account sign-in and this choice.',
      analyticsDesc: 'Pages viewed, with Google Analytics, to improve the site.',
      marketingDesc: 'KLIPY ads in the GIF picker, which may help fund the site.',
      acceptAll: 'Accept all',
      rejectAll: 'Reject all',
      customize: 'Customize',
      close: 'Close',
      save: 'Save my choices',
      info: 'You can change your choices at any time.',
      privacy: 'Privacy policy',
      cookies: 'Cookie management',
      terms: 'Terms of use',
      manage: 'Cookies'
    }
  };

  return copy[lang] || copy.fr;
}

function updateConsentText(banner, floatingButton) {
  const copy = getConsentCopy();
  banner.querySelector('[data-consent="title"]').textContent = copy.title;
  banner.querySelector('[data-consent="description"]').textContent = copy.description;
  banner.querySelector('[data-consent="necessary"]').textContent = copy.necessary;
  banner.querySelector('[data-consent="necessary-note"]').textContent = copy.necessaryNote;
  ['necessary', 'analytics', 'marketing'].forEach((key) => {
    banner.querySelector(`[data-consent="${key}-desc"]`).textContent = copy[`${key}Desc`];
  });
  banner.querySelector('[data-consent="analytics"]').textContent = copy.analytics;
  banner.querySelector('[data-consent="analytics-note"]').textContent = copy.analyticsNote;
  banner.querySelector('[data-consent="marketing"]').textContent = copy.marketing;
  banner.querySelector('[data-consent="marketing-note"]').textContent = copy.marketingNote;
  banner.querySelector('[data-consent="accept"]').textContent = copy.acceptAll;
  banner.querySelector('[data-consent="reject"]').textContent = copy.rejectAll;
  banner.querySelector('[data-consent="customize"]').textContent = copy.customize;
  banner.querySelector('[data-consent="save"]').textContent = copy.save;
  banner.querySelector('[data-consent="info"]').textContent = copy.info;
  banner.querySelector('[data-consent="privacy"]').textContent = copy.privacy;
  banner.querySelector('[data-consent="cookies"]').textContent = copy.cookies;
  banner.querySelector('[data-consent="terms"]').textContent = copy.terms;
  if (floatingButton) {
    floatingButton.textContent = copy.manage;
  }
}

function createConsentUI() {
  const showFloatingButton = isCookiesPolicyPage();
  const banner = document.createElement('section');
  banner.className = 'consent-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-live', 'polite');
  banner.innerHTML = `
    <div class="consent-banner__content">
      <div class="consent-banner__header">
        <h3 class="consent-banner-title" data-consent="title"></h3>
        <p class="consent-banner-description" data-consent="description"></p>
      </div>
      <div class="consent-banner-details" hidden>
        <div class="consent-toggle">
          <img class="consent-toggle-icon" src="/assets/images/ui/icons8-security-configuration-94.png" alt="" width="28" height="28">
          <div class="consent-toggle-text">
            <span class="consent-toggle-badge" data-consent="necessary-note"></span>
            <span class="consent-toggle-label" data-consent="necessary"></span>
            <span class="consent-toggle-desc" data-consent="necessary-desc"></span>
          </div>
          <label class="consent-switch">
            <input type="checkbox" checked disabled />
            <span class="consent-slider"></span>
          </label>
        </div>
        <div class="consent-toggle">
          <img class="consent-toggle-icon" src="/assets/images/ui/icons8-search-64.png" alt="" width="28" height="28">
          <div class="consent-toggle-text">
            <span class="consent-toggle-badge" data-consent="analytics-note"></span>
            <span class="consent-toggle-label" data-consent="analytics"></span>
            <span class="consent-toggle-desc" data-consent="analytics-desc"></span>
          </div>
          <label class="consent-switch">
            <input type="checkbox" id="consent-analytics" />
            <span class="consent-slider"></span>
          </label>
        </div>
        <div class="consent-toggle">
          <img class="consent-toggle-icon" src="/assets/images/ui/icons8-comment-48.png" alt="" width="28" height="28">
          <div class="consent-toggle-text">
            <span class="consent-toggle-badge" data-consent="marketing-note"></span>
            <span class="consent-toggle-label" data-consent="marketing"></span>
            <span class="consent-toggle-desc" data-consent="marketing-desc"></span>
          </div>
          <label class="consent-switch">
            <input type="checkbox" id="consent-marketing" />
            <span class="consent-slider"></span>
          </label>
        </div>
        <p class="consent-banner-info" data-consent="info"></p>
        <div class="consent-banner-links">
          <a href="/pages/privacy.html" data-consent="privacy"></a>
          <a href="/pages/cookies-policy.html" data-consent="cookies"></a>
          <a href="/pages/terms.html" data-consent="terms"></a>
        </div>
      </div>
      <div class="consent-banner-actions">
        <button class="consent-btn consent-btn-ghost" data-action="reject" data-consent="reject"></button>
        <button class="consent-btn consent-btn-secondary" data-action="customize" data-consent="customize"></button>
        <button class="consent-btn consent-btn-primary" data-action="accept" data-consent="accept"></button>
      </div>
      <div class="consent-banner-actions consent-banner-actions-save" hidden>
        <button class="consent-btn consent-btn-secondary" data-action="save" data-consent="save"></button>
      </div>
    </div>
  `;

  document.body.appendChild(banner);

  let floatingButton = null;
  if (showFloatingButton) {
    floatingButton = document.createElement('button');
    floatingButton.className = 'consent-floating';
    floatingButton.setAttribute('type', 'button');
    floatingButton.setAttribute('aria-label', 'Gestion des cookies');
    document.body.appendChild(floatingButton);
  }

  updateConsentText(banner, floatingButton);

  const details = banner.querySelector('.consent-banner-details');
  const actions = banner.querySelector('.consent-banner-actions');
  const saveActions = banner.querySelector('.consent-banner-actions-save');
  const customizeButton = banner.querySelector('[data-action="customize"]');
  const analyticsInput = banner.querySelector('#consent-analytics');
  const marketingInput = banner.querySelector('#consent-marketing');

  if (customizeButton && !customizeButton.dataset.defaultLabel) {
    customizeButton.dataset.defaultLabel = customizeButton.textContent || '';
  }

  function setCustomizeLabel(isOpen) {
    if (!customizeButton) return;
    const copy = getConsentCopy();
    customizeButton.textContent = isOpen
      ? (copy.close || 'Fermer')
      : (customizeButton.dataset.defaultLabel || customizeButton.textContent);
  }

  function openPreferences() {
    details.hidden = false;
    saveActions.hidden = false;
    actions.hidden = true;
    banner.classList.add('consent-banner-expanded');
    setCustomizeLabel(true);
  }

  function closePreferences() {
    details.hidden = true;
    saveActions.hidden = true;
    actions.hidden = false;
    banner.classList.remove('consent-banner-expanded');
    setCustomizeLabel(false);
  }

  function setScrollLock(locked) {
    document.body.classList.toggle('consent-scroll-lock', locked);
    document.documentElement.classList.toggle('consent-scroll-lock', locked);
  }

  function hideBanner() {
    banner.classList.remove('consent-banner-visible');
    banner.classList.add('consent-banner-hidden');
    if (floatingButton) {
      floatingButton.classList.add('consent-floating-visible');
    }
    setScrollLock(false);
  }

  function showBanner() {
    banner.classList.remove('consent-banner-hidden');
    banner.classList.add('consent-banner-visible');
    if (floatingButton) {
      floatingButton.classList.remove('consent-floating-visible');
    }
    setScrollLock(true);
  }

  banner.addEventListener('click', (event) => {
    const action = event.target && event.target.dataset ? event.target.dataset.action : null;
    if (!action) return;

    if (action === 'customize') {
      if (banner.classList.contains('consent-banner-expanded')) {
        closePreferences();
      } else {
        openPreferences();
      }
      return;
    }

    if (action === 'accept') {
      const consent = { necessary: true, analytics: true, marketing: true };
      saveConsent(consent);
      sendConsentToServer(consent);
      applyConsent(consent);
      hideBanner();
      return;
    }

    if (action === 'reject') {
      const consent = { necessary: true, analytics: false, marketing: false };
      saveConsent(consent);
      sendConsentToServer(consent);
      applyConsent(consent);
      hideBanner();
      return;
    }

    if (action === 'save') {
      const consent = {
        necessary: true,
        analytics: analyticsInput.checked,
        marketing: marketingInput.checked
      };
      saveConsent(consent);
      sendConsentToServer(consent);
      applyConsent(consent);
      hideBanner();
      closePreferences();
      setCustomizeLabel(false);
    }
  });

  if (floatingButton) {
    floatingButton.addEventListener('click', () => {
      const saved = getSavedConsent();
      if (saved) {
        analyticsInput.checked = !!saved.analytics;
        marketingInput.checked = !!saved.marketing;
      }
      showBanner();
      openPreferences();
    });
  }

  const savedConsent = getSavedConsent();
  if (savedConsent) {
    analyticsInput.checked = !!savedConsent.analytics;
    marketingInput.checked = !!savedConsent.marketing;
    applyConsent(savedConsent);
    if (shouldSendConsent(savedConsent)) {
      sendConsentToServer(savedConsent);
      markConsentSent(savedConsent);
    }
    hideBanner();
  } else {
    showBanner();
  }

  document.addEventListener('translationCompleted', () => {
    updateConsentText(banner, floatingButton);
  });
}

setDefaultConsent();

document.addEventListener('DOMContentLoaded', () => {
  if (CONSENT_DELAY_MS > 0) {
    setTimeout(() => {
      createConsentUI();
    }, CONSENT_DELAY_MS);
    return;
  }

  createConsentUI();
});

window.addEventListener('load', () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const loaderWrapper = document.getElementById('loader-wrapper');
    if (loaderWrapper) {
      const isAboutPage = document.body.classList.contains('page-about');
      const isAdminPage = document.body.classList.contains('page-admin');
      const minimumLoadTime = isAdminPage ? 700 : isAboutPage ? 1500 : 4500;
      const loadEndTime = Date.now();
      const timeToWait = Math.max(0, minimumLoadTime - (loadEndTime - performance.timing.navigationStart)); 
  
      setTimeout(() => {
        loaderWrapper.classList.add('hidden');
  
        // >>> INITIALISER AOS ICI <<<
        AOS.init({
          duration: 1000, // Durée de l'animation
          once: true      // Animation une seule fois
          // offset: 200, // Optionnel: Déclencher l'animation un peu avant/après l'arrivée dans le viewport
          // delay: 100,  // Optionnel: Ajouter un délai avant le début de l'animation
        });
        // >>> FIN INITIALISATION AOS <<<
  
      }, timeToWait); 
    }

  });
  
