(function () {
  "use strict";
  const form = document.getElementById("settingsWizardForm"), scheduleCard = document.querySelector(".settings-schedule-card");
  if (!form || !scheduleCard) return;
  const originalColumn = scheduleCard.parentElement;
  const companyCard = scheduleCard.nextElementSibling;
  const sessionCard = [...form.querySelectorAll(".settings-card")].find((card) => card.querySelector("h4")?.textContent.trim() === "Session Settings");
  const sessionColumn = sessionCard?.parentElement;
  if (!companyCard || !sessionCard || !sessionColumn) return;
  originalColumn.className = "col-xl-6";
  companyCard.classList.add("h-100");
  sessionColumn.className = "col-12 settings-schedule-step";
  sessionCard.classList.remove("h-100");
  sessionCard.classList.add("mb-0");
  sessionColumn.prepend(scheduleCard);

  const scheduleSelect = document.getElementById("settingsWorkSchedule"), type = document.getElementById("settingsScheduleType"), days = document.getElementById("settingsScheduleDays"), fixedBlock = document.getElementById("settingsFixedSessions"), flexibleBlock = document.getElementById("settingsFlexibleSessions"), fixedOptions = document.getElementById("settingsFixedSessionOptions"), flexibleDays = document.getElementById("settingsFlexibleSessionDays"), error = document.getElementById("settingsScheduleError");
  let sessions = [
    { id: "morning", start: "08:00", end: "12:00", breakMinutes: 0 },
    { id: "afternoon", start: "13:00", end: "17:00", breakMinutes: 0 },
    { id: "evening", start: "17:00", end: "22:00", breakMinutes: 0 },
  ];
  const selectedDays = () => [...days.querySelectorAll('input[type="checkbox"]:checked')].map((field) => field.value);
  const option = (session, name, checked) => `<div class="inline-session-editor" data-session-id="${session.id}"><input type="checkbox" name="${name}" value="${session.id}" ${checked ? "checked" : ""} hidden><label>Start<input class="form-control session-start" type="time" value="${session.start || "09:00"}" required></label><label>End<input class="form-control session-end" type="time" value="${session.end || "17:00"}" required></label><label>Break<input class="form-control session-break" type="number" min="0" max="480" value="${Number(session.breakMinutes || 0)}" required></label><strong class="session-duration">0.0 h</strong><button class="remove-inline-session" type="button" aria-label="Remove session" title="Remove session"><i class="fa-solid fa-trash"></i></button></div>`;
  fixedOptions.innerHTML = sessions.map((session) => option(session, "settingsFixedSessions[]", true)).join("");
  fixedOptions.insertAdjacentHTML("beforebegin", '<button class="btn btn-outline-primary btn-sm mb-3 add-settings-fixed-session" type="button"><i class="fa-solid fa-plus me-2"></i>Add session</button>');
  function currentFlexibleSelections() {
    const result = {};
    flexibleDays.querySelectorAll("[data-schedule-day]").forEach((row) => { result[row.dataset.scheduleDay] = [...row.querySelectorAll(".inline-session-editor")].map((editor) => ({ id: editor.dataset.sessionId, start: editor.querySelector(".session-start").value, end: editor.querySelector(".session-end").value, breakMinutes: Number(editor.querySelector(".session-break").value || 0) })); });
    return result;
  }
  function renderFlexible(selectedByDay) {
    const previous = selectedByDay || currentFlexibleSelections();
    flexibleDays.innerHTML = selectedDays().map((day) => `<div class="flexible-session-day" data-schedule-day="${day}"><div class="flexible-session-day-title"><div><strong>${day}</strong><small>Create sessions for this day</small></div><button class="btn btn-outline-primary btn-sm add-settings-day-session" type="button"><i class="fa-solid fa-plus me-2"></i>Add session</button></div><div class="group-session-options">${(previous[day] || [sessions[0]]).filter(Boolean).map((session) => option(session, `settingsDaySessions[${day}][]`, true)).join("")}</div></div>`).join("");
  }
  function validate() {
    const activeDays = selectedDays();
    let valid = activeDays.length > 0 && (type.value === "fixed" ? Boolean(fixedOptions.querySelector("input:checked")) : activeDays.every((day) => flexibleDays.querySelector(`[data-schedule-day="${day}"] input:checked`)));
    const root = type.value === "fixed" ? fixedOptions : flexibleDays;
    root.querySelectorAll(".inline-session-editor").forEach((row) => {
      const start = row.querySelector(".session-start").value.split(":").map(Number), finish = row.querySelector(".session-end").value.split(":").map(Number), duration = (finish[0] * 60 + finish[1]) - (start[0] * 60 + start[1]) - Number(row.querySelector(".session-break").value || 0);
      if (!Number.isFinite(duration) || duration <= 0) valid = false;
      row.querySelector(".session-duration").textContent = duration > 0 ? `${(duration / 60).toFixed(1)} h` : "Invalid";
    });
    type.setCustomValidity(valid ? "" : "Select sessions for every working day");
    error.hidden = valid;
    return valid;
  }
  function setMode(selectedByDay) {
    const flexible = type.value === "flexible";
    fixedBlock.hidden = flexible;
    flexibleBlock.hidden = !flexible;
    fixedOptions.querySelectorAll("input").forEach((field) => { field.disabled = flexible; });
    if (flexible) renderFlexible(selectedByDay);
    flexibleDays.querySelectorAll("input").forEach((field) => { field.disabled = !flexible; });
    validate();
  }
  function payload() {
    const activeDays = selectedDays();
    const read = (root) => [...root.querySelectorAll(".inline-session-editor")].map((row) => ({ start: row.querySelector(".session-start").value, end: row.querySelector(".session-end").value, breakMinutes: Number(row.querySelector(".session-break").value || 0) }));
    if (type.value === "fixed") {
      const selected = read(fixedOptions);
      return { scheduleId: scheduleSelect.value, type: "fixed", days: activeDays, sessionsByDay: Object.fromEntries(activeDays.map((day) => [day, selected.map((session) => ({ ...session }))])) };
    }
    return { scheduleId: scheduleSelect.value, type: "flexible", days: activeDays, sessionsByDay: Object.fromEntries(activeDays.map((day) => [day, read(flexibleDays.querySelector(`[data-schedule-day="${day}"]`))])) };
  }
  const builtIns = [{ id: "SCH-001", name: "Exhibition Team Schedule", type: "fixed", days: ["Sun", "Mon", "Tue", "Wed", "Thu"] }, { id: "SCH-002", name: "Warehouse Rotation", type: "fixed", days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"] }, { id: "SCH-003", name: "Event Support Flexible", type: "flexible", days: ["Thu", "Fri", "Sat"] }];
  let savedSchedules = [];
  try { savedSchedules = JSON.parse(localStorage.getItem("tamamFlexSchedules") || "[]"); } catch (_) { savedSchedules = []; }
  const scheduleRecords = [...builtIns, ...(Array.isArray(savedSchedules) ? savedSchedules : [])];
  scheduleRecords.forEach((schedule) => { const item = document.createElement("option"); item.value = schedule.id; item.textContent = `${schedule.name} · ${String(schedule.type).toLowerCase() === "flexible" ? "Flexible" : "Fixed"}`; scheduleSelect.appendChild(item); });
  function applySchedule(schedule) {
    if (!schedule) return;
    type.value = String(schedule.type).toLowerCase() === "flexible" ? "flexible" : "fixed";
    days.querySelectorAll("input").forEach((field) => { field.checked = (schedule.days || []).includes(field.value); });
    const raw = Object.values(schedule.sessionsByDay || {}).flat().filter((value) => typeof value !== "string");
    if (raw.length) sessions = [...new Map(raw.map((session) => [`${session.start}-${session.end}-${Number(session.breakMinutes || 0)}`, session])).entries()].map(([id, session]) => ({ id, ...session }));
    const selectedByDay = {};
    Object.entries(schedule.sessionsByDay || {}).forEach(([day, values]) => { selectedByDay[day] = values.map((value) => typeof value === "string" ? sessions.find((session) => session.id === value) : { id: `${value.start}-${value.end}-${Number(value.breakMinutes || 0)}`, ...value }).filter(Boolean); });
    fixedOptions.innerHTML = sessions.map((session) => option(session, "settingsFixedSessions[]", true)).join("");
    setMode(selectedByDay);
  }
  type.addEventListener("change", () => setMode());
  days.addEventListener("change", () => { if (type.value === "flexible") renderFlexible(); validate(); });
  fixedOptions.addEventListener("change", validate);
  flexibleDays.addEventListener("change", validate);
  form.addEventListener("input", (event) => { if (event.target.closest(".inline-session-editor")) validate(); });
  document.addEventListener("click", (event) => {
    const fixedAdd = event.target.closest(".add-settings-fixed-session"), dayAdd = event.target.closest(".add-settings-day-session"), remove = event.target.closest(".remove-inline-session");
    if (fixedAdd) fixedOptions.insertAdjacentHTML("beforeend", option({ id: `fixed-${Date.now()}`, start: "09:00", end: "17:00", breakMinutes: 60 }, "settingsFixedSessions[]", true));
    if (dayAdd) { const day = dayAdd.closest("[data-schedule-day]"); day.querySelector(".group-session-options").insertAdjacentHTML("beforeend", option({ id: `${day.dataset.scheduleDay}-${Date.now()}`, start: "09:00", end: "17:00", breakMinutes: 60 }, `settingsDaySessions[${day.dataset.scheduleDay}][]`, true)); }
    if (remove) { const container = remove.closest(".group-session-options"); if (container.querySelectorAll(".inline-session-editor").length > 1) remove.closest(".inline-session-editor").remove(); }
    if (fixedAdd || dayAdd || remove) validate();
  });
  scheduleSelect.addEventListener("change", () => applySchedule(scheduleRecords.find((schedule) => schedule.id === scheduleSelect.value)));
  form.addEventListener("submit", () => { if (validate()) localStorage.setItem("tamamflex.settingsScheduleDefaults", JSON.stringify(payload())); });
  let storedDefault = null;
  try { storedDefault = JSON.parse(localStorage.getItem("tamamflex.settingsScheduleDefaults") || "null"); } catch (_) { storedDefault = null; }
  if (storedDefault) {
    scheduleSelect.value = storedDefault.scheduleId || "";
    applySchedule(storedDefault);
  } else setMode();
}());
