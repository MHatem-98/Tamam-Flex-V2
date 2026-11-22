(function (window) {
  'use strict';
  const key = 'tamamflex.payrollPolicyDefaults';
  const defaults = {
    absenceDeduction: 'full-day',
    latenessCalculation: 'actual-minutes',
    earlyLeaveCalculation: 'Actual-Time',
    overtimeAllowed: true,
    payrollCycle: 'Every 10 Days',
    minimumOtMinutes: 30,
    regularDayOt: 1.25,
    restDayOt: 1.5,
    holidayOt: 2,
    amountRounding: 'nearest-1'
  };
  const labels = {
    absenceDeduction: { 'full-day': 'Deduct Full Day for Absence', 'scheduled-hours': 'Deduct Actual Absent Hours', 'actual-hours': 'No Deduction for Permitted Absence' },
    latenessCalculation: { 'actual-minutes': 'Deduct Actual Late Time', 'rounded-minutes': 'Apply Grace Period, Deduct Remaining Time', 'fixed-amount': 'Round Late Time to 30 Minutes', none: 'No Deduction for Allowed Late Time' },
    earlyLeaveCalculation: { 'Actual-Time': 'Deduct Actual Early Leave Time', 'after-Grace': 'Deduct After Grace Period', 'round-policy': 'Round According to Company Policy', ignore: 'No Deduction for Permitted Early Leave' },
    amountRounding: { none: 'No rounding', 'nearest-0.05': 'Nearest SAR 0.05', 'nearest-0.50': 'Nearest SAR 0.50', 'nearest-1': 'Nearest SAR 1.00', 'up-1': 'Always round up to SAR 1.00' }
  };
  function getDefaults() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      if (saved.overtimeAllowed === undefined && saved.overtimeCalculation) saved.overtimeAllowed = saved.overtimeCalculation !== 'none';
      return Object.assign({}, defaults, saved);
    }
    catch (_) { return Object.assign({}, defaults); }
  }
  function saveDefaults(policy) {
    const value = Object.assign({}, defaults, policy);
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('tamam:payroll-policy-updated', { detail: value }));
    return value;
  }
  function populateCycleSelect(select) {
    if (!select) return;
    let cycles = [];
    try { cycles = JSON.parse(localStorage.getItem('tamamFlexPayrollCycles') || '[]'); } catch (_) { cycles = []; }
    const existing = new Set([...select.options].map((option) => option.value));
    (Array.isArray(cycles) ? cycles : []).forEach((cycle) => {
      if (!cycle?.name || existing.has(cycle.name)) return;
      select.add(new Option(cycle.name, cycle.name));
      existing.add(cycle.name);
    });
  }
  function readForm(root, prefix) {
    const policy = {};
    Object.keys(defaults).forEach((name) => {
      const field = root.querySelector(`[name="${name}"], #${prefix || ''}${name.charAt(0).toUpperCase() + name.slice(1)}`);
      if (field) policy[name] = field.type === 'checkbox' ? field.checked : field.type === 'number' ? Number(field.value) : field.value;
    });
    return policy;
  }
  function fillForm(root, policy) {
    Object.entries(Object.assign({}, defaults, policy)).forEach(([name, value]) => {
      const field = root.querySelector(`[name="${name}"]`);
      if (field) {
        if (field.type === 'checkbox') field.checked = Boolean(value);
        else field.value = value;
      }
    });
  }
  function describe(policy) {
    const value = Object.assign({}, defaults, policy);
    return {
      absence: labels.absenceDeduction[value.absenceDeduction] || value.absenceDeduction,
      lateness: labels.latenessCalculation[value.latenessCalculation] || value.latenessCalculation,
      earlyLeave: labels.earlyLeaveCalculation[value.earlyLeaveCalculation] || value.earlyLeaveCalculation,
      overtime: value.overtimeAllowed ? `Allowed after ${Number(value.minimumOtMinutes)} minutes` : 'Not allowed',
      payrollCycle: value.payrollCycle,
      overtimeRates: value.overtimeAllowed ? `${Number(value.regularDayOt).toFixed(2)}× regular · ${Number(value.restDayOt).toFixed(2)}× rest · ${Number(value.holidayOt).toFixed(2)}× holiday` : 'Not applicable',
      rounding: labels.amountRounding[value.amountRounding] || value.amountRounding
    };
  }
  window.PayrollPolicyStore = { getDefaults, saveDefaults, readForm, fillForm, describe, populateCycleSelect };
})(window);
