// Theme switcher: change CSS variables for color and font, persist to localStorage
(function () {
  const fontSelect = () => document.getElementById('fontSelect');
  const colorSelect = () => document.getElementById('colorSelect');

  const fontMap = {
    Inter: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    Poppins: "Poppins, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    Merriweather: "Merriweather, Georgia, 'Times New Roman', Times, serif"
  };

  function applyFont(name) {
    const val = fontMap[name] || fontMap.Inter;
    document.documentElement.style.setProperty('--font-sans', val);
    document.body.style.fontFamily = `var(--font-sans)`;
    try { localStorage.setItem('so_font', name); } catch (e) {}
  }

  function applyColor(hex) {
    document.documentElement.style.setProperty('--color-brand', hex);
    try { localStorage.setItem('so_color', hex); } catch (e) {}
  }

  function init() {
    const f = (localStorage.getItem('so_font') || 'Inter');
    const c = (localStorage.getItem('so_color') || '#C54F2D');

    // set selects when available
    const fs = fontSelect();
    const cs = colorSelect();
    if (fs) {
      fs.value = f;
      fs.addEventListener('change', (e) => applyFont(e.target.value));
    }
    if (cs) {
      cs.value = c;
      cs.addEventListener('change', (e) => applyColor(e.target.value));
    }

    // apply initial
    applyFont(f);
    applyColor(c);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else init();

})();
