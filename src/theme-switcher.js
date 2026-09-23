// Color theme switcher. Each page's <head> applies the saved theme before first paint;
// this script builds the picker menu once the navbar has loaded.
(function () {
  var STORAGE_KEY = 'immald-theme';
  var DEFAULT_THEME = 'blue';
  var THEMES = [
    { id: 'blue', label: 'Steel Blue (AlcHepNet)', colors: ['#80abc1', '#3f677b'] },
    { id: 'crimson', label: 'IU Crimson', colors: ['#990000', '#c9a26b'] },
    { id: 'teal', label: 'Clinical Teal', colors: ['#127a7a', '#5fb3ad'] },
    { id: 'navy', label: 'Navy & Orange', colors: ['#1f3a68', '#e8792b'] },
    { id: 'forest', label: 'Forest Green', colors: ['#3d7a3a', '#8dbf6a'] }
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
