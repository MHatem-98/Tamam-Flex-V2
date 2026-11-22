(function () {
  const form = document.querySelector('.settings-page form');
  const card = document.querySelector('.payroll-settings-card');
  if (!form || !card || !window.PayrollPolicyStore) return;
  PayrollPolicyStore.populateCycleSelect(card.querySelector('[name="payrollCycle"]'));
  PayrollPolicyStore.fillForm(card, PayrollPolicyStore.getDefaults());
  const overtimeAllowed = card.querySelector('[name="overtimeAllowed"]');
  const overtimeFields = document.getElementById('settingsOvertimeFields');
  function updateOvertimeVisibility() {
    if (!overtimeAllowed || !overtimeFields) return;
    overtimeFields.hidden = !overtimeAllowed.checked;
    overtimeFields.querySelectorAll('input, select').forEach((field) => { field.disabled = !overtimeAllowed.checked; });
  }
  overtimeAllowed?.addEventListener('change', updateOvertimeVisibility);
  updateOvertimeVisibility();
  function save() {
    PayrollPolicyStore.saveDefaults(PayrollPolicyStore.readForm(card));
    const message = document.createElement('div');
    message.className = 'alert alert-success position-fixed bottom-0 end-0 m-4 shadow-sm';
    message.innerHTML = '<i class="fa-regular fa-circle-check me-2"></i>Payroll policy defaults saved.';
    document.body.appendChild(message);
    setTimeout(() => message.remove(), 2200);
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); save(); });
  [...form.querySelectorAll('button[type="button"]')].find((button) => button.textContent.trim() === 'Save')?.addEventListener('click', save);
})();
