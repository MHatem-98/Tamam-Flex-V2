(function () {
  'use strict';
  const tabs = Array.from(document.querySelectorAll('[data-task-tab]'));
  const projects = Array.from(document.querySelectorAll('.task-project-tree details'));
  projects.forEach(project => project.addEventListener('toggle', () => {
    if (project.open) projects.forEach(other => { if (other !== project) other.open = false; });
  }));
  function activate(tab, focus) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab, false));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      activate(tabs[next], true);
    });
  });
  const host = document.getElementById('taskCompletionChart');
  if (host && window.ApexCharts) {
    new ApexCharts(host, {
      chart: { type: 'donut', width: 150, height: 150, animations: { enabled: false }, sparkline: { enabled: true } },
      series: [78, 22], labels: ['Completed', 'Remaining'], colors: ['#06a843', '#e0e5ec'],
      legend: { show: false }, dataLabels: { enabled: false }, tooltip: { enabled: false },
      stroke: { width: 0 }, plotOptions: { pie: { donut: { size: '70%', labels: { show: false } } } }
    }).render();
  }
}());
