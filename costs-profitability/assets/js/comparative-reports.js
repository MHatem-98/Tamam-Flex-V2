const reportActionStatus = document.getElementById('reportActionStatus');
const comparativeAiResponse = document.getElementById('comparativeAiResponse');

document.getElementById('reportFilters').addEventListener('submit', (event) => {
    event.preventDefault();
    const reportType = document.getElementById('reportType').value;
    const reportPeriod = document.getElementById('reportPeriod').value;
    const reportProject = document.getElementById('reportProject').value;
    reportActionStatus.textContent = `Preview only: ${reportType} for ${reportProject} in ${reportPeriod} selected; sample totals remain unchanged.`;
    reportActionStatus.hidden = false;
});

document.querySelectorAll('.report-category').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.report-category').forEach((tab) => {
            tab.classList.remove('is-active');
            tab.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('is-active');
        button.setAttribute('aria-pressed', 'true');
        reportActionStatus.textContent = `Preview only: ${button.dataset.reportCategory} report selected.`;
        reportActionStatus.hidden = false;
    });
});

document.getElementById('saveReportTemplate').addEventListener('click', () => {
    reportActionStatus.textContent = 'Preview only: report templates are not saved in this static screen.';
    reportActionStatus.hidden = false;
});

document.getElementById('exportReport').addEventListener('click', () => {
    reportActionStatus.textContent = 'Preview only: Excel and PDF export are not connected in this static screen.';
    reportActionStatus.hidden = false;
});

document.querySelectorAll('[data-ai-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
        comparativeAiResponse.textContent = button.dataset.aiPrompt === 'variance'
            ? 'Al Yasmeen is forecast SAR 8,000 over budget. Riyadh Exhibition and Office Building Maintenance are each forecast SAR 1,000 under budget.'
            : 'Riyadh Exhibition has the highest forecast profit at SAR 21,000.';
        comparativeAiResponse.hidden = false;
    });
});

document.getElementById('comparativeQuestionForm').addEventListener('submit', (event) => {
    event.preventDefault();
    comparativeAiResponse.textContent = 'Sample report answer: Air conditioning installation - Al Yasmeen has the only projected budget overrun, at SAR 8,000.';
    comparativeAiResponse.hidden = false;
});
