(function () {
  const payrollPane = document.getElementById('groupPayrollRulesPane');
  if (!payrollPane || !window.PayrollPolicyStore) return;
  payrollPane.innerHTML = '<div class="detail-section group-payroll-details"><h5><i class="fa-solid fa-money-check-dollar"></i>Effective payroll rules <span class="badge badge-light-primary ms-auto" id="detailPayrollSource">Settings default</span></h5><dl class="detail-list payroll-rule-detail-list"><div><dt>Absence deduction</dt><dd id="detailAbsenceRule"></dd></div><div><dt>Lateness calculation</dt><dd id="detailLatenessRule"></dd></div><div><dt>Early leave calculation</dt><dd id="detailEarlyStartRule"></dd></div><div><dt>Overtime calculation</dt><dd id="detailOvertimeRule"></dd></div><div><dt>Overtime rates</dt><dd id="detailOvertimeRates"></dd></div><div><dt>Payroll cycle</dt><dd id="detailPayrollCycleRule"></dd></div><div><dt>Amount rounding</dt><dd id="detailRoundingRule"></dd></div></dl></div>';
  const overrides = {
    'GRP-002': { absenceDeduction: 'scheduled-hours', latenessCalculation: 'rounded-minutes', overtimeAllowed: true, minimumOtMinutes: 45, regularDayOt: 1.5, restDayOt: 1.75, holidayOt: 2.25, payrollCycle: 'Weekly', amountRounding: 'nearest-0.50' },
    'GRP-003': { absenceDeduction: 'actual-hours', latenessCalculation: 'none', overtimeAllowed: true, minimumOtMinutes: 60, regularDayOt: 1.25, restDayOt: 1.5, holidayOt: 2, payrollCycle: 'Every 10 Days', amountRounding: 'nearest-1' },
    'GRP-004': { overtimeAllowed: false, payrollCycle: 'Monthly', amountRounding: 'none' }
  };
  function renderPolicy(groupId) {
    const custom = overrides[groupId];
    const description = PayrollPolicyStore.describe(Object.assign({}, PayrollPolicyStore.getDefaults(), custom || {}));
    const source = document.getElementById('detailPayrollSource');
    source.textContent = custom ? 'Group override' : 'Settings default';
    source.className = `badge ${custom ? 'badge-light-warning' : 'badge-light-primary'} ms-auto`;
    const values = {
      detailAbsenceRule: description.absence,
      detailLatenessRule: description.lateness,
      detailEarlyStartRule: description.earlyLeave,
      detailOvertimeRule: description.overtime,
      detailOvertimeRates: description.overtimeRates,
      detailPayrollCycleRule: description.payrollCycle,
      detailRoundingRule: description.rounding
    };
    Object.entries(values).forEach(([id, value]) => document.getElementById(id).textContent = value);
  }
  window.addEventListener('tamam:group-selected', (event) => renderPolicy(event.detail.group.id));
  window.addEventListener('tamam:payroll-policy-updated', () => renderPolicy(document.getElementById('detailGroupId').textContent));
  renderPolicy(document.getElementById('detailGroupId').textContent);
})();
