(function () {
  "use strict";
  const defaults = [
    { name: "Daily", description: "Processed every working day", order: 1, term: "Daily Payment", trigger: "Daily", timing: "Pay on the next business day", openItems: true, status: "Active" },
    { name: "Weekly", description: "Processed at the end of each week", order: 2, term: "Hourly Payment", trigger: "End of week", timing: "Pay on the next business day", openItems: true, status: "Active" },
    { name: "Every 10 Days", description: "Processed every 10 calendar days", order: 3, term: "Daily Payment", trigger: "Every 10 days", timing: "Pay immediately after approval", openItems: true, status: "Active" },
    { name: "Mid-Month", description: "Processed in the middle of the month", order: 4, term: "Daily Payment", trigger: "15th of each month", timing: "Pay on the next business day", openItems: true, status: "Active" },
    { name: "Monthly", description: "Processed once at month end", order: 5, term: "Fixed Project Fee", trigger: "End of month", timing: "Pay at the end of the current cycle", openItems: true, status: "Active" },
    { name: "Contract End", description: "Processed when the contract ends", order: 6, term: "Fixed Project Fee", trigger: "Contract end date", timing: "Pay immediately after approval", openItems: true, status: "Active" }
  ];
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem("tamamFlexPayrollCycles") || "[]"); } catch (_) { saved = []; }
  const cycles = defaults.map((cycle) => Object.assign({}, cycle));
  if (Array.isArray(saved)) saved.forEach((savedCycle) => {
    const existing = cycles.find((cycle) => cycle.name === savedCycle.name);
    if (existing) Object.assign(existing, savedCycle);
    else cycles.push(savedCycle);
  });
  const body = document.getElementById("cyclesTableBody");
  const search = document.getElementById("cycleSearch");
  const statusFilter = document.getElementById("cycleStatusFilter");
  const form = document.getElementById("cycleDetailsForm");
  if (!body || !form) return;
  let selectedCycle = null;
  const badge = (value) => value === "Active" ? "badge-light-success" : "badge-light-secondary";
  const fields = {
    name: document.getElementById("detailCycleNameInput"),
    cycleType: document.getElementById("detailCycleTypeInput"),
    actualNumber: document.getElementById("detailCycleActualNumberInput"),
    referenceStartDate: document.getElementById("detailReferenceStartDateInput"),
    lastCycleHandling: document.getElementById("detailLastCycleInput"),
    openItems: document.getElementById("detailOpenItemsInput")
  };
  function fill(cycle) {
    selectedCycle = cycle;
    body.querySelectorAll("tr").forEach((row) => row.classList.toggle("is-selected", row.dataset.name === cycle.name));
    const trigger = String(cycle.trigger || "").toLowerCase();
    const fallback = {
      cycleType: trigger.includes("week") ? "Week" : trigger.includes("month") ? "Month" : trigger.includes("contract") ? "Contract" : "Day",
      actualNumber: cycle.intervalDays || (trigger.includes("10") ? 10 : 1),
      referenceStartDate: "Contract start date",
      lastCycleHandling: "Last period until the end date"
    };
    Object.entries(fields).forEach(([key, field]) => {
      if (field.type === "checkbox") field.checked = Boolean(cycle[key]);
      else {
        field.value = cycle[key] ?? fallback[key] ?? "";
        if (field.tagName === "SELECT" && field.selectedIndex === -1) field.value = fallback[key] ?? field.options[0]?.value ?? "";
      }
    });
    document.getElementById("detailCycleName").textContent = cycle.name;
    document.getElementById("detailCycleStatus").innerHTML = `<span class="badge ${badge(cycle.status)}">${cycle.status}</span>`;
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    const filtered = cycles.filter((cycle) => (!query || Object.values(cycle).join(" ").toLowerCase().includes(query)) && (!statusFilter.value || cycle.status === statusFilter.value)).sort((a, b) => Number(a.order) - Number(b.order));
    body.innerHTML = filtered.map((cycle, index) => `<tr tabindex="0" data-name="${cycle.name}"><td>${index + 1}</td><td><strong>${cycle.name}</strong></td><td>${cycle.description || "—"}</td><td><span class="payroll-cycle-order">${cycle.order}</span></td><td><div class="cycle-row-actions"><button type="button" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button><button type="button" title="Select"><i class="fa-solid fa-chevron-down"></i></button></div></td></tr>`).join("") || '<tr><td colspan="5" class="text-center text-muted py-5">No payroll cycles match these filters.</td></tr>';
    document.getElementById("cycleCount").textContent = `Showing ${filtered.length} of ${cycles.length} cycles`;
    body.querySelectorAll("[data-name]").forEach((row) => {
      const open = () => fill(cycles.find((cycle) => cycle.name === row.dataset.name));
      row.addEventListener("click", open);
      row.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
      row.querySelectorAll("button").forEach((button) => button.addEventListener("click", (event) => { event.stopPropagation(); open(); document.getElementById("cycleDetailsForm").scrollIntoView({ behavior: "smooth", block: "center" }); }));
    });
    if (filtered.length) fill(filtered.find((cycle) => cycle === selectedCycle) || filtered[0]);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
    const oldName = selectedCycle.name;
    Object.entries(fields).forEach(([key, field]) => selectedCycle[key] = field.type === "checkbox" ? field.checked : key === "actualNumber" ? Number(field.value) : field.value);
    localStorage.setItem("tamamFlexPayrollCycles", JSON.stringify(cycles));
    selectedCycle = cycles.find((cycle) => cycle.name === fields.name.value) || selectedCycle;
    form.classList.remove("was-validated");
    render();
    alert(`${oldName} was updated successfully.`);
  });
  document.getElementById("resetCycleDetails").addEventListener("click", () => selectedCycle && fill(selectedCycle));
  search.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  document.getElementById("menuToggle")?.addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar"));
  render();
}());
