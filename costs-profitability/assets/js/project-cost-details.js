document.getElementById('projectReviewButton').addEventListener('click', () => {
    const status = document.getElementById('projectDetailsStatus');
    status.textContent = 'Preview only: review the SAR 8,000 forecast overrun across tasks T-01 and T-02.';
    status.hidden = false;
});

document.getElementById('viewProjectDocuments').addEventListener('click', () => {
    const status = document.getElementById('projectDetailsStatus');
    status.textContent = 'Preview only: project documents are not connected in this static screen.';
    status.hidden = false;
});

document.getElementById('exportProfitabilityReport').addEventListener('click', () => {
    const status = document.getElementById('projectDetailsStatus');
    status.textContent = 'Preview only: profitability report export is not connected in this static screen.';
    status.hidden = false;
});
