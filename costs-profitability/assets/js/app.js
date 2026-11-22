const overrunDetailsButton = document.getElementById('showOverrunDetails');
const overrunDetails = document.getElementById('overrunDetails');

overrunDetailsButton.addEventListener('click', () => {
    const expanded = overrunDetailsButton.getAttribute('aria-expanded') !== 'true';
    overrunDetails.hidden = !expanded;
    overrunDetailsButton.setAttribute('aria-expanded', String(expanded));
});

document.getElementById('assistantQuestionForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const question = document.getElementById('assistantQuestion').value.trim();
    const response = document.getElementById('assistantResponse');
    response.textContent = question
        ? 'This dashboard uses sample data. Connect a cost data source for live assistant answers.'
        : 'Enter a project cost question first.';
    response.hidden = false;
});
