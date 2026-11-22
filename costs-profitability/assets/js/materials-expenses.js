document.getElementById('addExpenseButton').addEventListener('click', () => {
    const status = document.getElementById('invoiceActionStatus');
    status.textContent = 'Preview only: an invoice or expense form would open here.';
    status.hidden = false;
});

document.querySelectorAll('.invoice-action').forEach((button) => {
    button.addEventListener('click', () => {
        const status = document.getElementById('invoiceActionStatus');
        document.getElementById('selectedInvoiceTitle').textContent =
            `Invoice Review - ${button.dataset.invoice}`;
        status.textContent = `Preview only: ${button.dataset.invoice} is ready for review.`;
        status.hidden = false;
    });
});

document.getElementById('editDistributionButton').addEventListener('click', () => {
    const status = document.getElementById('invoiceActionStatus');
    status.textContent = 'Preview only: distribution editing would open in an invoice allocation panel.';
    status.hidden = false;
});

document.getElementById('approveInvoiceButton').addEventListener('click', () => {
    const status = document.getElementById('invoiceActionStatus');
    status.textContent = 'Preview only: this invoice is not being committed to a live project.';
    status.hidden = false;
});

document.getElementById('reviewInvoiceButton').addEventListener('click', () => {
    const status = document.getElementById('materialsAiStatus');
    status.textContent = 'INV-154 is allocated by documented distance: 60% to Project A and 40% to Project B. Tax classification still needs review.';
    status.hidden = false;
});

document.getElementById('aiExtractButton').addEventListener('click', () => {
    const status = document.getElementById('materialsAiStatus');
    status.textContent = 'Extracted: Transport Company, INV-154, SAR 600, actual transport, 100 km total distance, and tax recorded separately pending accounting review.';
    status.hidden = false;
});

document.getElementById('saveMaterialsExpenses').addEventListener('click', () => {
    const status = document.getElementById('materialsFooterStatus');
    status.textContent = 'Preview only: materials and expenses are not saved to a live project.';
    status.hidden = false;
});
