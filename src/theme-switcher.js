// Color theme switcher. Each page's <head> applies the saved theme before first paint;
// this script builds the picker menu once the navbar has loaded.
(function () {
  var STORAGE_KEY = 'immald-theme';
  var DEFAULT_THEME = 'blue';
  var THEMES = [
    { id: 'blue', label: 'Steel Blue (AlcHepNet)', colors: ['#80abc1', '#3f677b'] },
    { id: 'navy', label: 'Navy & Orange', colors: ['#1f3a68', '#e8792b'] },
    { id: 'nci', label: 'NCI Blue & Teal', colors: ['#007bbd', '#298085'] },
    { id: 'ocean', label: 'Deep Ocean', colors: ['#034078', '#1282a2'] },
    { id: 'slate', label: 'Slate Teal & Peach', colors: ['#264653', '#e29578'] },
    { id: 'lavender', label: 'Lab Lavender', colors: ['#5b4bb7', '#b8a7ff'] },
    { id: 'dusk', label: 'Dusk Slate & Rose', colors: ['#4a4e69', '#c9ada7'] },
    { id: 'coral', label: 'Deep Sea & Coral', colors: ['#003459', '#d93d42'] }
  ];

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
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
    applyTheme(currentTheme());
  }

  $(document).on('navbar:loaded', buildMenu);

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
