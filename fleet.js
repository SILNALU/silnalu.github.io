// Fleet Oil: two pages of the report, and what to do with each type of machine
(() => {
  const pane = document.getElementById('fleet-oil'), $ = (id) => document.getElementById(id);

  // Fleet Oil report. % of oil changes with bad oil, before and since July 2019
  const types = [['Dozers', 12, 31], ['Graders', 29, 36], ['992G loaders', 15, 24], ['993K loaders', 6, 5], ['Haul trucks', 6, 4]];
  const top = 40;
  const machines = {
    dozers: { on: [0], finding: 'Dozers should go back to engine hours', kpis: [['12%', 'bad oil before the move'], ['31%', 'bad oil since'], ['250 hours', 'between oil changes']] },
    graders: { on: [1], finding: 'Graders should go back to engine hours', kpis: [['29%', 'bad oil before the move'], ['36%', 'bad oil since'], ['250 hours', 'between oil changes']] },
    loaders: { on: [2, 3], finding: 'One loader model should go back to engine hours. The other can stay.', kpis: [['15% to 24%', 'bad oil, 992G loaders'], ['6% to 5%', 'bad oil, 993K loaders'], ['250 hours', 'for the 992G loaders']] },
    trucks: { on: [4], finding: 'Most haul trucks can stay on 4 weeks', kpis: [['6%', 'bad oil before the move'], ['4%', 'bad oil since'], ['4 weeks', 'between oil changes']] }
  };
  const views = {
    page: { finding: 'Yes, on dozers, graders and some loaders', kpis: [['15% to 30%', 'bad oil on those machines'], ['20,189', 'oil samples'], ['170', 'machines']],
      advice: ['How it is built:', 'Power Query to clean the lab files, a snowflake schema for the model, and DAX measures.'] },
    list: { finding: 'Start with eight dozers and graders', kpis: [['8', 'machines to start with'], ['44 of 51', 'bad oil changes at 250 hours'], ['88', 'machines ranked']],
      advice: ['How it helps:', 'It ranks the 88 machines with recent samples, worst first, and says what to do with each one.'] },
    plan: { advice: ['What I would do:', 'Take dozers, graders and 992G loaders back to 250 engine hours. Haul trucks and 993K loaders can stay on 4 weeks.'] }
  };
  const state = { view: 'page', machine: 'dozers' };
  const add = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  const columns = types.map(([name, before, since]) => {
    const d = add('div', 'type', $('oilBars'));
    [[before, 'stone', '0%', '25%'], [since, 'olive', '52%', '76%']].forEach(([v, colour, left, mid]) => {
      const bar = add('span', 'r ' + colour, d), label = add('span', 'v', d);
      Object.assign(bar.style, { left, width: '48%', height: v / top * 100 + '%' });
      Object.assign(label.style, { left: mid, bottom: 'calc(' + v / top * 100 + '% + 4px)' });
      label.textContent = v + '%';
    });
    const n = add('span', 'type', $('oilTypes'));
    n.textContent = name;
    return [d, n];
  });

  function draw() {
    const view = views[state.view], plan = state.view === 'plan', { on, finding, kpis } = plan ? machines[state.machine] : { on: [], ...view };
    $('oilPage').hidden = state.view !== 'page'; $('oilList').hidden = state.view !== 'list';
    $('oilPlan').hidden = $('oilMachine').hidden = !plan;
    columns.forEach((parts, i) => parts.forEach((e) => e.classList.toggle('off', !on.includes(i))));
    $('oilBars').setAttribute('aria-label', types.map(([n, b, s]) => n + ': ' + b + '% before, ' + s + '% since').join('. '));
    pane.querySelector('[data-finding]').textContent = finding;
    pane.querySelector('[data-kpis]').replaceChildren(...kpis.map(([v, l]) => { const d = document.createElement('div'); d.className = 'kpi'; add('b', '', d).textContent = v; add('span', '', d).textContent = l; return d; }));
    const a = pane.querySelector('.advice'), s = document.createElement('strong');
    s.textContent = view.advice[0];
    a.replaceChildren(s, ' ' + view.advice[1]);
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
