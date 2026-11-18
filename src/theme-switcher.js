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

  // Lightness slider (for review only): shifts the theme's dark colors by -30..+30 points.
  var LIGHTNESS_KEY = 'immald-theme-lightness';
  var SHIFTED_VARS = ['--navbar-bg-color', '--dropdown-bg-color', '--title-color',
    '--btn-primary-bg', '--btn-primary-hover', '--link-color'];

  function hexToHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function savedLightness() {
    try { return parseInt(localStorage.getItem(LIGHTNESS_KEY), 10) || 0; } catch (e) { return 0; }
  }

  function applyLightness(shift) {
    var root = document.documentElement;
    SHIFTED_VARS.forEach(function (name) { root.style.removeProperty(name); });
    if (shift) {
      var base = getComputedStyle(root);
      SHIFTED_VARS.forEach(function (name) {
        var hex = base.getPropertyValue(name).trim();
        if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
        var hsl = hexToHsl(hex);
        var l = Math.max(0, Math.min(100, hsl[2] + shift));
        root.style.setProperty(name, 'hsl(' + hsl[0].toFixed(1) + ', ' + hsl[1].toFixed(1) + '%, ' + l.toFixed(1) + '%)');
      });
    }
    try { localStorage.setItem(LIGHTNESS_KEY, String(shift)); } catch (e) {}
    $('#themeLightnessValue').text((shift > 0 ? '+' : '') + shift);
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
    applyLightness(savedLightness());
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
    var shift = savedLightness();
    $menu.append(
      '<li class="theme-slider-row">' +
      '<label for="themeLightness">Lightness (test) <span id="themeLightnessValue">' + (shift > 0 ? '+' : '') + shift + '</span></label>' +
      '<input type="range" id="themeLightness" min="-30" max="30" step="2" value="' + shift + '">' +
      '</li>'
    );
    applyTheme(currentTheme());
  }

  $(document).on('navbar:loaded', buildMenu);

  $(document).on('click', '.theme-slider-row', function (e) {
    e.stopPropagation();
  });

  $(document).on('input change', '#themeLightness', function () {
    applyLightness(parseInt(this.value, 10) || 0);
  });

  $(document).on('click', '#themeToggle', function (e) {
    e.stopPropagation();
    var opening = !$('#themeMenu').hasClass('open');
    $('#themeMenu').toggleClass('open', opening);
    $(this).attr('aria-expanded', String(opening));
  });

  $(document).on('click', '#themeMenu .theme-option', function (e) {
    e.stopPropagation();
    applyTheme($(this).data('theme'));
    closeMenu();
  });

  $(document).on('click', closeMenu);
  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();
