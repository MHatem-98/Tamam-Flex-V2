(function () {
  var primary = localStorage.getItem('primary') || '#0b2d50';
  var secondary = localStorage.getItem('secondary') || '#00a651';

  window.RihoAdminConfig = {
    // Theme Primary Color
    primary: primary,
    // theme secondary color
    secondary: secondary
  };
})();

