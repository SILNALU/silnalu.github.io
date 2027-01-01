// Silvia Navio, portfolio. Plain JavaScript, no libraries.
(() => {
  const $ = (id) => document.getElementById(id);
  const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.append(e); return e; };
  document.documentElement.classList.add('js');

  /* ---------- Data ---------- */

  // ABS, Data by region, year to June 2025. Name, state, units and townhouses, houses. 0 = left out
  const areas = [
    ['Palm Beach', 'QLD', 1112500, 1790000], ['Coolangatta', 'QLD', 1100000, 0], ['Currumbin, Tugun', 'QLD', 1080000, 1505000],
    ['Banora Point', 'NSW', 830000, 1200000], ['Tweed Heads', 'NSW', 790000, 1152500], ['Tweed Heads South', 'NSW', 766000, 1056500],
    ['Terranora', 'NSW', 0, 1515000]
  ];

  // Staff turnover notebook, test set of 2,399 employees: 398 left, 2,001 stayed
  const models = {
    standard: { found: 76, alarms: 76, precision: '50%' },
    balanced: { found: 335, alarms: 461, precision: '42%' },
    forest: { found: 368, alarms: 4, precision: '99%' }
  };

  // Bike share report, rides of 1 minute to 24 hours. Casual rides, casual median minutes, member rides, member median minutes
  const week = [
    ['Monday', 5555, 19.9, 109855, 8.4], ['Tuesday', 7265, 19.7, 127363, 8.5], ['Wednesday', 7623, 23.8, 121302, 8.5],
    ['Thursday', 7085, 20.2, 124568, 8.4], ['Friday', 7954, 19.9, 114588, 8.2], ['Saturday', 13399, 24.2, 59033, 8.8],
    ['Sunday', 18512, 26.8, 59697, 9.2]
  ];

  // Fitness tracker report, 34 people. Days worn in the daily file, days worn in the hourly file, daily steps, people
  const cross = [
    [0, 0, 0, 3], [0, 1, 0, 2], [0, 2, 0, 1], [0, 2, 1, 1], [0, 3, 1, 1], [0, 3, 2, 1], [1, 2, 0, 1], [1, 2, 2, 1],
    [1, 3, 0, 1], [1, 3, 1, 5], [1, 3, 2, 6], [1, 3, 3, 6], [2, 2, 0, 1], [2, 3, 0, 2], [2, 3, 3, 1], [3, 2, 1, 1]
  ];

  const state = { home: 'page', type: 'units', model: 'forest', group: 'hourly', rider: 'casual', measure: 'rides' };

  /* ---------- Shared ---------- */

  const write = (pane, finding, kpis) => {
    const h = pane.querySelector('[data-finding]');
    if (h.textContent !== finding) h.textContent = finding;
    const box = pane.querySelector('[data-kpis]');
    box.replaceChildren(...kpis.map(([v, l]) => { const d = el('div', 'kpi'); el('b', '', d).textContent = v; el('span', '', d).textContent = l; return d; }));
  };

  /* ---------- Home Buying Tool ---------- */

  const bars = areas.map(([name, st]) => {
    const li = el('li', 'move', $('homes'));
    el('span', 'n', li).textContent = name;
    return { li, bar: el('span', 'b move ' + st, li) };
  });

  function homes() {
    const view = state.home, pane = $('home-buying-tool'), source = pane.querySelector('[data-source]');
    $('homePage').hidden = view !== 'page'; $('homeRisk').hidden = view !== 'risk';
    $('homePrices').hidden = $('homeType').hidden = view !== 'prices';
    pane.querySelector('[data-question]').textContent = { page: 'Should you buy a home or keep renting?', risk: 'What could change the answer?', prices: 'What does it cost to buy in Tweed and the southern Gold Coast?' }[view];
    if (view !== 'prices') {
      write(pane, view === 'page' ? 'The tool ranks three homes and always shows renting beside them' : 'The tool changes one thing at a time to show what matters most',
        [['11', 'suburbs, in two states'], ['264', 'ways to buy compared'], ['28', 'report pages']]);
      source.textContent = 'The buyer is invented. Rents of whole homes, taxes and first home help come from official sources.';
      return;
    }
    const units = state.type === 'units', col = units ? 2 : 3, max = units ? 1200000 : 1900000;
    const ranked = [...areas].sort((p, q) => q[col] - p[col]);
    areas.forEach((a, i) => {
      const { li, bar } = bars[i], v = a[col];
      li.style.top = ranked.indexOf(a) * 48 + 'px';
      li.style.opacity = v ? 1 : 0;
      li.toggleAttribute('aria-hidden', false);
      if (!v) li.setAttribute('aria-hidden', 'true');
      bar.style.width = v ? (v / max * 100).toFixed(1) + '%' : '0%';
      bar.textContent = v ? '$' + num(v) : '';
    });
    write(pane,
      units ? 'Cross into Queensland and a typical unit costs at least $250,000 more' : 'For houses the border matters less: Terranora costs as much as Tugun',
      units ? [['$766k', 'lowest, Tweed Heads South'], ['$1.11m', 'highest, Palm Beach'], ['6', 'areas compared']]
        : [['$1.06m', 'lowest, Tweed Heads South'], ['$1.79m', 'highest, Palm Beach'], ['6', 'areas compared']]);
    source.textContent = units
      ? 'ABS, Data by region. Units include townhouses and semis. The ABS publishes no unit price for Terranora.'
      : 'ABS, Data by region. Coolangatta is left out: only 27 houses sold there that year.';
  }

  /* ---------- Staff turnover ---------- */

  const squares = Array.from({ length: 398 }, () => el('span', '', $('people')));

  function staff() {
    const m = models[state.model];
    squares.forEach((s, i) => s.classList.toggle('hit', i < m.found));
    $('people').setAttribute('aria-label', m.found + ' of the 398 people who left were found by the model and ' + (398 - m.found) + ' were missed');
    write($('staff-turnover'), {
      standard: 'A standard model misses four in five people who leave',
      balanced: 'A balanced model finds 84% of the people who leave, but raises 461 false alarms',
      forest: 'A random forest finds 92% of the people who leave, with 4 false alarms'
    }[state.model], [[m.found + ' of 398', 'leavers found'], [num(m.alarms), 'false alarms'], [m.precision, 'of its alerts are right']]);
  }

  /* ---------- Fitness trackers ---------- */

  const persons = cross.flatMap((p) => Array.from({ length: p[3] }, () => ({ p, dot: el('span', 'move', $('dots')) })));
  const bins = Array.from({ length: 4 }, () => { const s = el('span', '', $('bins')); return { n: el('strong', '', s), name: el('em', '', s) }; });
  bins.forEach((b) => { b.name.style.fontStyle = 'normal'; });

  function fitness() {
    const g = state.group, view = { daily: 0, hourly: 1, steps: 2 }[g], count = [0, 0, 0, 0];
    const labels = g === 'steps' ? ['under 5,000 steps', '5,000 to 7,499', '7,500 to 9,999', '10,000 or more'] : ['under 10 days', '10 to 14 days', '15 to 24 days', '25 days or more'];
    persons.forEach(({ p, dot }) => {
      const bin = p[view], k = count[bin]++;
      dot.style.left = 'calc(' + bin * 25 + '% + var(--s) * ' + k % 4 + ')';
      dot.style.bottom = 'calc(var(--s) * ' + Math.floor(k / 4) + ' + 4px)';
      dot.style.backgroundColor = p[g === 'daily' ? 0 : 1] >= 2 ? '#4F5D2A' : '#CFC6B4';
    });
    bins.forEach((b, i) => { b.n.textContent = count[i]; b.name.textContent = labels[i]; });
    $('dots').setAttribute('aria-label', labels.map((name, i) => count[i] + ' people, ' + name).join('. '));
    write($('fitness-trackers'), {
      hourly: 'Most did not: 29 of 34 wore their tracker for 15 days or more',
      daily: 'The first file said only 5 of 34. It was missing most of March.',
      steps: 'People who walk least wear their tracker about half the time'
    }[g], {
      hourly: [['34', 'people'], ['30 of 32', 'days worn, typical person'], ['85%', 'reached 15 days']],
      daily: [['34', 'people'], ['12 of 32', 'days worn, typical person'], ['15%', 'reached 15 days']],
      steps: [['34', 'people'], ['17 of 32', 'days, under 5,000 steps'], ['31 of 32', 'days, 10,000 steps or more']]
    }[g]);
  }

  /* ---------- Bike share ---------- */

  const days = week.map(() => {
    const d = el('div', '', $('week'));
    return { c: el('span', 'r move olive', d), m: el('span', 'r move khaki', d), cv: el('span', 'v move', d), mv: el('span', 'v move', d) };
  });

  function bikes() {
    const r = state.rider, rides = state.measure === 'rides', c = r !== 'member', m = r !== 'casual', both = c && m;
    const val = (d, who) => d[(who === 'c' ? 1 : 3) + (rides ? 0 : 1)];
    const top = Math.max(...week.map((d) => Math.max(c ? val(d, 'c') : 0, m ? val(d, 'm') : 0))) * 1.12;
    const short = (v) => rides ? (v / 1000).toFixed(v < 100000 ? 1 : 0) + 'k' : v.toFixed(1);
    week.forEach((d, i) => {
      const e = days[i], h = (who, show) => show ? (val(d, who) / top * 100).toFixed(1) + '%' : '0%', ch = h('c', c), mh = h('m', m);
      Object.assign(e.c.style, { left: '0%', width: both ? '48%' : c ? '100%' : '0%', height: ch });
      Object.assign(e.m.style, { left: both ? '52%' : m ? '0%' : '100%', width: both ? '48%' : m ? '100%' : '0%', height: mh });
      Object.assign(e.cv.style, { left: both ? '24%' : '50%', bottom: 'calc(' + ch + ' + 4px)', opacity: c ? 1 : 0 });
      Object.assign(e.mv.style, { left: both ? '76%' : '50%', bottom: 'calc(' + mh + ' + 4px)', opacity: m ? 1 : 0 });
      e.cv.textContent = short(val(d, 'c')); e.mv.textContent = short(val(d, 'm'));
      e.cv.classList.toggle('wide', both); e.mv.classList.toggle('wide', both);
    });
    $('bikeUnit').textContent = rides ? 'Number of rides' : 'Median minutes per ride';
    $('week').setAttribute('aria-label', week.map((d) => d[0] + ': ' + [c ? 'casual ' + (rides ? num(d[1]) : d[2]) : '', m ? 'members ' + (rides ? num(d[3]) : d[4]) : ''].filter(Boolean).join(', ')).join('. '));
    write($('bike-share'),
      rides ? { casual: 'Casual riders come out at the weekend', member: 'Members ride most on weekdays', both: 'Members take 91% of all rides' }[r]
        : { casual: 'A typical casual ride lasts 23.2 minutes', member: 'A typical member ride lasts 8.5 minutes', both: 'Casual rides last almost three times as long' }[r],
      [[{ casual: '67,393', member: '716,406', both: '783,799' }[r], 'rides analysed'],
        [{ casual: '23.2', member: '8.5', both: '23.2 vs 8.5' }[r], 'minutes, typical ride'],
        [r === 'casual' ? 'Sunday' : 'Tuesday', 'busiest day']]);
  }

  /* ---------- Controls and tabs ---------- */

  const draw = { home: homes, type: homes, model: staff, group: fitness, rider: bikes, measure: bikes };
  document.querySelectorAll('.seg[data-key]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    seg.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    state[seg.dataset.key] = b.dataset.v;
    draw[seg.dataset.key]();
  }));
  [homes, staff, fitness, bikes].forEach((f) => f());

  const tabs = [...document.querySelectorAll('.tab')];
  const open = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => open(t));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      open(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
  open(tabs[0]);

  // A link such as #staff-turnover opens the page on that project
  const follow = () => {
    const t = tabs.find((x) => '#' + x.getAttribute('aria-controls') === location.hash);
    if (!t) return;
    open(t); $('projects').scrollIntoView();
    // The browser also gives focus to the project, and that draws the keyboard outline around it
    setTimeout(() => { const pane = $(t.getAttribute('aria-controls')); if (document.activeElement === pane) pane.blur(); }, 50);
  };
  addEventListener('hashchange', follow);
  follow();

  /* ---------- Coffee Needed: the cup is drawn with data points, 500 inside, each worth 10 cups ---------- */

  const cup = $('cup'), beans = [], spill = [], steam = [];
  const dot = (x, y, cls, wait) => { const s = el('span', cls, cup); s.style.setProperty('--x', +x.toFixed(2)); s.style.setProperty('--y', +y.toFixed(2)); if (wait) s.style.animationDelay = wait; return s; };
  const cut = { 21: 5, 20: 3, 19: 2, 18: 2, 17: 1, 16: 1 };
  for (let y = 21; y >= 0; y--) for (let x = cut[y] || 0; x < 24 - (cut[y] || 0); x++) beans.push(dot(x + 5, y + 5.6, 'bean', ((21.4 - y) * .045).toFixed(2) + 's'));
  for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) {
    const out = (x / 7.4) ** 2 + ((y - 6) / 6.6) ** 2, hole = (x / 5.2) ** 2 + ((y - 6) / 4.4) ** 2;
    if (out <= 1 && hole >= 1) dot(x + 29, y + 8.6, 'solid');
  }
  for (let x = 0; x < 34; x++) dot(x, 28.1, 'solid');
  for (let x = 4; x < 30; x++) dot(x, 29.1, 'solid');
  const drip = (x, y) => { if (x >= 0) spill.push(dot(x, y, 'spill')); };
  for (let y = 0; y < 15; y++) drip(4, y + 5.6);
  for (let y = 3; y < 9; y++) drip(3, y + 5.6);
  for (let k = 0; k < 36; k++) drip(k % 2 ? 17 - (k + 1) / 2 : 17 + k / 2, 30.4);
  for (let k = 0; k < 24; k++) drip(k % 2 ? 17 - (k + 1) / 2 : 17 + k / 2, 31.4);
  [[11, 0], [16.5, .8], [22, 0]].forEach(([x, d], c) => { for (let y = 0; y < 5; y++) steam.push(dot(x + Math.sin(y * .95 + c * .7) * 1.1, y + (c === 1 ? 0 : .3), 'steam', '-' + (d + y * .12).toFixed(2) + 's')); });

  function coffee() {
    const rows = Number($('rows').value), hours = Number($('hours').value), cups = hours ? rows / hours : null;
    const full = Math.round((cups || 0) / 10), over = Math.max(0, full - 500);
    $('rowsText').textContent = num(rows); $('hoursText').textContent = hours;
    $('cups').textContent = cups === null ? 'BLANK' : num(cups);
    $('joke').textContent = cups === null ? 'Not an error. DIVIDE copes with zero hours better than I do.'
      : cups === 0 ? 'No rows to clean? Someone is hiding a spreadsheet.'
      : cups <= 1000 ? 'cups. A quiet day at the office.'
      : cups <= 5000 ? 'cups. Time to let Power Query do the work.'
      : 'cups. I’d ask for a later deadline.';
    $('cupKey').textContent = over ? 'This cup only holds 5,000.' : 'Each dot is 10 cups.';
    cup.setAttribute('aria-label', 'A coffee cup made of dots, ' + (over ? 'overflowing' : Math.round(full / 5) + '% full'));
    beans.forEach((b, i) => b.classList.toggle('on', i < full));
    spill.forEach((b, i) => b.classList.toggle('on', i < over));
    steam.forEach((b) => b.classList.toggle('on', full > 0));
  }
  $('rows').addEventListener('input', coffee);
  $('hours').addEventListener('input', coffee);
  coffee();

  /* ---------- AI quiz ---------- */

  const claims = [...document.querySelectorAll('.claim')];
  claims.forEach((c) => c.addEventListener('click', () => {
    const show = c.getAttribute('aria-expanded') !== 'true';
    claims.forEach((o) => {
      const on = o === c && show;
      o.setAttribute('aria-expanded', String(on));
      o.querySelector('.tag').hidden = o.querySelector('.why').hidden = !on;
    });
  }));

  /* ---------- Report pages open larger on the same page ---------- */

  const zoom = $('zoom');
  if (zoom.showModal) {
    document.querySelectorAll('.page').forEach((a) => a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const from = a.querySelector('img');
      $('zoomImg').src = a.getAttribute('href'); $('zoomImg').alt = from.alt;
      zoom.showModal();
    }));
    $('zoomClose').addEventListener('click', () => zoom.close());
    zoom.addEventListener('click', (e) => { if (e.target === zoom) zoom.close(); });
  }

  /* ---------- The signature draws itself the first time it scrolls into view ---------- */

  const sign = $('sign');
  let times = 0;
  const redraw = () => { times++; sign.classList.add('go'); sign.classList.toggle('b', times % 2 === 0); };
  sign.addEventListener('click', redraw);
  if ('IntersectionObserver' in window) {
    const watch = new IntersectionObserver((seen) => { if (seen[seen.length - 1].isIntersecting) { watch.disconnect(); redraw(); } }, { threshold: .4 });
    watch.observe(sign);
  }
})();
