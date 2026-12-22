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
    queue();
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

  // The Projects drop-down opens on hover, on a tap or from the keyboard.
  const drop = document.getElementById('drop'), dropButton = drop.querySelector('button');
  let hovering = false;
  function setDrop(open) {
    drop.classList.toggle('open', open);
    dropButton.setAttribute('aria-expanded', open);
  }
  const hover = over => e => { if (e.pointerType === 'mouse') { hovering = over; setDrop(over) } };
  drop.addEventListener('pointerenter', hover(true));
  drop.addEventListener('pointerleave', hover(false));
  dropButton.addEventListener('click', () => setDrop(hovering || !drop.classList.contains('open')));
  drop.addEventListener('focusout', e => { if (!hovering && !drop.contains(e.relatedTarget)) setDrop(false) });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) setDrop(false) });

  // The home page video. Visitors who asked for less motion or less data keep the still picture.
  const lake = document.getElementById('lake'), still = matchMedia('(prefers-reduced-motion:reduce)');
  function playLake() {
    if (view.id !== 'home' || still.matches || navigator.connection?.saveData) { lake.pause(); return }
    if (!lake.src) lake.src = matchMedia('(max-aspect-ratio:3/4)').matches ? 'video/lake-phone-2.mp4' : 'video/lake-2.mp4';
    lake.play().catch(() => {});
  }
  lake.addEventListener('playing', () => lake.classList.add('playing'));
  still.addEventListener('change', playLake);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) playLake() });

  // The address decides the page: #home, #about, #cv or #contact.
  function show(focus) {
    view = views.find(v => '#' + v.id === location.hash) || views[0];
    views.forEach(v => v.classList.toggle('on', v === view));
    document.querySelectorAll('nav a').forEach(a => {
      if (a.hash === '#' + view.id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    drop.classList.toggle('here', view.id === 'design');
    setDrop(false);
    setMenu(false);
    label();
    scrollTo(0, 0);
    queue();
    playLake();
    if (focus) view.querySelector('h1').focus({ preventScroll: true });
  }

  // CV timeline. The date being read is dark, and it hands over just as the next date
  // reaches its place at the top. The fill beside it glides after the scroll position.
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const parts = [...document.querySelectorAll('.part')].map(box => {
    const track = document.createElement('div');
    track.className = 'track';
    track.append(document.createElement('i'));
    box.append(track);
    return { track, fill: track.firstChild, at: 0 };
  });
  const entries = [...document.querySelectorAll('.line > li')].map(box => ({ box, date: box.querySelector('.when') }));
  let running = false, last = 0;

  const place = () => ({ stop: parseFloat(getComputedStyle(entries[0].date).top), size: entries[0].date.offsetHeight });
  const end = () => root.scrollHeight - innerHeight;
  // How far down the window the reading line is when the page is scrolled to y.
  // The last cards cannot reach the top, so near the end the line moves down to them.
  function readingLine(y) {
    const { stop, size } = place(), left = end() - y, zone = innerHeight * .6;
    return stop + size / 2 + (left < zone ? (1 - Math.max(0, left) / zone) * (innerHeight - stop) : 0);
  }

  function step(time) {
    if (view.id !== 'cv') { running = false; return }
    const ease = calm.matches ? 1 : 1 - Math.exp(-Math.min(time - last, 50) / 110);
    last = time;

    // Measure everything first, then change styles, so the browser lays out only once.
    const { stop, size } = place(), line = readingLine(scrollY);
    const spots = entries.map(e => e.box.getBoundingClientRect());
    const tracks = parts.map(p => p.track.getBoundingClientRect());

    let now = 0;
    spots.forEach((s, i) => { if (s.top <= line) now = i });
    entries.forEach((e, i) => {
      e.box.classList.toggle('now', i === now);
      // A date pushed off its place fades with the scroll.
      e.date.style.opacity = Math.min(1, Math.max(0, (spots[i].bottom - stop) / size)).toFixed(2);
    });

    let moving = false;
    parts.forEach((p, i) => {
      const goal = Math.min(tracks[i].height, Math.max(-160, line - tracks[i].top));
      p.at += (goal - p.at) * ease;
      if (Math.abs(goal - p.at) < .3) p.at = goal; else moving = true;
      p.fill.style.transform = `translate3d(0,${(p.at - tracks[i].height).toFixed(1)}px,0)`;
    });
    running = moving;
    if (moving) requestAnimationFrame(step);
  }
  const queue = () => { if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(step) } };
  addEventListener('scroll', queue, { passive: true });

  // Every date and section title is a button that glides to its place in the timeline.
  const glide = y => scrollTo({ top: y, behavior: calm.matches ? 'auto' : 'smooth' });
  function jump(box, go) {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...box.childNodes);
    box.append(button);
    button.addEventListener('click', go);
  }
  const topOf = box => box.getBoundingClientRect().top + scrollY;
  // The first scroll position at which an entry becomes the one being read.
  function startOf(entry) {
    const top = topOf(entry.box);
    let low = 0, high = end();
    while (high - low > 1) {
      const y = (low + high) / 2;
      if (top - y <= readingLine(y)) high = y; else low = y;
    }
    return high;
  }
  entries.forEach((e, i) => jump(e.date, () => {
    const next = entries[i + 1], y = topOf(e.box) - place().stop;
    // Near the end of the page, stop before the next entry takes over.
    glide(next ? Math.min(y, (startOf(e) + startOf(next)) / 2) : end());
  }));
  document.querySelectorAll('.part').forEach(box => {
    const title = box.querySelector('h2');
    jump(title, () => glide(topOf(box) - parseFloat(getComputedStyle(title).top)));
  });

  addEventListener('resize', queue);

  // Email. The address is not in the page. It is put together here only after a real
  // click and a right answer, which stops simple address collectors, not a determined one.
  const mail = [72,79,68,64,72,79,71,72,72,73,93,85,86,93,65,77,117,81,90,89,80,86,21,95,82,83];
  const ask = document.getElementById('show-mail'), check = document.getElementById('mail-check');
  const answer = document.getElementById('mail-sum'), note = document.getElementById('mail-note');
  let total;
  function newSum() {
    const a = 2 + Math.floor(Math.random() * 8), b = 2 + Math.floor(Math.random() * 8);
    total = a + b;
    document.getElementById('sum').textContent = `${a} + ${b}`;
    answer.value = '';
    answer.focus();
  }
  ask.addEventListener('click', e => {
    if (!e.isTrusted) return;
    ask.hidden = true;
    check.hidden = false;
    newSum();
  });
  check.addEventListener('submit', e => {
    e.preventDefault();
    if (Number(answer.value) !== total) {
      note.innerHTML = '<span lang="en">That was not right. Please try this one.</span><span lang="de">Das war nicht richtig. Bitte versuche es noch einmal.</span>';
      newSum();
      return;
    }
    const address = String.fromCharCode(...mail.map((n, i) => n ^ (37 + i)));
    const link = document.createElement('a');
    link.href = 'mailto:' + address;
    link.textContent = address;
    check.hidden = true;
    note.replaceChildren(link);
    link.focus();
  });

  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  // A link to the page already showing changes no address, so close the menu here too.
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    if (a.hash === '#' + view.id) { setDrop(false); setMenu(false); scrollTo(0, 0) }
  }));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && drop.classList.contains('open')) { setDrop(false); dropButton.focus() }
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus() }
  });
  matchMedia('(min-width:860px)').addEventListener('change', () => setMenu(false));
  addEventListener('hashchange', () => show(true));
  show(false);
}
