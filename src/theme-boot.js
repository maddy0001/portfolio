// Runs before the page is drawn, so a visitor's chosen theme never flashes the default first.
(function () {
  try {
    var d = document.documentElement, t = localStorage.getItem('theme');
    if (location.search !== '?preview' && t && (d.dataset.themes || '').split(' ').indexOf(t) > -1) d.dataset.theme = t;
  } catch (e) {}
})();
