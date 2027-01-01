// Fleet Oil: the report page and the calendar test
(() => {
  const pane = document.getElementById('fleet-oil'), $ = (id) => document.getElementById(id);

  // Fleet Oil report. % of oil changes on target with a calendar of 2 to 8 weeks, 2020 to 2022
  const plan = {
    trucks: ['haul trucks', [0.6, 8.6, 33.9, 15.8, 7.5, 5.7, 4.2]], loaders: ['wheel loaders', [6.5, 9.1, 26.9, 13.1, 10.2, 7.0, 4.4]],
    dozers: ['dozers', [13.8, 18.8, 10.2, 5.3, 4.6, 3.0, 1.6]], graders: ['graders', [12.5, 16.7, 13.3, 4.2, 7.5, 4.2, 0.8]]
  };
  const state = { view: 'page', machine: 'trucks' };
  const add = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  const bars = plan.trucks[1].map((_, i) => { const d = add('div', '', $('oilBars')); add('span', '', $('oilWeeks')).textContent = i + 2; return { bar: add('span', 'r move', d), v: add('span', 'v move', d) }; });

  function draw() {
    const page = state.view === 'page', [name, share] = plan[state.machine], best = Math.max(...share), pct = (v) => v < 1 ? '<1%' : Math.round(v) + '%';
    $('oilPage').hidden = !page; $('oilPlan').hidden = $('oilMachine').hidden = page;
    share.forEach((v, i) => {
      bars[i].bar.style.height = v.toFixed(1) + '%';
      bars[i].bar.style.backgroundColor = v === best ? '#4F5D2A' : '#A59C86';
      bars[i].v.style.bottom = 'calc(' + v.toFixed(1) + '% + 5px)';
      bars[i].v.textContent = pct(v);
    });
    $('oilBars').setAttribute('aria-label', share.map((v, i) => 'Every ' + (i + 2) + ' weeks: ' + v + '%').join('. '));
    pane.querySelector('[data-finding]').textContent = page ? 'By engine hours, not by the calendar'
      : 'By engine hours: the best calendar would be on target only ' + pct(best) + ' of the time for ' + name;
    const kpis = page ? [['20,189', 'oil samples'], ['170', 'machines'], ['19', 'lab files cleaned and joined']]
      : [[share.indexOf(best) + 2 + ' weeks', 'best calendar'], [pct(best), 'of oil changes would be on target'], ['20,189', 'oil samples in the report']];
    pane.querySelector('[data-kpis]').replaceChildren(...kpis.map(([v, l]) => { const d = document.createElement('div'); d.className = 'kpi'; add('b', '', d).textContent = v; add('span', '', d).textContent = l; return d; }));
    pane.querySelector('[data-source]').textContent = 'Real, anonymised data from a mine in Australia' + (page ? ', 2014 to 2022.' : ', calendars tested on 2020 to 2022. On target means within about 10% of the planned engine hours.') + ' A personal project, still being checked.';
    pane.querySelector('.advice').innerHTML = page ? '<strong>How it is built:</strong> Power Query to clean the lab files, a star schema for the model, and DAX measures.'
      : '<strong>What I would do:</strong> Change oil by engine hours, with a maximum number of weeks as a safety net.';
  }
  pane.querySelectorAll('.seg').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    seg.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    state[seg.dataset.fleet] = b.dataset.v;
    draw();
  }));
  draw();
})();
