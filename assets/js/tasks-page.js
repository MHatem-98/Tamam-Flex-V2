document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('#tasksTableBody .time-cell').forEach((cell) => {
    if (cell.querySelector('span')) return;
    const start = cell.querySelector('b')?.textContent.trim() || '—';
    const end = [...cell.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent.trim()).join('') || '—';
    const fullDate = (value) => value === '—' ? value : value.replace(/^10\/10\s/, '10/10/2026 ');
    cell.innerHTML = `<span>Start <b>${fullDate(start)}</b></span><span>End <b>${fullDate(end)}</b></span>`;
  });
  const rows = [...document.querySelectorAll('#tasksTableBody tr')];
  const minutesFromTime = (value) => {
    const match = value.match(/(\d{2}):(\d{2})$/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };
  const imageIcons = ['fa-sign-hanging', 'fa-screwdriver-wrench', 'fa-cube', 'fa-broom-ball', 'fa-truck', 'fa-lightbulb', 'fa-display', 'fa-truck-ramp-box', 'fa-clipboard', 'fa-trash-can'];
  rows.forEach((row, index) => {
    const cells = row.querySelectorAll(':scope > td');
    const planned = [...cells[6].querySelectorAll('b')].map((item) => minutesFromTime(item.textContent));
    const actual = [...cells[7].querySelectorAll('b')].map((item) => minutesFromTime(item.textContent));
    let variance = '<span class="variance variance-pending">-</span>';
    if (planned.every((item) => item !== null) && actual.every((item) => item !== null)) {
      const difference = (actual[1] - actual[0]) - (planned[1] - planned[0]);
      const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';
      const state = difference > 0 ? 'variance-late' : 'variance-early';
      variance = `<span class="variance ${state}">${sign}${Math.abs(difference)} min</span>`;
    }
    cells[7].insertAdjacentHTML('afterend', `<td>${variance}</td>`);
    row.lastElementChild.insertAdjacentHTML('beforebegin', `<td><div class="task-image-stack" aria-label="${index % 3 + 1} task images"><button class="task-photo photo-${index % 4}" type="button" aria-label="Open task images"><i class="fa-solid ${imageIcons[index]}"></i></button><button class="task-photo photo-${(index + 1) % 4}" type="button" aria-label="Open task images"><i class="fa-regular fa-image"></i></button><button class="task-photo-count" type="button" aria-label="Open task images">+${index % 3 + 1}</button></div></td>`);
    const actionButton = row.querySelector('.dots');
    const taskName = row.querySelector('.task-name').textContent.trim();
    const menu = document.createElement('div');
    menu.className = 'task-action-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', `${taskName} actions`);
    menu.dataset.taskName = taskName;
    menu.hidden = true;
    menu.innerHTML = `<a class="task-action-item" role="menuitem" href="project-details.html"><i class="fa-regular fa-folder-open"></i><span>Project details</span></a><button class="task-action-item" role="menuitem" type="button" data-task-images><i class="fa-regular fa-images"></i><span>View task images</span></button>`;
    actionButton.type = 'button';
    actionButton.setAttribute('aria-label', `Actions for ${taskName}`);
    actionButton.setAttribute('aria-haspopup', 'menu');
    actionButton.setAttribute('aria-expanded', 'false');
    actionButton.parentElement.classList.add('task-action-cell');
    actionButton.insertAdjacentElement('afterend', menu);
    actionButton._taskMenu = menu;
  });
  const gallery = document.querySelector('#taskGallery');
  const galleryTitle = document.querySelector('#taskGalleryTitle');
  const closeGallery = () => { gallery.hidden = true; document.body.classList.remove('gallery-open'); };
  const openGallery = (taskName, trigger) => {
    galleryTitle.textContent = `${taskName} — task images`;
    gallery.hidden = false;
    document.body.classList.add('gallery-open');
    gallery.querySelector('[data-gallery-close]').focus();
    if (trigger) trigger.blur();
  };
  const taskActionButtons = [...document.querySelectorAll('#tasksTableBody .dots')];
  const closeTaskMenus = () => {
    taskActionButtons.forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
      if (button._taskMenu) {
        button._taskMenu.hidden = true;
        button._taskMenu.remove();
      }
    });
  };
  const positionTaskMenu = (button, menu) => {
    const buttonRect = button.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const left = Math.max(8, Math.min(buttonRect.right - menuRect.width, window.innerWidth - menuRect.width - 8));
    const below = buttonRect.bottom + menuRect.height + 8 <= window.innerHeight;
    const top = below ? buttonRect.bottom + 4 : Math.max(8, buttonRect.top - menuRect.height - 4);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  };
  document.addEventListener('click', (event) => {
    const actionButton = event.target.closest('#tasksTableBody .dots');
    if (actionButton) {
      event.preventDefault();
      const menu = actionButton._taskMenu;
      const shouldOpen = actionButton.getAttribute('aria-expanded') !== 'true';
      closeTaskMenus();
      if (shouldOpen) {
        document.body.append(menu);
        menu.hidden = false;
        actionButton.setAttribute('aria-expanded', 'true');
        positionTaskMenu(actionButton, menu);
        menu.querySelector('[role="menuitem"]').focus();
      }
      return;
    }
    const menu = event.target.closest('.task-action-menu');
    if (menu) {
      const imageAction = event.target.closest('[data-task-images]');
      if (imageAction) openGallery(menu.dataset.taskName, imageAction);
      closeTaskMenus();
      return;
    }
    closeTaskMenus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openButton = taskActionButtons.find((button) => button.getAttribute('aria-expanded') === 'true');
    if (openButton) {
      closeTaskMenus();
      openButton.focus();
    }
  });
  window.addEventListener('resize', closeTaskMenus);
  window.addEventListener('scroll', closeTaskMenus, true);
  document.querySelector('#tasksTableBody').addEventListener('click', (event) => {
    const trigger = event.target.closest('.task-photo, .task-photo-count');
    if (!trigger) return;
    const taskName = trigger.closest('tr').querySelector('.task-name').textContent;
    openGallery(taskName, trigger);
  });
  gallery.addEventListener('click', (event) => { if (event.target === gallery || event.target.closest('[data-gallery-close]')) closeGallery(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !gallery.hidden) closeGallery(); });
  const search = document.querySelector('#taskSearch');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const result = document.querySelector('#taskResultCount');
  const update = () => {
    const term = search.value.trim().toLowerCase();
    let count = 0;
    rows.forEach((row) => {
      const matchesText = row.textContent.toLowerCase().includes(term);
      const matchesFilters = filters.every((filter) => !filter.value || row.dataset[filter.dataset.filter] === filter.value);
      row.hidden = !(matchesText && matchesFilters);
      if (!row.hidden) count += 1;
    });
    result.textContent = `Showing ${count} of ${rows.length} tasks`;
  };
  search.addEventListener('input', update);
  filters.forEach((filter) => filter.addEventListener('change', update));
});