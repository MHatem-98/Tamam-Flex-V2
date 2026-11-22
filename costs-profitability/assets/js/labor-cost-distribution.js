document.getElementById('reviewLaborRecommendation').addEventListener('click', () => {
    const response = document.getElementById('laborAiResponse');
    response.textContent = 'Review the 1:30 travel period and 1:00 team wait. The SAR 400 wage is distributed across the 5:30 of approved task execution time.';
    response.hidden = false;
});

document.getElementById('approveLaborDistribution').addEventListener('click', () => {
    const status = document.getElementById('laborApprovalStatus');
    status.textContent = 'Preview only: this distribution has not been approved or saved to a live record.';
    status.hidden = false;
});
