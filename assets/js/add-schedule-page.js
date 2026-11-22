(function () {
  "use strict";
  const form = document.getElementById("scheduleForm"), type = document.getElementById("scheduleType"), days = document.getElementById("dayPicker"), fixedBuilder = document.getElementById("fixedSessionBuilder"), fixedRows = document.getElementById("shiftRows"), flexibleBuilder = document.getElementById("flexibleSessionBuilder"), addFixedButton = document.getElementById("addShift"), modeHelp = document.getElementById("sessionModeHelp"), dayError = document.getElementById("dayError"), sessionError = document.getElementById("shiftError");
  if (!form) return;
  const flexibleState = {}, defaultSession = { start: "09:00", end: "17:00", breakMinutes: 60 };
  const selectedDays = () => [...days.querySelectorAll("input:checked")].map((field) => field.value);
  const toMinutes = (time) => { if (!time) return NaN; const [hours, minutes] = time.split(":").map(Number); return (hours * 60) + minutes; };
  const readRow = (row) => ({ start: row.querySelector(".shift-start").value, end: row.querySelector(".shift-end").value, breakMinutes: Number(row.querySelector(".shift-break").value || 0) });
  const sessionDuration = (session) => toMinutes(session.end) - toMinutes(session.start) - session.breakMinutes;
  function createRow(container, session = defaultSession) {
    const row = document.createElement("tr");
    row.innerHTML = `<td class="shift-number"></td><td><input class="form-control shift-start" type="time" value="${session.start}" required></td><td><input class="form-control shift-end" type="time" value="${session.end}" required></td><td><input class="form-control shift-break" type="number" min="0" max="480" value="${session.breakMinutes}" required></td><td><strong class="shift-hours">0.0</strong></td><td><button class="btn btn-light border remove-shift" type="button" aria-label="Remove session"><i class="fa-solid fa-trash text-danger"></i></button></td>`;
    container.appendChild(row);
  }
  function updateRows(container) {
    let totalMinutes = 0, valid = container.children.length > 0;
    [...container.children].forEach((row, index) => {
      row.querySelector(".shift-number").textContent = index + 1;
      const duration = sessionDuration(readRow(row));
      row.querySelector(".shift-hours").textContent = duration > 0 ? (duration / 60).toFixed(1) : "—";
      if (!Number.isFinite(duration) || duration <= 0) valid = false; else totalMinutes += duration;
    });
    return { totalMinutes, valid, count: container.children.length };
  }
  function saveFlexibleState() {
    flexibleBuilder.querySelectorAll("[data-day]").forEach((panel) => { flexibleState[panel.dataset.day] = [...panel.querySelector("tbody").children].map(readRow); });
  }
  function flexiblePanel(day) {
    const panel = document.createElement("section");
    panel.className = "flexible-day-session-card"; panel.dataset.day = day;
    panel.innerHTML = `<div class="flexible-day-session-header"><div><strong>${day}</strong><small>Sessions for this day only</small></div><button class="btn btn-outline-primary btn-sm add-day-session" type="button"><i class="fa-solid fa-plus me-2"></i>Add session</button></div><div class="table-responsive"><table class="table schedule-builder-table align-middle mb-0"><thead><tr><th>#</th><th>Start time</th><th>End time</th><th>Break (min)</th><th>Hours</th><th></th></tr></thead><tbody></tbody></table></div>`;
    const rows = panel.querySelector("tbody");
    (flexibleState[day] || [defaultSession]).forEach((session) => createRow(rows, session));
    return panel;
  }
  function renderFlexibleDays() {
    saveFlexibleState(); flexibleBuilder.innerHTML = "";
    selectedDays().forEach((day) => flexibleBuilder.appendChild(flexiblePanel(day)));
    update();
  }
  function update() {
    const activeDays = selectedDays(); let totalMinutes = 0, sessionCount = 0, validSessions = true;
    if (type.value === "Fixed") {
      const result = updateRows(fixedRows); totalMinutes = result.totalMinutes * activeDays.length; sessionCount = result.count; validSessions = result.valid;
    } else {
      const panels = [...flexibleBuilder.querySelectorAll("[data-day]")]; validSessions = panels.length === activeDays.length && panels.length > 0;
      panels.forEach((panel) => { const result = updateRows(panel.querySelector("tbody")); totalMinutes += result.totalMinutes; sessionCount += result.count; if (!result.valid) validSessions = false; });
    }
    const hasDays = activeDays.length > 0, weeklyHours = totalMinutes / 60, averageHours = hasDays ? weeklyHours / activeDays.length : 0;
    document.getElementById("dailyHours").textContent = averageHours.toFixed(1); document.getElementById("workingDays").textContent = activeDays.length; document.getElementById("weeklyHours").textContent = weeklyHours.toFixed(1); document.getElementById("summaryDays").textContent = activeDays.join(", ") || "None"; document.getElementById("summaryShifts").textContent = type.value === "Fixed" ? `${sessionCount} shared` : sessionCount; document.getElementById("summaryHours").textContent = `${weeklyHours.toFixed(1)} hours`;
    return { hasDays, validSessions };
  }
  function setMode() {
    const flexible = type.value === "Flexible"; fixedBuilder.hidden = flexible; flexibleBuilder.hidden = !flexible; addFixedButton.hidden = flexible;
    modeHelp.textContent = flexible ? "Each working day has its own sessions." : "These sessions apply to every selected working day.";
    fixedRows.querySelectorAll("input, button").forEach((field) => { field.disabled = flexible; });
    flexibleBuilder.querySelectorAll("input, button").forEach((field) => { field.disabled = !flexible; });
    if (flexible) renderFlexibleDays(); update();
  }
  function schedulePayload() {
    const activeDays = selectedDays();
    if (type.value === "Fixed") { const sessions = [...fixedRows.children].map(readRow); return { type: "fixed", days: activeDays, sessionsByDay: Object.fromEntries(activeDays.map((day) => [day, sessions.map((session) => ({ ...session }))])) }; }
    saveFlexibleState(); return { type: "flexible", days: activeDays, sessionsByDay: Object.fromEntries(activeDays.map((day) => [day, flexibleState[day] || []])) };
  }
  addFixedButton.addEventListener("click", () => { createRow(fixedRows, { start: "13:00", end: "17:00", breakMinutes: 0 }); update(); });
  type.addEventListener("change", setMode);
  days.addEventListener("change", () => type.value === "Flexible" ? renderFlexibleDays() : update());
  form.addEventListener("input", (event) => { if (event.target.closest(".schedule-builder-table")) update(); });
  form.addEventListener("click", (event) => {
    const addButton = event.target.closest(".add-day-session"); if (addButton) { createRow(addButton.closest("[data-day]").querySelector("tbody"), { start: "13:00", end: "17:00", breakMinutes: 0 }); update(); }
    const removeButton = event.target.closest(".remove-shift"); if (removeButton) { const rows = removeButton.closest("tbody"); if (rows.children.length > 1) removeButton.closest("tr").remove(); update(); }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault(); const validation = update(); dayError.classList.toggle("d-none", validation.hasDays); sessionError.classList.toggle("d-none", validation.validSessions); form.classList.add("was-validated");
    if (!form.checkValidity() || !validation.hasDays || !validation.validSessions) return;
    const schedule = { id: `SCH-${Date.now()}`, name: document.getElementById("scheduleName").value.trim(), status: document.getElementById("status").value, notes: document.getElementById("notes").value.trim(), ...schedulePayload() };
    let savedSchedules = [];
    try { savedSchedules = JSON.parse(localStorage.getItem("tamamFlexSchedules") || "[]"); } catch (_) { savedSchedules = []; }
    savedSchedules.push(schedule);
    localStorage.setItem("tamamFlexSchedules", JSON.stringify(savedSchedules));
    localStorage.setItem("tamamflex.pendingSchedule", JSON.stringify(schedule));
    bootstrap.Toast.getOrCreateInstance(document.getElementById("successToast")).show();
  });
  document.getElementById("menuToggle").addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar"));
  if (location.search.includes("duplicate")) { document.getElementById("pageTitle").textContent = "Duplicate Work Schedule"; document.getElementById("scheduleName").value = "Exhibition Team Schedule — Copy"; }
  createRow(fixedRows); setMode();
}());
