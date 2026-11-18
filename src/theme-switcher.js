// Color theme switcher. Each page's <head> applies the saved theme before first paint;
// this script builds the picker menu once the navbar has loaded.
(function () {
  var STORAGE_KEY = 'immald-theme';
  var DEFAULT_THEME = 'blue';
  var THEMES = [
    { id: 'blue', label: 'Steel Blue (AlcHepNet)', colors: ['#80abc1', '#3f677b'] },
    { id: 'navy', label: 'Navy & Orange', colors: ['#2d5497', '#e8792b'] },
    { id: 'nci', label: 'NCI Blue & Teal', colors: ['#007bbd', '#298085'] },
    { id: 'ocean', label: 'Deep Ocean', colors: ['#0460b4', '#1282a2'] },
    { id: 'slate', label: 'Slate Teal & Peach', colors: ['#39697d', '#e29578'] },
    { id: 'lavender', label: 'Lab Lavender', colors: ['#7c6fc6', '#b8a7ff'] },
    { id: 'dusk', label: 'Dusk Slate & Rose', colors: ['#63698d', '#c9ada7'] },
    { id: 'coral', label: 'Deep Sea & Coral', colors: ['#005896', '#d93d42'] }
  ];

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
  }

  // Custom colors (for review): two hue sliders. "Major" drives the navbar, titles, buttons, and
  // links; "Minor" drives the accent. Saturation/lightness are fixed so no choice comes out too dark.
  var MAJOR_KEY = 'immald-theme-major';
  var MINOR_KEY = 'immald-theme-minor';
  var MAJOR_VARS = {
    '--navbar-bg-color': [34, 63],
    '--dropdown-bg-color': [39, 29],
    '--title-color': [32, 36],
    '--link-color': [50, 36],
    '--footer-bg-color': [35, 90]
  };
  var MINOR_VARS = {
    '--accent-color': [45, 55],
    '--accent-soft': [36, 95],
    '--btn-primary-bg': [45, 45],
    '--btn-primary-hover': [45, 36]
  };
  var ALL_CUSTOM_VARS = Object.keys(MAJOR_VARS).concat(Object.keys(MINOR_VARS));

  function savedHue(key) {
    try {
      var v = localStorage.getItem(key);
      return v === null || v === '' ? null : parseInt(v, 10);
    } catch (e) { return null; }
  }

  function hsl(h, sl) {
    return 'hsl(' + h + ', ' + sl[0] + '%, ' + sl[1] + '%)';
  }

  function hueOf(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, h = 0;
    if (d) {
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
    }
    return Math.round(h * 60);
  }

  // Hue of the active preset's swatch (0 = major, 1 = minor), so the sliders start where the preset sits.
  function presetHue(index) {
    var id = currentTheme();
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return hueOf(THEMES[i].colors[index]);
    }
    return 200;
  }

  function presetSwatch(index) {
    var id = currentTheme();
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i].colors[index];
    }
    return '';
  }

  function applyCustom() {
    var root = document.documentElement;
    ALL_CUSTOM_VARS.forEach(function (name) { root.style.removeProperty(name); });
    var major = savedHue(MAJOR_KEY), minor = savedHue(MINOR_KEY);
    var majorBase = presetHue(0), minorBase = presetHue(1);
    if (major !== null) {
      Object.keys(MAJOR_VARS).forEach(function (name) { root.style.setProperty(name, hsl(major, MAJOR_VARS[name])); });
    }
    if (minor !== null) {
      Object.keys(MINOR_VARS).forEach(function (name) { root.style.setProperty(name, hsl(minor, MINOR_VARS[name])); });
    }
    var majorShown = major === null ? majorBase : major, minorShown = minor === null ? minorBase : minor;
    $('#themeMajor').val(majorShown);
    $('#themeMinor').val(minorShown);
    $('#themeMajorSwatch').css('background', major === null ? presetSwatch(0) : hsl(major, [34, 50]));
    $('#themeMinorSwatch').css('background', minor === null ? presetSwatch(1) : hsl(minor, [45, 50]));
    $('#themeMajorValue').text(majorShown + '\u00b0' + (major === null ? ' (preset)' : ''));
    $('#themeMinorValue').text(minorShown + '\u00b0' + (minor === null ? ' (preset)' : ''));
    $('#themeCustomReset').toggle(major !== null || minor !== null);
  }

  function sliderRow(id, label, key) {
    var hue = savedHue(key);
    if (hue === null) hue = presetHue(key === MAJOR_KEY ? 0 : 1);
    return '<div class="theme-slider-row">' +
      '<label for="' + id + '"><span><span class="theme-swatch" id="' + id + 'Swatch"></span> ' + label + '</span>' +
      '<span id="' + id + 'Value"></span></label>' +
      '<input type="range" class="theme-hue" id="' + id + '" data-key="' + key + '" min="0" max="360" step="2" value="' + hue + '">' +
      '</div>';
  }

  function customSection() {
    return '<li class="theme-custom">' +
      '<div class="theme-custom-title">Custom colors (test)' +
      '<button type="button" class="theme-reset" id="themeCustomReset">Reset</button></div>' +
      sliderRow('themeMajor', 'Major color', MAJOR_KEY) +
      sliderRow('themeMinor', 'Minor color', MINOR_KEY) +
      '</li>';
  }

  function applyTheme(themeId) {
    document.documentElement.setAttribute('data-theme', themeId);
    try {
      localStorage.setItem(STORAGE_KEY, themeId);
    } catch (e) {
      // Storage can be unavailable (private mode); the theme still applies for this page view.
    }
    $('#themeMenu .theme-option').each(function () {
      var selected = $(this).data('theme') === themeId;
      $(this).toggleClass('selected', selected).attr('aria-checked', selected);
    });
    applyCustom();
  }

  function closeMenu() {
    $('#themeMenu').removeClass('open');
    $('#themeToggle').attr('aria-expanded', 'false');
  }

  function buildMenu() {
    var $menu = $('#themeMenu').empty();
    THEMES.forEach(function (theme) {
      var swatches = theme.colors.map(function (color) {
        return '<span class="theme-swatch" style="background:' + color + '"></span>';
      }).join('');
      $menu.append(
        '<li><button type="button" role="menuitemradio" class="theme-option" data-theme="' + theme.id + '">' +
        '<span class="theme-swatches">' + swatches + '</span>' + theme.label +
        '<i class="fas fa-check theme-check"></i></button></li>'
      );
    });
    $menu.append(customSection());
    applyTheme(currentTheme());
  }

  $(document).on('navbar:loaded', buildMenu);

  $(document).on('click', '.theme-custom', function (e) {
    e.stopPropagation();
  });

  $(document).on('input change', '.theme-hue', function () {
    try { localStorage.setItem($(this).data('key'), String(this.value)); } catch (e) {}
    applyCustom();
  });

  $(document).on('click', '#themeCustomReset', function (e) {
    e.stopPropagation();
    try { localStorage.removeItem(MAJOR_KEY); localStorage.removeItem(MINOR_KEY); } catch (e2) {}
    applyCustom();
  });

  $(document).on('click', '#themeToggle', function (e) {
    e.stopPropagation();
    var opening = !$('#themeMenu').hasClass('open');
    $('#themeMenu').toggleClass('open', opening);
    $(this).attr('aria-expanded', String(opening));
  });

  $(document).on('click', '#themeMenu .theme-option', function (e) {
    e.stopPropagation();
    try { localStorage.removeItem(MAJOR_KEY); localStorage.removeItem(MINOR_KEY); } catch (e2) {}
    applyTheme($(this).data('theme'));
    closeMenu();
  });

  $(document).on('click', closeMenu);
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();
