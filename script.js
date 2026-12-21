{
  const root = document.documentElement;
  const burger = document.getElementById('burger');
  const views = [...document.querySelectorAll('.view')];
  const main = document.querySelector('main'), footer = document.querySelector('footer');
  let view = views[0];

  // Texts written as "English|Deutsch" in data-label, data-alt and data-title.
  const pick = s => s.split('|')[root.lang === 'de' ? 1 : 0];

  function setLanguage(lang) {
    root.lang = lang;
    try { localStorage.setItem('lang', lang) } catch {}
    label();
  }
  function label() {
    document.querySelectorAll('[data-label]').forEach(e => e.setAttribute('aria-label', pick(e.dataset.label)));
    document.querySelectorAll('[data-alt]').forEach(i => i.alt = pick(i.dataset.alt));
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === root.lang));
    document.title = pick(view.dataset.title);
  }

  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    main.inert = footer.inert = open;
  }

  // The address decides the page: #home, #about, #cv or #contact.
  function show(focus) {
    view = views.find(v => '#' + v.id === location.hash) || views[0];
    views.forEach(v => v.classList.toggle('on', v === view));
    document.querySelectorAll('nav a').forEach(a => {
      if (a.hash === '#' + view.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    setMenu(false);
    label();
    scrollTo(0, 0);
    if (focus) view.querySelector('h1').focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  // A link to the page already showing changes no address, so close the menu here too.
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    if (a.hash === '#' + view.id) { setMenu(false); scrollTo(0, 0) }
  }));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus() }
  });
  matchMedia('(min-width:720px)').addEventListener('change', () => setMenu(false));
  addEventListener('hashchange', () => show(true));
  show(false);
}
