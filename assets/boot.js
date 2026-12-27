(() => {
  // GitHub Pages cannot send anti-framing headers: refuse to show the live site inside another page
  if (self !== top && /\.github\.io$/.test(location.hostname)) {
    document.documentElement.hidden = true;
    return;
  }
  const c = document.documentElement.classList;
  c.add('js');
  try { if (!sessionStorage.pv) c.add('boot'); sessionStorage.pv = 1; } catch (x) {}
})();
