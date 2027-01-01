// Designs the website knows how to draw, and the pictures each one uses.
// Keep the names and keys in step with:
//   RapidMoney_Frontend/components/themes/assets.js
//   RapidMoney_Admin/src/pages/themes/siteThemes.js
const SITE_THEMES = {
  default: [],
  newyear: [
    'hat',
    'cluster',
    'balloon',
    'orb-violet',
    'orb-star',
    'orb-mirror',
    'gifts',
    'gift',
    'skyline',
  ],
  'newyear-gold': [
    'numerals',
    'bauble-green',
    'bauble-gold',
    'star',
    'logo',
    'garland',
    'gifts',
    'clock',
    'gift',
    'skyline',
  ],
  sankranti: [
    'kite',
    'kite-green',
    'kite-saffron',
    'logo',
    'toran',
    'tilgul',
    'spool',
    'spool-roll',
    'skyline',
  ],
  republic: [
    'gate',
    'jets',
    'silk',
    'jet',
    'trail',
    'logo',
    'drape',
    'marigold',
    'drum',
    'bugle',
    'skyline',
  ],
};

const isSiteTheme = (name) => Object.hasOwn(SITE_THEMES, name);

const isPictureUrl = (url) =>
  typeof url === 'string' && /^(https?:\/\/|\/(?!\/))\S+$/i.test(url);

// Keeps only known pictures that have a usable address. A picture that is left
// out falls back to the original one bundled with the website.
const cleanAssets = (themeName, assets) => {
  const cleaned = {};
  for (const key of SITE_THEMES[themeName] || []) {
    const picture = assets?.[key];
    if (isPictureUrl(picture?.url)) {
      cleaned[key] = { url: picture.url, name: String(picture.name || key) };
    }
  }
  return cleaned;
};

module.exports = { isSiteTheme, cleanAssets };
