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
  // Replace these shared project assets with the selected task's backend attachments when available.
  const attachments = [{ src: 'assets/images/tasks/image%201.png', label: 'Task image 1' }, { src: 'assets/images/tasks/image%202.png', label: 'Task image 2' }, { src: 'assets/images/tasks/image%203.png', label: 'Task image 3' }, { src: 'assets/images/tasks/image%204.png', label: 'Task image 4' }];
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
    row.lastElementChild.insertAdjacentHTML('beforebegin', `<td><div class="task-image-stack" aria-label="4 task images">${attachments.slice(0, 2).map((image, imageIndex) => `<button class="task-photo" type="button" data-image-index="${imageIndex}" aria-label="Open ${image.label}"><img src="${image.src}" alt=""></button>`).join('')}<button class="task-photo-count" type="button" data-image-index="2" aria-label="Open more task images">+2</button></div></td>`);
    const actionButton = row.querySelector('.dots');
    const taskName = row.querySelector('.task-name').textContent.trim();
    const menu = document.createElement('div');
    menu.className = 'task-action-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', `${taskName} actions`);
    menu.dataset.taskName = taskName;
    menu.hidden = true;
    menu.innerHTML = `<a class="task-action-item" role="menuitem" href="task-details.html"><i class="fa-regular fa-folder-open"></i><span>Task details</span></a><button class="task-action-item" role="menuitem" type="button" data-task-images><i class="fa-regular fa-images"></i><span>View task images</span></button>`;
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
  let galleryIndex = 0, galleryTrigger = null;
  const galleryImage = document.querySelector('#taskGalleryImage'), galleryCaption = document.querySelector('#taskGalleryCaption');
  const showImage = () => { const image = attachments[galleryIndex]; galleryImage.src = image.src; galleryImage.alt = image.label; galleryCaption.textContent = `${image.label} · ${galleryIndex + 1} / ${attachments.length}`; };
  const closeGallery = () => { gallery.hidden = true; document.body.classList.remove('gallery-open'); galleryTrigger?.focus(); galleryTrigger = null; };
  const openGallery = (taskName, trigger, index = 0) => {
    galleryTitle.textContent = `${taskName} — task images`;
    galleryTrigger = trigger; galleryIndex = index; showImage();
    gallery.hidden = false;
    document.body.classList.add('gallery-open');
    gallery.querySelector('[data-gallery-close]').focus();
  };
  gallery.querySelector('[data-gallery-prev]').addEventListener('click', () => { galleryIndex = (galleryIndex - 1 + attachments.length) % attachments.length; showImage(); });
  gallery.querySelector('[data-gallery-next]').addEventListener('click', () => { galleryIndex = (galleryIndex + 1) % attachments.length; showImage(); });
  const attachmentGrid = document.querySelector('#taskAttachmentGrid');
  attachments.forEach((image, index) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'task-attachment'; button.innerHTML = `<img src="${image.src}" alt=""><span>${image.label}</span>`; button.addEventListener('click', () => openGallery('Concrete works', button, index)); attachmentGrid.append(button); });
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
    openGallery(taskName, trigger, Number(trigger.dataset.imageIndex) || 0);
  });
  gallery.addEventListener('click', (event) => { if (event.target === gallery || event.target.closest('[data-gallery-close]')) closeGallery(); });
  document.addEventListener('keydown', (event) => { if (gallery.hidden) return; if (event.key === 'Escape') closeGallery(); else if (event.key === 'ArrowLeft') gallery.querySelector('[data-gallery-prev]').click(); else if (event.key === 'ArrowRight') gallery.querySelector('[data-gallery-next]').click(); else if (event.key === 'Tab') { const controls = [...gallery.querySelectorAll('button')]; const first = controls[0], last = controls[controls.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } });
  const search = document.querySelector('#taskSearch');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const result = document.querySelector('#taskResultCount');
  const exampleSubtasks = {
    'Hang Curtains': [{ name: 'Prepare curtain rails', progress: 100, status: 'Completed', planned: ['08:00', '08:45'], actual: ['08:05', '08:50'] }, { name: 'Install curtains', progress: 100, status: 'Completed', planned: ['08:45', '10:00'], actual: ['08:50', '10:45'] }],
    'Install Barriers': [{ name: 'Position barriers', progress: 100, status: 'Completed', planned: ['08:00', '09:30'], actual: ['09:15', '10:15'] }, { name: 'Secure barriers', progress: 30, status: 'In progress', planned: ['09:30', '11:00'], actual: ['10:15', '—'] }]
  };
  rows.forEach(row => {
    const name = row.querySelector('.task-name').textContent.trim();
    const subtasks = exampleSubtasks[name];
    if (!subtasks) return;
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'task-subtask-toggle'; toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', `Show subtasks for ${name}`);
    toggle.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
    row.querySelector('.task-label').prepend(toggle);
    row._subtasks = subtasks.map((subtask, index) => {
      const child = row.cloneNode(true);
      child.classList.add('task-subtask-row'); child.hidden = true;
      child.querySelector('.task-subtask-toggle')?.remove();
      child.querySelector('.task-no').textContent = `${row.querySelector('.task-no').textContent.trim()}.${index + 1}`;
      child.querySelector('.task-name').textContent = subtask.name;
      const cells = child.querySelectorAll(':scope > td');
      [subtask.planned, subtask.actual].forEach((times, i) => { cells[6 + i].innerHTML = `<span>Start <b>${times[0]}</b></span><span>End <b>${times[1]}</b></span>`; });
      cells[8].textContent = '—';
      cells[9].innerHTML = `<div class="progress-wrap"><span class="progress-value">${subtask.progress}%</span><div class="task-progress"><span class="${subtask.progress === 100 ? 'done' : ''}" style="width:${subtask.progress}%"></span></div></div>`;
      cells[10].innerHTML = `<span class="status-badge ${subtask.status === 'Completed' ? 'status-completed' : 'status-progress'}">${subtask.status}</span>`;
      cells[11].textContent = '—'; cells[12].textContent = '—';
      return child;
    });
    let anchor = row;
    row._subtasks.forEach(child => { anchor.after(child); anchor = child; });
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', `${open ? 'Hide' : 'Show'} subtasks for ${name}`);
      row._subtasks.forEach(child => { child.hidden = !open || row.hidden; });
    });
  });
  const update = () => {
    const term = search.value.trim().toLowerCase();
    let count = 0;
    rows.forEach((row) => {
      const matchesText = row.textContent.toLowerCase().includes(term);
      const matchesFilters = filters.every((filter) => !filter.value || row.dataset[filter.dataset.filter] === filter.value);
      row.hidden = !(matchesText && matchesFilters) || count >= 5;
      if (!row.hidden) count += 1;
      if (row._subtasks) row._subtasks.forEach(child => { child.hidden = row.hidden || row.querySelector('.task-subtask-toggle').getAttribute('aria-expanded') !== 'true'; });
    });
    result.textContent = `Showing ${count} of ${rows.length} tasks`;
  };
  search.addEventListener('input', update);
  filters.forEach((filter) => filter.addEventListener('change', update));
  document.querySelector('#clearTaskFilters')?.addEventListener('click', () => {
    search.value = '';
    filters.forEach(filter => { filter.value = ''; });
    update();
  });
  update();
});
