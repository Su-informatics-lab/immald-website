// Loads the shared navbar, search modal, and footer into each page.
// Pages in a subfolder set <body data-root="../"> so shared relative links resolve.
$(function () {
  var root = document.body.getAttribute('data-root') || '';

  function prefixRelativeUrls($container) {
    if (!root) return;
    $container.find('a[href]').each(function () {
      var href = $(this).attr('href');
      if (!/^(https?:|#|mailto:|\/)/.test(href)) {
        $(this).attr('href', root + href);
      }
    });
  }

  function markActiveSection() {
    var section = document.body.getAttribute('data-section');
    if (section) {
      $('#nav-' + section).addClass('active');
    }
  }

  $('#navbar-include').load(root + 'navbar.html', function () {
    prefixRelativeUrls($('#navbar-include'));
    markActiveSection();
    $(document).trigger('navbar:loaded');
  });
  $('#search-modal-include').load(root + 'search-modal.html');
  $('#footer-include').load(root + 'footer.html', function () {
    prefixRelativeUrls($('#footer-include'));
  });
});
