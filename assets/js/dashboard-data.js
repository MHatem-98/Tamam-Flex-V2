(function () {
  'use strict';

  // Replace this sample object or call DashboardData.load('/your/dashboard/api').
  const sample = {
    totals: { projects: 4, groups: 6, workers: 87, completion: 68, budget: 480000, cost: 312800 },
    projects: [
      { name: 'Commercial complex development', completion: 78, cost: 312800, budget: 480000 },
      { name: 'Concrete works', completion: 56, cost: 186400, budget: 240000 },
      { name: 'Routine maintenance', completion: 42, cost: 156000, budget: 180000 },
      { name: 'Exhibition hall setup', completion: 100, cost: 84000, budget: 84000 }
    ],
    costDistribution: [
      { name: 'Commercial complex', value: 42, color: '#1478eb' },
      { name: 'Concrete works', value: 28, color: '#0aad4e' },
      { name: 'Maintenance', value: 18, color: '#ffad00' },
      { name: 'Other works', value: 12, color: '#a351e8' }
    ],
    trend: [{ label: 'October', value: 28 }, { label: 'November', value: 56 }, { label: 'December', value: 68 }],
    groupStatus: { active: 4, paused: 1, completed: 1 },
    taskStatus: { completed: 5, inProgress: 4, overdue: 3 },
    workforce: { present: 72, absent: 5, onLeave: 3, hours: 568 },
    activity: [{ text: 'Commercial complex progress updated to 78%', time: '30 minutes ago' }, { text: 'Task added: Interior painting', time: '1 hour ago' }, { text: 'Concrete group linked to project', time: '2 hours ago' }],
    alerts: [{ text: 'Overdue task: Steel installation', time: '5 hours ago' }, { text: 'Worker shortage: Plumbing group (2 workers)', time: '8 hours ago' }, { text: 'Cost approval required: Foundation pouring', time: '1 day ago' }]
  };
  const root = document.querySelector('.dashboard');
  if (!root) return;
  const donutHost = root.querySelector('.donut-wrap');
  const trendHost = root.querySelector('.chart');
  donutHost.replaceChildren();
  trendHost.replaceChildren();
  let donutChart;
  let trendChart;
  const statusIcons = [
    [['fa-circle-check', 'status-green'], ['fa-circle-pause', 'status-red'], ['fa-circle-check', 'status-blue']],
    [['fa-circle-check', 'status-green'], ['fa-bolt', 'status-blue'], ['fa-clock', 'status-yellow']]
  ];
  root.querySelectorAll('.thirds')[0].querySelectorAll('.status-grid').forEach((grid, group) => {
    grid.querySelectorAll('.status').forEach((box, index) => {
      const [icon, color] = statusIcons[group][index];
      box.classList.add(color);
      const glyph = document.createElement('i');
      glyph.className = `fa-solid ${icon}`;
      glyph.setAttribute('aria-hidden', 'true');
      box.prepend(glyph);
    });
  });
  const number = value => new Intl.NumberFormat('en-US').format(Number(value) || 0);
  const percent = value => Math.max(0, Math.min(100, Number(value) || 0));
  const element = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text != null) el.textContent = text; return el; };
  const render = data => {
    const totals = data.totals || {};
    const values = [totals.projects, totals.groups, totals.workers, `${percent(totals.completion)}%`, `${number(totals.budget)} SAR`, `${number(totals.cost)} SAR`];
    root.querySelectorAll('.metric strong').forEach((el, i) => { el.textContent = values[i] ?? 0; });
    root.querySelector('.metric .progress span').style.width = `${percent(totals.completion)}%`;

    const projectPanel = root.querySelector('.grid .panel');
    projectPanel.querySelector('h2').lastChild.textContent = `Current projects (${(data.projects || []).length})`;
    projectPanel.querySelectorAll('.row:not(.head)').forEach(el => el.remove());
    (data.projects || []).forEach((project, index) => {
      const row = element('div', 'row');
      row.append(element('span', '', index + 1), element('span', '', project.name || ''));
      const completion = element('span', '', `${percent(project.completion)}% `);
      const track = element('span', 'progress'); const fill = element('span', percent(project.completion) >= 75 ? 'success' : '');
      fill.style.width = `${percent(project.completion)}%`; track.append(fill); completion.append(track);
      row.append(completion, element('span', '', `${number(project.cost)} / ${number(project.budget)} SAR`)); projectPanel.append(row);
    });

    const parts = (data.costDistribution || []).map(item => ({ ...item, value: Math.max(0, Number(item.value) || 0) }));
    const trend = data.trend || [];
    const donutOptions = {
      chart: { type: 'donut', height: 210, animations: { enabled: false } },
      series: parts.map(item => item.value), labels: parts.map(item => item.name || ''),
      colors: parts.map(item => /^#[0-9a-f]{3,8}$/i.test(item.color || '') ? item.color : '#1478eb'),
      dataLabels: { enabled: false }, legend: { position: 'right', fontSize: '12px' },
      noData: { text: 'No cost data available' },
      plotOptions: { pie: { donut: { size: '68%', labels: { show: true, total: { show: true, showAlways: true, label: 'SAR', formatter: () => number(totals.cost) } } } } }
    };
    const trendOptions = {
      chart: { type: 'area', height: 200, toolbar: { show: false }, animations: { enabled: false } },
      series: [{ name: 'Completion', data: trend.map(item => percent(item.value)) }],
      xaxis: { categories: trend.map(item => item.label || '') }, yaxis: { min: 0, max: 100, tickAmount: 5, labels: { formatter: value => `${Math.round(value)}%` } },
      colors: ['#126be7'], stroke: { curve: 'straight', width: 3 }, markers: { size: 5, colors: ['#fff'], strokeColors: '#126be7', strokeWidth: 2 },
      dataLabels: { enabled: true, offsetY: -12, formatter: value => `${value}%`, background: { enabled: false }, style: { colors: ['#111b2d'] } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.03 } },
      tooltip: { y: { formatter: value => `${value}%` } }, noData: { text: 'No completion data available' }
    };
    if (!donutChart) { donutChart = new ApexCharts(donutHost, donutOptions); donutChart.render(); }
    else donutChart.updateOptions(donutOptions);
    if (!trendChart) { trendChart = new ApexCharts(trendHost, trendOptions); trendChart.render(); }
    else trendChart.updateOptions(trendOptions);

    const panels = root.querySelectorAll('.thirds')[0].querySelectorAll('.panel');
    [[data.groupStatus?.active, data.groupStatus?.paused, data.groupStatus?.completed], [data.taskStatus?.completed, data.taskStatus?.inProgress, data.taskStatus?.overdue]].forEach((values, i) => panels[i].querySelectorAll('.status b').forEach((el, j) => { el.textContent = number(values[j]); }));
    panels[0].querySelector('h2').lastChild.textContent = `Groups (${number(totals.groups)})`;
    panels[1].querySelector('h2').lastChild.textContent = `Tasks (${number((Number(data.taskStatus?.completed) || 0) + (Number(data.taskStatus?.inProgress) || 0) + (Number(data.taskStatus?.overdue) || 0))})`;
    const workforce = data.workforce || {}; [workforce.present, workforce.absent, workforce.onLeave, `${number(workforce.hours)} hours`].forEach((value, i) => { panels[2].querySelectorAll('.worker b')[i].textContent = value ?? 0; });
    const lists = root.querySelectorAll('.thirds')[1].querySelectorAll('.panel');
    [data.activity || [], data.alerts || []].forEach((items, i) => {
      lists[i].querySelectorAll('.activity').forEach(el => el.remove());
      items.forEach((item, index) => {
        const row = element('div', 'activity');
        const content = element('span', 'activity-content');
        const icon = element('i', i === 0 ? `fa-regular ${index === 0 ? 'fa-calendar' : 'fa-clipboard'} activity-icon` : 'alert-indicator');
        icon.setAttribute('aria-hidden', 'true');
        if (i === 1) icon.classList.add(item.severity === 'critical' || (!item.severity && index === 0) ? 'critical' : 'warning');
        content.append(icon, document.createTextNode(item.text || ''));
        row.append(content, element('small', '', item.time || ''));
        lists[i].append(row);
      });
    });
    lists[1].querySelector('h2').lastChild.textContent = `Alerts (${(data.alerts || []).length})`;
  };
  window.DashboardData = { sample, render, async load(url, options) { const response = await fetch(url, options); if (!response.ok) throw new Error(`Dashboard request failed: ${response.status}`); const data = await response.json(); render(data); return data; } };
  render(sample);
})();
