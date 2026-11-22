const contractTypeOptions = document.querySelectorAll('.contract-type-option');

contractTypeOptions.forEach((option) => {
    option.querySelector('input').addEventListener('change', () => {
        contractTypeOptions.forEach((item) => {
            const selected = item.querySelector('input').checked;
            item.classList.toggle('is-selected', selected);
            item.querySelector('i').className = selected
                ? 'fa-solid fa-circle-check'
                : 'fa-regular fa-circle';
        });
    });
});

document.getElementById('analyzePolicy').addEventListener('click', () => {
    const supervisionRate = document.getElementById('supervisionRate').value;
    const managementRate = document.getElementById('managementRate').value;
    const response = document.getElementById('policyAnalysisResponse');
    response.textContent = `Sample review: supervision is set to ${supervisionRate}% and management to ${managementRate}%. Compare these rates with approved project records before applying them.`;
    response.hidden = false;
});

document.getElementById('saveCostSettings').addEventListener('click', () => {
    const status = document.getElementById('costSettingsStatus');
    status.textContent = 'Preview only: cost settings are not connected to a live project record.';
    status.hidden = false;
});

