(function () {
  "use strict";
  const groups = [
    { id: "GRP-001", name: "Riyadh Exhibition Team", description: "Installations and event support", supervisor: "Khalid Al Qahtani", location: "Riyadh", site: "Riyadh Front Exhibition Center", start: "10 Aug 2026", end: "31 Dec 2026", workers: 42, status: "Active", schedule: "Exhibition Team Schedule · Fixed", attendance: "TEMP-ATT-01 · Standard attendance", payroll: "PAY-POL-01 · Flexible payroll", contract: "Daily flexible contract" },
    { id: "GRP-002", name: "Warehouse Team", description: "Loading, sorting, and inventory", supervisor: "Fahad Al Dosari", location: "Dammam", site: "Dammam Logistics Hub", start: "28 Jul 2026", end: "28 Jan 2027", workers: 36, status: "Active", schedule: "Warehouse Rotation · Fixed", attendance: "OPS-ATT-02 · Shift attendance", payroll: "PAY-POL-03 · Weekly payroll", contract: "Weekly warehouse contract" },
    { id: "GRP-003", name: "Events Team", description: "Event operations and guest services", supervisor: "Noura Al Otaibi", location: "Jeddah", site: "Jeddah Superdome", start: "15 Sep 2026", end: "15 Oct 2026", workers: 18, status: "Starting soon", schedule: "Event Support · Flexible", attendance: "TEMP-ATT-03 · Event attendance", payroll: "PAY-POL-01 · Flexible payroll", contract: "Hourly event contract" },
    { id: "GRP-004", name: "Festival Support Crew", description: "Guest entry and venue support", supervisor: "Not assigned", location: "Riyadh", site: "King Abdullah Park", start: "01 Nov 2026", end: "30 Nov 2026", workers: 0, status: "Draft", schedule: "Not assigned", attendance: "TEMP-ATT-01 · Standard attendance", payroll: "PAY-POL-01 · Flexible payroll", contract: "Daily flexible contract" },
  ];
  const workersByGroup = {
    "GRP-001": ["Ahmed Ali", "Mohammed Khalid", "Khalid Ibrahim", "Ali Mahmoud", "Al-Sharif Samer"],
    "GRP-002": ["Yasser Al Mutairi", "Ali Al Shahri", "Omar Hassan", "Faisal Nasser", "Saad Al Dossari"],
    "GRP-003": ["Sara Mohammed", "Reem Khalid", "Hind Abdullah", "Mona Salem", "Noura Adel"],
    "GRP-004": [],
  };
  const attendancePeriodByGroup = {
    "GRP-001": { cycle: "Every 10 Days", firstPeriodDate: "2026-08-15", endDate: "2026-12-31", days: 10, attendanceClosingTime: "12:00", payrollClosureTime: "08:00" },
    "GRP-002": { cycle: "Weekly", firstPeriodDate: "2026-07-28", endDate: "2027-01-28", days: 7, attendanceClosingTime: "18:00", payrollClosureTime: "08:30" },
    "GRP-003": { cycle: "Every 10 Days", firstPeriodDate: "2026-09-15", endDate: "2026-10-15", days: 10, attendanceClosingTime: "23:00", payrollClosureTime: "09:00" },
    "GRP-004": { cycle: "Monthly", firstPeriodDate: "2026-11-01", endDate: "2026-11-30", days: 30, attendanceClosingTime: "20:00", payrollClosureTime: "08:00" },
  };
  const body = document.getElementById("groupsTableBody"), search = document.getElementById("groupSearch"), status = document.getElementById("groupStatusFilter"), locationFilter = document.getElementById("locationFilter"), periodsBody = document.getElementById("detailAttendancePeriodsBody"), workersBody = document.getElementById("detailGroupWorkersBody");
  if (!body || !periodsBody || !workersBody) return;
  let selectedGroup = groups[0];
  const groupBadge = (value) => value === "Active" ? "badge-light-success" : value === "Draft" ? "badge-light-secondary" : "badge-light-warning";
  const periodBadge = (value) => value === "Closed" ? "badge-light-success" : value === "Payroll transfer" ? "badge-light-warning" : value === "Open" ? "badge-light-success" : value === "Final upcoming" ? "badge-light-secondary" : "badge-light-primary";
  const actionButton = (icon, label, action, extra = "") => `<button class="group-row-action ${extra}" type="button" data-action="${action}" title="${label}" aria-label="${label}"><i class="${icon}"></i><span>${label}</span></button>`;
  const dateValue = (value) => new Date(`${value}T00:00:00`);
  const formatDate = (value) => [String(value.getDate()).padStart(2, "0"), String(value.getMonth() + 1).padStart(2, "0"), value.getFullYear()].join("/");
  const nextDayAt = (value, time) => { const next = new Date(value); next.setDate(next.getDate() + 1); return `${formatDate(next)} ${time}`; };
  function groupPeriods(group) {
    if (group.status === "Draft") return [];
    const setup = attendancePeriodByGroup[group.id];
    if (!setup?.firstPeriodDate || !setup?.days) return [];
    const contractEnd = dateValue(setup.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const periods = [];
    let cursor = dateValue(setup.firstPeriodDate);
    while (cursor <= contractEnd && periods.length < 100) {
      const periodStart = new Date(cursor);
      const calculatedEnd = new Date(periodStart);
      calculatedEnd.setDate(calculatedEnd.getDate() + Number(setup.days) - 1);
      const periodEnd = calculatedEnd > contractEnd ? new Date(contractEnd) : calculatedEnd;
      periods.push({ number: periods.length + 1, from: formatDate(periodStart), to: formatDate(periodEnd), days: Math.floor((periodEnd - periodStart) / 86400000) + 1, attendanceClosing: nextDayAt(periodEnd, setup.attendanceClosingTime), payrollClosure: nextDayAt(periodEnd, setup.payrollClosureTime), startDate: periodStart, endDate: periodEnd, status: periodStart <= today && today <= periodEnd ? "Open" : periodEnd < today ? "Closed" : "Upcoming" });
      cursor = new Date(periodEnd);
      cursor.setDate(cursor.getDate() + 1);
    }
    const openIndex = periods.findIndex((period) => period.status === "Open");
    const transferIndex = openIndex > 0 ? openIndex - 1 : periods.map((period) => period.status).lastIndexOf("Closed");
    if (transferIndex >= 0) periods[transferIndex].status = "Payroll transfer";
    if (periods.length && periods.at(-1).status === "Upcoming") periods.at(-1).status = "Final upcoming";
    return periods;
  }
  function groupWorkers(group) {
    if (!group.workers) return [];
    return (workersByGroup[group.id] || []).map((name, index) => ({ id: `${group.id}-W${index + 1}`, name, from: group.id === "GRP-002" ? "28/07/2026" : group.id === "GRP-003" ? "15/09/2026" : index ? "18/08/2026" : "15/08/2026", to: group.id === "GRP-003" ? "15/10/2026" : "30/09/2026", method: group.id === "GRP-002" ? "Weekly" : index === 2 ? "Every 10 days (fixed)" : "Daily", rate: group.id === "GRP-002" ? `SAR ${1750 + index * 50} / week` : group.id === "GRP-003" ? `SAR ${32 + index * 2} / hour` : index === 2 ? "SAR 2,500 / 10 days" : `SAR ${300 - index * 10} / day`, cycle: group.id === "GRP-002" ? "Weekly" : group.id === "GRP-003" ? "Every 10 Days" : "Every 10 Days", source: index === 2 || index === 3 ? "Custom" : "From group", status: group.status === "Starting soon" ? "Scheduled" : "Active" }));
  }
  function renderPeriods(group) {
    const periods = groupPeriods(group);
    document.getElementById("detailPeriodCount").textContent = `${periods.length} periods`;
    document.getElementById("periodsTabCount").textContent = periods.length;
    periodsBody.innerHTML = periods.map((period) => `<tr><td><strong>${period.number}</strong></td><td>${period.from}</td><td>${period.to}</td><td>${period.days}</td><td>${period.attendanceClosing}</td><td>${period.payrollClosure}</td><td><span class="badge ${periodBadge(period.status)}">${period.status}</span></td><td><div class="group-row-actions">${actionButton("fa-regular fa-eye", "View", "view-period")}${period.status === "Open" ? actionButton("fa-regular fa-calendar-check", "Close period", "close-period") : period.status === "Payroll transfer" ? actionButton("fa-solid fa-arrow-up-from-bracket", "Transfer payroll", "transfer-payroll") : ""}</div></td></tr>`).join("") || '<tr><td colspan="8" class="text-center text-muted py-4">No attendance periods are available for this group.</td></tr>';
  }
  function renderWorkers(group) {
    const workers = groupWorkers(group);
    document.getElementById("detailWorkerCount").textContent = `${workers.length} of ${group.workers}`;
    document.getElementById("workersTabCount").textContent = group.workers;
    workersBody.innerHTML = workers.map((worker, index) => `<tr><td>${index + 1}</td><td><strong>${worker.name}</strong><small>${worker.id}</small></td><td>${worker.from}</td><td>${worker.to}</td><td>${worker.method}</td><td>${worker.rate}</td><td>${worker.cycle}</td><td><span class="badge ${worker.source === "Custom" ? "badge-light-warning" : "badge-light-secondary"}">${worker.source}</span></td><td><span class="badge ${worker.status === "Active" ? "badge-light-success" : "badge-light-warning"}">${worker.status}</span></td><td><div class="group-row-actions icon-only">${actionButton("fa-regular fa-eye", "View", "view-worker")}${actionButton("fa-regular fa-pen-to-square", "Edit", "edit-worker")}${actionButton("fa-solid fa-ellipsis-vertical", "More", "worker-menu")}</div></td></tr>`).join("") || '<tr><td colspan="10" class="text-center text-muted py-4">No workers are assigned to this group.</td></tr>';
  }
  function show(group) {
    selectedGroup = group;
    document.querySelectorAll(".group-table tbody tr").forEach((row) => row.classList.toggle("is-selected", row.dataset.id === group.id));
    const values = { detailGroupName: group.name, detailGroupId: group.id, detailGroupPeriod: `${group.start} — ${group.end}`, detailWorkers: `${group.workers} workers`, detailDescription: group.description, detailSupervisor: group.supervisor, detailLocation: group.location, detailSite: group.site, detailSchedule: group.schedule, detailAttendance: group.attendance, detailPayroll: group.payroll, detailContract: group.contract };
    Object.entries(values).forEach(([id, value]) => { document.getElementById(id).textContent = value; });
    document.getElementById("detailGroupStatus").innerHTML = `<span class="badge ${groupBadge(group.status)}">${group.status}</span>`;
    renderPeriods(group); renderWorkers(group);
    window.dispatchEvent(new CustomEvent("tamam:group-selected", { detail: { group } }));
  }
  function render() {
    document.getElementById("metricGroups").textContent = groups.length;
    document.getElementById("metricWorkers").textContent = groups.reduce((sum, group) => sum + group.workers, 0);
    document.getElementById("metricActive").textContent = groups.filter((group) => group.status === "Active").length;
    document.getElementById("metricUpcoming").textContent = groups.filter((group) => group.status === "Starting soon").length;
    document.getElementById("metricDraft").textContent = groups.filter((group) => group.status === "Draft").length;
    const query = search.value.toLowerCase();
    const list = groups.filter((group) => (!query || Object.values(group).join(" ").toLowerCase().includes(query)) && (!status.value || group.status === status.value) && (!locationFilter.value || group.location === locationFilter.value));
    body.innerHTML = list.map((group) => `<tr tabindex="0" data-id="${group.id}"><td><strong>${group.name}</strong><small class="d-block text-muted">${group.id}</small></td><td><strong>${group.workers}</strong></td><td><span class="badge badge-light-primary">${group.site}</span></td><td>${group.start} – ${group.end}</td><td><span class="badge badge-light-primary"><i class="fa-regular fa-calendar me-1"></i>${group.schedule}</span></td><td><span class="badge ${groupBadge(group.status)}">${group.status}</span></td><td><i class="fa-solid fa-chevron-down text-muted"></i></td></tr>`).join("") || '<tr><td colspan="7" class="text-center text-muted py-5">No groups match these filters.</td></tr>';
    document.getElementById("groupCount").textContent = `Showing ${list.length} of ${groups.length} groups`;
    body.querySelectorAll("[data-id]").forEach((row) => { const open = () => show(groups.find((group) => group.id === row.dataset.id)); row.addEventListener("click", open); row.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } }); });
    if (list.length) show(list.includes(selectedGroup) ? selectedGroup : list[0]);
  }
  [search, status, locationFilter].forEach((field) => field.addEventListener(field === search ? "input" : "change", render));
  const tabButtons = [...document.querySelectorAll("[data-group-tab]")], tabPanes = [...document.querySelectorAll("[data-group-pane]")];
  tabButtons.forEach((button) => button.addEventListener("click", () => {
    tabButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    tabPanes.forEach((pane) => { const active = pane.dataset.groupPane === button.dataset.groupTab; pane.hidden = !active; pane.classList.toggle("is-active", active); });
  }));
  document.querySelector(".group-details-card").addEventListener("click", (event) => { const action = event.target.closest("[data-action]"); if (action) alert(`${action.title} · ${selectedGroup.name}`); });
  document.getElementById("addGroupWorker").addEventListener("click", () => { location.href = "add-group.html"; });
  document.getElementById("exportGroupWorkers").addEventListener("click", () => {
    const rows = groupWorkers(selectedGroup), csv = ["Worker,From,To,Payment method,Last rate,Payroll cycle,Cycle source,Status", ...rows.map((worker) => [worker.name, worker.from, worker.to, worker.method, worker.rate, worker.cycle, worker.source, worker.status].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))].join("\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = `${selectedGroup.id}-workers.csv`; link.click(); URL.revokeObjectURL(link.href);
  });
  render();
}());
