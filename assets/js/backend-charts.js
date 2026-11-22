(function (window, document) {
  'use strict';

  const colors = {
    payroll: ['#2870c7', '#ff9418', '#ef4444'],
    attendance: ['var(--theme-secondary)', 'var(--bs-danger)', 'var(--bs-warning)']
  };

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  function gradient(values, palette) {
    const safeValues = values.map(number);
    const total = safeValues.reduce((sum, value) => sum + value, 0);
    if (!total) return `conic-gradient(#e9edf2 0 100%)`;
    let cursor = 0;
    const stops = safeValues.map((value, index) => {
      const start = cursor;
      cursor += value / total * 100;
      return `${palette[index]} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  }

  function money(value) {
    return `SAR ${number(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  }

  function renderPayrollBreakdown(data) {
    const chart = document.querySelector('#payrollDonut');
    if (!chart) return;
    const values = [data.baseWages, data.allowances, data.overtime];
    const gross = values.reduce((sum, value) => sum + number(value), 0);
    chart.style.background = gradient(values, colors.payroll);
    document.querySelector('#grossTotal').textContent = money(gross);
    document.querySelector('#baseWages').textContent = money(data.baseWages);
    document.querySelector('#legendAllowances').textContent = money(data.allowances);
    document.querySelector('#overtimeTotal').textContent = money(data.overtime);
    chart.dataset.chartValues = JSON.stringify(values);
  }

  function renderAttendance(data) {
    const chart = document.querySelector('.attendance-donut');
    if (!chart) return;
    const values = [data.present, data.absent, data.late];
    const total = values.reduce((sum, value) => sum + number(value), 0);
    const rate = total ? number(data.present) / total * 100 : 0;
    chart.style.background = gradient(values, colors.attendance);
    const centerValue = chart.querySelector('strong');
    if (centerValue) centerValue.textContent = number(data.present);
    const legend = chart.parentElement.querySelectorAll('.d-flex.justify-content-center span');
    if (legend[0]) legend[0].lastChild.textContent = ` ${number(data.present)} Present`;
    if (legend[1]) legend[1].lastChild.textContent = ` ${number(data.absent)} Absent`;
    if (legend[2]) legend[2].lastChild.textContent = ` ${number(data.late)} Late`;
    const rateValue = chart.parentElement.querySelector('.bg-light-success strong');
    if (rateValue) rateValue.textContent = `${rate.toFixed(1)}%`;
    chart.dataset.chartValues = JSON.stringify(values);
  }

  async function load(url, renderer, options) {
    const response = await fetch(url, Object.assign({ headers: { Accept: 'application/json' } }, options));
    if (!response.ok) throw new Error(`Chart request failed with status ${response.status}`);
    const payload = await response.json();
    renderer(payload.data || payload);
    return payload;
  }

  window.TamamCharts = {
    renderPayrollBreakdown,
    renderAttendance,
    loadPayrollBreakdown: (url, options) => load(url, renderPayrollBreakdown, options),
    loadAttendance: (url, options) => load(url, renderAttendance, options)
  };
})(window, document);
