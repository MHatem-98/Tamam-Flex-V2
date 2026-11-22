(function () {
  const form = document.getElementById('settingsWizardForm');
  if (!form) return;
  const row = form.querySelector(':scope > .row.g-3');
  const sections = [...row.children].filter((column) => column.querySelector(':scope > section'));
  const steps = [...form.querySelectorAll('[data-settings-step]')];
  const back = document.getElementById('settingsWizardBack');
  const next = document.getElementById('settingsWizardNext');
  const progress = document.getElementById('settingsWizardProgress');
  const actions = form.querySelector('.settings-actions');
  let current = 0;
  function validate() {
    const fields = [...sections[current].querySelectorAll('input, select, textarea')];
    let valid = true;
    fields.forEach((field) => { if (!field.checkValidity()) valid = false; });
    form.classList.toggle('was-validated', !valid);
    if (!valid) fields.find((field) => !field.checkValidity())?.focus();
    return valid;
  }
  function show(index) {
    current = Math.max(0, Math.min(index, sections.length - 1));
    sections.forEach((section, sectionIndex) => section.hidden = sectionIndex !== current);
    steps.forEach((step, stepIndex) => {
      step.classList.toggle('is-active', stepIndex === current);
      step.classList.toggle('is-complete', stepIndex < current);
    });
    back.style.visibility = current ? 'visible' : 'hidden';
    next.hidden = current === sections.length - 1;
    actions.hidden = current !== sections.length - 1;
    progress.textContent = `Step ${current + 1} of ${sections.length}`;
    window.scrollTo({ top: form.offsetTop - 90, behavior: 'smooth' });
  }
  next.addEventListener('click', () => {
    if (validate()) { form.classList.remove('was-validated'); show(current + 1); }
  });
  back.addEventListener('click', () => { form.classList.remove('was-validated'); show(current - 1); });
  steps.forEach((step, index) => step.addEventListener('click', () => {
    if (index < current) show(index);
    else if (index === current + 1 && validate()) show(index);
  }));
  form.classList.add('is-ready');
  show(0);
})();
