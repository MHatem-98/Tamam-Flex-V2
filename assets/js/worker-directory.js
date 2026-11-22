(function () {
  "use strict";

  const storageKey = "tamamFlexWorkers";
  const defaults = [
    { id: "W-0001", name: "Ahmed Mohammed Ali", nationalId: "2456789123", mobile: "0501234567", city: "Dammam", documents: "Complete", group: "Dammam Group", contract: "Monthly", status: "Assigned", payment: "Bank Transfer", nationality: "Saudi", contractStatus: "Active", contractDate: "Ends 30 September 2026" },
    { id: "W-0002", name: "Salem Abdullah Saad", nationalId: "1098765432", mobile: "0559876543", city: "Riyadh", documents: "Complete", group: "—", contract: "Weekly", status: "Available", payment: "Mada", nationality: "Saudi", contractStatus: "Active", contractDate: "Ends 29 September 2026" },
    { id: "W-0003", name: "Ahmed Mohsen Fahad", nationalId: "2334455667", mobile: "0534567890", city: "Jeddah", documents: "Complete", group: "Jeddah Group", contract: "Monthly", status: "Assigned", payment: "Bank Transfer", nationality: "Saudi", contractStatus: "Active", contractDate: "Ends 28 September 2026" },
    { id: "W-0004", name: "Faisal Ali Mohammed", nationalId: "9876543210", mobile: "0507654321", city: "Khobar", documents: "Missing", group: "—", contract: "Monthly", status: "Missing Documents", payment: "Mada", nationality: "Saudi", contractStatus: "Expired", contractDate: "Ended 20 May 2026" },
    { id: "W-0005", name: "Yousef Ibrahim Hassan", nationalId: "3456789012", mobile: "0543219876", city: "Dammam", documents: "Under Review", group: "—", contract: "Weekly", status: "Under Review", payment: "Bank Transfer", nationality: "Saudi", contractStatus: "Active", contractDate: "Ends 31 December 2026" },
    { id: "W-0006", name: "Abdullah Nasser Salem", nationalId: "4567890123", mobile: "0551122334", city: "Riyadh", documents: "Complete", group: "—", contract: "Daily", status: "Available", payment: "Bank Transfer", nationality: "Saudi", contractStatus: "Active", contractDate: "Ends 15 January 2027" }
  ];

  function loadWorkers() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      return Array.isArray(saved) && saved.length ? saved : defaults.slice();
    } catch (_error) { return defaults.slice(); }
  }
  function saveWorkers(workers) { localStorage.setItem(storageKey, JSON.stringify(workers)); }
  const dataVersionKey = "tamamFlexWorkersVersion";
  if (localStorage.getItem(dataVersionKey) !== "2") {
    saveWorkers(defaults);
    localStorage.setItem(dataVersionKey, "2");
  }

  const main = document.querySelector("main.page-body");
  main.className = "page-body worker-management-page";
  main.innerHTML = `<div class="container-fluid py-4">
    <div class="row g-3 mb-3">
      <div class="col-xl-3 col-md-6"><div class="card worker-summary h-100 mb-0"><div class="card-body d-flex align-items-start justify-content-between"><div><p class="mb-1">Registered Workers</p><h2 class="text-success mb-1">1,329</h2><small class="text-muted">Total workers</small><span class="summary-note text-success"><i class="fa-solid fa-circle"></i> All registered workers</span></div><span class="summary-icon center-items text-success"><i class="fa-regular fa-user"></i></span></div></div></div>
      <div class="col-xl-3 col-md-6"><div class="card worker-summary h-100 mb-0"><div class="card-body d-flex align-items-start justify-content-between"><div><p class="mb-1">Active Workers</p><h2 class="text-success mb-1">187</h2><small class="text-muted">Workers</small><span class="summary-note text-success"><i class="fa-solid fa-circle"></i> Currently active</span></div><span class="summary-icon center-items text-success"><i class="fa-solid fa-user-check"></i></span></div></div></div>
      <div class="col-xl-3 col-md-6"><div class="card worker-summary h-100 mb-0"><div class="card-body d-flex align-items-start justify-content-between"><div><p class="mb-1">Workers Assigned to Groups</p><h2 class="text-success mb-1">1,142</h2><small class="text-muted">Workers</small><span class="summary-note text-success"><i class="fa-solid fa-circle"></i> Of all registered workers</span></div><span class="summary-icon center-items text-success"><i class="fa-solid fa-people-group"></i></span></div></div></div>
      <div class="col-xl-3 col-md-6"><div class="card worker-summary h-100 mb-0"><div class="card-body d-flex align-items-start justify-content-between"><div><p class="mb-1">Incomplete Documents</p><h2 class="text-success mb-1">24</h2><small class="text-muted">Workers</small><span class="summary-note text-warning"><i class="fa-solid fa-circle"></i> Require completion</span></div><span class="summary-icon center-items text-warning"><i class="fa-solid fa-circle-exclamation"></i></span></div></div></div>
    </div>
    <section class="card mb-3"><div class="card-header card-no-border d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3"><h4 class="mb-0">Worker List</h4><div class="d-flex flex-wrap gap-2"><div class="input-group worker-search"><span class="input-group-text bg-white"><i class="fa-solid fa-magnifying-glass text-muted"></i></span><input class="form-control border-start-0" id="workerSearch" type="search" placeholder="Search by worker number, name, or mobile..."></div><select class="form-select worker-filter" id="workerStatus"><option>All</option><option>Assigned</option><option>Available</option><option>Missing Documents</option><option>Under Review</option></select><button class="btn btn-outline-secondary" id="clearWorkerFilters" type="button"><i class="fa-solid fa-filter me-2"></i>Clear</button><button class="btn btn-outline-secondary" id="exportWorkers" type="button"><i class="fa-solid fa-download me-2"></i>Export</button><a class="btn btn-primary" href="add-worker.html"><i class="fa-solid fa-plus me-2"></i>New Worker</a></div></div><div class="table-responsive"><table class="table management-workers-table align-middle mb-0"><thead><tr><th>Worker No.</th><th>Name</th><th>Mobile</th><th>City</th><th>Document Status</th><th>Current Group</th><th>Contract Type</th><th>Status</th><th>Actions</th></tr></thead><tbody id="workersTableBody"></tbody></table></div><div class="card-footer bg-white d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3"><div class="d-flex align-items-center gap-2"><small class="text-muted" id="workersResultCount"></small><select class="form-select form-select-sm page-size" id="workerPageSize"><option>5</option><option selected>6</option><option>10</option></select><small class="text-muted">per page</small></div><nav aria-label="Worker pages"><ul class="pagination pagination-sm mb-0" id="workersPagination"></ul></nav></div></section>
    <div class="row g-3"><div class="col-xl-4"><section class="card h-100 mb-0"><div class="card-header card-no-border d-flex align-items-center gap-2"><span class="panel-icon center-items bg-light-info text-info"><i class="fa-regular fa-clipboard"></i></span><div><h4 class="mb-1">Required Documents</h4><small class="text-muted">Confirm completion before assigning a worker</small></div></div><div class="card-body pt-0"><ul class="list-group list-group-flush required-documents"><li class="list-group-item d-flex justify-content-between px-0"><span>National ID / Iqama</span><span class="text-success"><i class="fa-solid fa-circle-check"></i> Required</span></li><li class="list-group-item d-flex justify-content-between px-0"><span>Signed employment contract</span><span class="text-success"><i class="fa-solid fa-circle-check"></i> Required</span></li><li class="list-group-item d-flex justify-content-between px-0"><span>Health certificate (if required)</span><span class="text-muted"><i class="fa-regular fa-circle-question"></i> Optional</span></li><li class="list-group-item d-flex justify-content-between px-0"><span>Personal photo</span><span class="text-muted"><i class="fa-regular fa-circle-question"></i> Optional</span></li></ul><div class="mt-3"><div class="d-flex justify-content-between small mb-2"><span>Completion rate</span><strong>75%</strong></div><div class="progress" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar bg-success" style="width:75%"></div></div></div></div></section></div>
      <div class="col-xl-8"><section class="card h-100 mb-0"><div class="card-header card-no-border d-flex align-items-center gap-2"><span class="panel-icon center-items bg-light-success text-success"><i class="fa-solid fa-link"></i></span><div><h4 class="mb-1">Assign Worker to Group and Contract</h4><small class="text-muted">Create a workforce assignment</small></div></div><div class="card-body pt-0"><form id="workerAssignmentForm"><div class="row g-3"><div class="col-lg-3 col-sm-6"><label class="form-label" for="assignmentWorker">Worker *</label><select class="form-select" id="assignmentWorker" required></select></div><div class="col-lg-3 col-sm-6"><label class="form-label" for="assignmentGroup">Group *</label><select class="form-select" id="assignmentGroup" required><option value="">Select group</option><option>Riyadh Group</option><option>Dammam Group</option><option>Jeddah Group</option></select></div><div class="col-lg-3 col-sm-6"><label class="form-label" for="assignmentContract">Contract *</label><select class="form-select" id="assignmentContract" required><option value="">Select contract</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></div><div class="col-lg-3 col-sm-6"><label class="form-label" for="assignmentDate">Start Date *</label><input class="form-control" id="assignmentDate" type="date" required></div></div><div class="assignment-note alert alert-success d-flex align-items-center justify-content-between gap-3 mt-3 mb-0"><span><i class="fa-solid fa-circle-info me-2"></i>The worker will be linked to the selected group, contract, and start date.</span><button class="btn btn-success flex-shrink-0" type="submit">Assign Worker</button></div></form></div></section></div></div>
  </div>`;

  const tbody = document.getElementById("workersTableBody");
  const search = document.getElementById("workerSearch");
  const status = document.getElementById("workerStatus");
  const pagination = document.getElementById("workersPagination");
  const count = document.getElementById("workersResultCount");
  const pageSizeControl = document.getElementById("workerPageSize");
  let currentPage = 1;

  function filteredWorkers() {
    const query = search.value.trim().toLowerCase();
    return loadWorkers().filter(function (worker) { return (!query || [worker.id, worker.name, worker.mobile].some(function (value) { return String(value).toLowerCase().includes(query); })) && (status.value === "All" || worker.status === status.value); });
  }
  function documentBadge(value) { return value === "Complete" ? '<span class="text-success"><i class="fa-solid fa-circle-check me-1"></i>Complete</span>' : value === "Missing" ? '<span class="text-warning"><i class="fa-solid fa-circle-exclamation me-1"></i>Missing</span>' : '<span class="text-primary"><i class="fa-solid fa-circle me-1"></i>Under Review</span>'; }
  function statusBadge(value) { const style = value === "Assigned" || value === "Available" ? "badge-light-success" : value === "Missing Documents" ? "badge-light-warning" : "badge-light-info"; return `<span class="badge ${style}">${value}</span>`; }
  function populateAssignmentWorkers() { document.getElementById("assignmentWorker").innerHTML = '<option value="">Select worker</option>' + loadWorkers().map(function (worker) { return `<option value="${worker.id}">${worker.id} - ${worker.name}</option>`; }).join(""); }
  function updateSummary() {
    const workers = loadWorkers();
    const active = workers.filter(function (worker) { return worker.status === "Assigned" || worker.status === "Available" || worker.status === "Active"; }).length;
    const assigned = workers.filter(function (worker) { return worker.group && worker.group !== "—" && worker.group !== "Unassigned"; }).length;
    const incomplete = workers.filter(function (worker) { return worker.documents === "Missing" || worker.status === "Missing Documents"; }).length;
    const values = [workers.length, active, assigned, incomplete];
    document.querySelectorAll(".worker-summary h2").forEach(function (element, index) { element.textContent = values[index].toLocaleString("en-US"); });
    const complete = workers.filter(function (worker) { return worker.documents === "Complete"; }).length;
    const completion = workers.length ? Math.round((complete / workers.length) * 100) : 0;
    const progress = document.querySelector(".required-documents + .mt-3 .progress-bar");
    const progressLabel = document.querySelector(".required-documents + .mt-3 strong");
    if (progress) { progress.style.width = `${completion}%`; progress.parentElement.setAttribute("aria-valuenow", String(completion)); }
    if (progressLabel) progressLabel.textContent = `${completion}%`;
  }
  function render() {
    const workers = filteredWorkers();
    const pageSize = Number(pageSizeControl.value);
    const pages = Math.max(1, Math.ceil(workers.length / pageSize)); currentPage = Math.min(currentPage, pages);
    const start = (currentPage - 1) * pageSize;
    tbody.innerHTML = workers.slice(start, start + pageSize).map(function (worker) { return `<tr><td><a class="fw-bold" href="worker-details.html?id=${encodeURIComponent(worker.id)}">${worker.id}</a></td><td>${worker.name}</td><td>${worker.mobile}</td><td>${worker.city || "—"}</td><td>${documentBadge(worker.documents || "Complete")}</td><td>${worker.group || "—"}</td><td>${worker.contract}</td><td>${statusBadge(worker.status)}</td><td><div class="dropdown"><button class="btn btn-sm btn-light border center-items" data-bs-toggle="dropdown"><i class="fa-solid fa-ellipsis-vertical"></i></button><ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="worker-details.html?id=${worker.id}">View</a></li><li><a class="dropdown-item" href="add-worker.html?id=${worker.id}">Edit</a></li><li><button class="dropdown-item text-danger" data-delete-worker="${worker.id}" type="button">Delete</button></li></ul></div></td></tr>`; }).join("") || '<tr><td colspan="9" class="text-center text-muted py-5">No workers found.</td></tr>';
    count.textContent = workers.length ? `Showing ${start + 1}-${Math.min(start + pageSize, workers.length)} of ${workers.length}` : "Showing 0";
    pagination.innerHTML = `<li class="page-item ${currentPage === 1 ? "disabled" : ""}"><button class="page-link" data-page="${currentPage - 1}" aria-label="Previous"><i class="fa-solid fa-angle-left"></i></button></li>` + Array.from({ length: pages }, function (_, index) { const page = index + 1; return `<li class="page-item ${page === currentPage ? "active" : ""}"><button class="page-link" data-page="${page}">${page}</button></li>`; }).join("") + `<li class="page-item ${currentPage === pages ? "disabled" : ""}"><button class="page-link" data-page="${currentPage + 1}" aria-label="Next"><i class="fa-solid fa-angle-right"></i></button></li>`;
    populateAssignmentWorkers();
    updateSummary();
  }

  search.addEventListener("input", function () { currentPage = 1; render(); }); status.addEventListener("change", function () { currentPage = 1; render(); }); pageSizeControl.addEventListener("change", function () { currentPage = 1; render(); });
  document.getElementById("clearWorkerFilters").addEventListener("click", function () { search.value = ""; status.value = "All"; currentPage = 1; render(); });
  pagination.addEventListener("click", function (event) { const button = event.target.closest("[data-page]"); if (button && !button.closest(".disabled")) { currentPage = Number(button.dataset.page); render(); } });
  tbody.addEventListener("click", function (event) { const button = event.target.closest("[data-delete-worker]"); if (button && confirm(`Delete worker ${button.dataset.deleteWorker}?`)) { saveWorkers(loadWorkers().filter(function (worker) { return worker.id !== button.dataset.deleteWorker; })); render(); } });
  document.getElementById("exportWorkers").addEventListener("click", function () { const csv = ["Worker No.,Name,Mobile,City,Documents,Group,Contract,Status"].concat(filteredWorkers().map(function (worker) { return [worker.id, worker.name, worker.mobile, worker.city || "", worker.documents || "", worker.group || "", worker.contract, worker.status].map(function (value) { return `"${String(value).replace(/"/g, '""')}"`; }).join(","); })).join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "workers.csv"; link.click(); URL.revokeObjectURL(link.href); });
  document.getElementById("workerAssignmentForm").addEventListener("submit", function (event) { event.preventDefault(); const id = document.getElementById("assignmentWorker").value; const workers = loadWorkers(); const worker = workers.find(function (item) { return item.id === id; }); if (worker) { worker.group = document.getElementById("assignmentGroup").value; worker.contract = document.getElementById("assignmentContract").value; worker.status = "Assigned"; worker.assignmentDate = document.getElementById("assignmentDate").value; saveWorkers(workers); render(); event.target.reset(); alert("Worker assigned successfully."); } });
  render();
})();
