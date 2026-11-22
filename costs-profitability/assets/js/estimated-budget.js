const taskToggle = document.querySelector('.task-expand-toggle');
const taskSubtasks = document.querySelectorAll('.budget-subtask-row');

taskToggle.addEventListener('click', () => {
    const expanded = taskToggle.getAttribute('aria-expanded') !== 'true';
    taskSubtasks.forEach((row) => {
        row.hidden = !expanded;
    });
    taskToggle.setAttribute('aria-expanded', String(expanded));
    taskToggle.setAttribute('aria-label', `${expanded ? 'Collapse' : 'Expand'} subtasks for T-01`);
    taskToggle.querySelector('i').className = expanded
        ? 'fa-solid fa-chevron-down'
        : 'fa-solid fa-chevron-right';
});

document.querySelectorAll('.estimate-row-action').forEach((button) => {
    button.addEventListener('click', () => {
        const status = document.getElementById('budgetActionStatus');
        const action = button.dataset.action === 'view' ? 'Viewing' : 'Editing';
        status.textContent = `Preview only: ${action.toLowerCase()} ${button.dataset.task} is not connected to a live estimate.`;
        status.hidden = false;
    });
});

document.getElementById('addEstimateItem').addEventListener('click', () => {
    const status = document.getElementById('budgetActionStatus');
    status.textContent = 'Preview only: additional estimate items are not saved to a project.';
    status.hidden = false;
});

document.getElementById('compareSimilarProjects').addEventListener('click', () => {
    const response = document.getElementById('budgetComparisonResponse');
    response.textContent = 'Sample comparison only: connect approved project records to review similar budget items.';
    response.hidden = false;
});

document.getElementById('saveEstimatedBudget').addEventListener('click', () => {
    const status = document.getElementById('budgetFooterStatus');
    status.textContent = 'Preview only: this estimated budget is not saved to a live project record.';
    status.hidden = false;
});

document.getElementById('submitBudgetForApproval').addEventListener('click', () => {
    const status = document.getElementById('budgetFooterStatus');
    status.textContent = 'Preview only: the budget has not been submitted for approval.';
    status.hidden = false;
});
