(function () {
  const form = document.getElementById("addGroupForm"),
    start = document.getElementById("startDate"),
    end = document.getElementById("endDate"),
    picker = document.getElementById("workerPicker"),
    search = document.getElementById("memberSearch"),
    latitude = document.getElementById("latitude"),
    longitude = document.getElementById("longitude"),
    locationSearch = document.getElementById("location"),
    locationSearchButton = document.getElementById("searchWorkLocation"),
    locationCompliance = document.getElementById("locationCompliance"),
    attendanceRadius = document.getElementById("attendanceRadius"),
    attendanceRadiusField = document.getElementById("attendanceRadiusField"),
    locationButton = document.getElementById("useCurrentLocation"),
    locationFeedback = document.getElementById("locationFeedback"),
    wageType = document.getElementById("wageType"),
    baseWage = document.getElementById("baseWage"),
    wageEffectiveDate = document.getElementById("wageEffectiveDate"),
    wagePreview = document.getElementById("wagePreview");
  if (!form) return;
  const today = new Date().toISOString().slice(0, 10);
  let attendanceMap, attendanceMarker, attendanceCircle;
  function setAttendanceLocation(lat, lng, label) {
    latitude.value = Number(lat).toFixed(6);
    longitude.value = Number(lng).toFixed(6);
    if (label) locationSearch.value = label;
    if (!attendanceMap) return;
    const point = [Number(lat), Number(lng)];
    attendanceMarker.setLatLng(point);
    attendanceCircle.setLatLng(point);
    attendanceMap.setView(point, 16);
  }
  function updateAttendanceRadius() {
    const enabled = locationCompliance.checked;
    attendanceRadiusField.hidden = !enabled;
    attendanceRadius.disabled = !enabled;
    if (attendanceCircle) {
      attendanceCircle.setRadius(Number(attendanceRadius.value || 200));
      attendanceCircle.setStyle({ opacity: enabled ? 1 : 0, fillOpacity: enabled ? 0.12 : 0 });
    }
  }
  if (window.L && document.getElementById("attendanceLocationMap")) {
    const initialPoint = [Number(latitude.value), Number(longitude.value)];
    attendanceMap = L.map("attendanceLocationMap", { scrollWheelZoom: false }).setView(initialPoint, 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(attendanceMap);
    attendanceMarker = L.marker(initialPoint, { draggable: true }).addTo(attendanceMap);
    attendanceCircle = L.circle(initialPoint, { radius: 200, color: "#0d6efd", fillColor: "#0d6efd", fillOpacity: 0.12 }).addTo(attendanceMap);
    attendanceMarker.on("dragend", (event) => {
      const point = event.target.getLatLng();
      setAttendanceLocation(point.lat, point.lng);
      locationFeedback.textContent = "Map position updated.";
    });
  }
  async function searchAttendanceLocation() {
    const query = locationSearch.value.trim();
    if (!query) return locationSearch.focus();
    locationSearchButton.disabled = true;
    locationSearchButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i>Searching';
    locationFeedback.textContent = "Searching for the location...";
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Location search failed");
      const [result] = await response.json();
      if (!result) throw new Error("No matching location found");
      setAttendanceLocation(result.lat, result.lon, result.display_name);
      locationFeedback.textContent = "Location found. Drag the pin to refine it.";
      locationFeedback.className = "text-success";
    } catch (error) {
      locationFeedback.textContent = error.message || "Unable to search for this location.";
      locationFeedback.className = "text-danger";
    } finally {
      locationSearchButton.disabled = false;
      locationSearchButton.innerHTML = '<i class="fa-solid fa-magnifying-glass me-2"></i>Search';
    }
  }
  locationSearchButton.addEventListener("click", searchAttendanceLocation);
  locationSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); searchAttendanceLocation(); }
  });
  locationCompliance.addEventListener("change", updateAttendanceRadius);
  attendanceRadius.addEventListener("input", updateAttendanceRadius);
  updateAttendanceRadius();
  start.value = today;
  end.value = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
  wageEffectiveDate.value = today;
  function updateWagePreview() {
    if (!wageType.value || !baseWage.value) {
      wagePreview.querySelector("span").textContent =
        "Select a salary type and enter an amount to preview the default group salary.";
      return;
    }
    const typeLabel = wageType.options[wageType.selectedIndex].text;

    wagePreview.querySelector("span").textContent =
      `${typeLabel}: SAR ${Number(baseWage.value).toFixed(2)}`;
  }

  const groupPayrollRuleFields = document.getElementById("groupPayrollRuleFields");
  if (window.PayrollPolicyStore) {
    PayrollPolicyStore.populateCycleSelect(groupPayrollRuleFields.querySelector('[name="payrollCycle"]'));
    PayrollPolicyStore.fillForm(groupPayrollRuleFields, PayrollPolicyStore.getDefaults());
  }
  const groupAttendanceCycle = document.getElementById("groupAttendanceCycle"),
    groupFirstAttendanceDate = document.getElementById("groupFirstAttendanceDate"),
    cycleDays = { Daily: 1, Weekly: 7, "Every 10 Days": 10, "Mid-Month": 15, Monthly: 30 };
  function updateAttendanceCycleSetup() {
    let days = cycleDays[groupAttendanceCycle.value];
    if (groupAttendanceCycle.value === "Contract End") {
      const first = new Date(`${groupFirstAttendanceDate.value || start.value}T00:00:00`);
      const last = new Date(`${end.value}T00:00:00`);
      days = first <= last ? Math.floor((last - first) / 86400000) + 1 : 1;
    }
  }
  groupFirstAttendanceDate.value = start.value;
  groupAttendanceCycle.addEventListener("change", updateAttendanceCycleSetup);
  groupFirstAttendanceDate.addEventListener("change", updateAttendanceCycleSetup);
  start.addEventListener("change", () => {
    if (!groupFirstAttendanceDate.dataset.edited) groupFirstAttendanceDate.value = start.value;
    updateAttendanceCycleSetup();
  });
  groupFirstAttendanceDate.addEventListener("input", () => { groupFirstAttendanceDate.dataset.edited = "true"; });
  end.addEventListener("change", updateAttendanceCycleSetup);
  updateAttendanceCycleSetup();
  const groupOvertimeAllowed = document.getElementById("groupOvertimeAllowed"),
    groupOvertimeFields = document.getElementById("groupOvertimeFields");
  function updateGroupOvertimeVisibility() {
    if (!groupOvertimeAllowed || !groupOvertimeFields) return;
    groupOvertimeFields.hidden = !groupOvertimeAllowed.checked;
    groupOvertimeFields.querySelectorAll("input, select").forEach((field) => {
      field.disabled = !groupOvertimeAllowed.checked;
    });
  }
  groupOvertimeAllowed?.addEventListener("change", updateGroupOvertimeVisibility);
  updateGroupOvertimeVisibility();
  const groupSchedule = document.getElementById("groupSchedule"),
    scheduleType = document.getElementById("groupScheduleType"),
    scheduleDays = document.getElementById("groupScheduleDays"),
    fixedScheduleSessions = document.getElementById("fixedScheduleSessions"),
    flexibleScheduleSessions = document.getElementById("flexibleScheduleSessions"),
    fixedSessionOptions = document.getElementById("fixedSessionOptions"),
    flexibleSessionDays = document.getElementById("flexibleSessionDays"),
    scheduleDayError = document.getElementById("groupScheduleDayError"),
    scheduleSessionError = document.getElementById("groupScheduleSessionError"),
    availableSessions = window.TamamFlexSessions || [
      { id: "morning", start: "08:00", end: "12:00", breakMinutes: 0 },
      { id: "afternoon", start: "13:00", end: "17:00", breakMinutes: 0 },
      { id: "evening", start: "17:00", end: "22:00", breakMinutes: 0 },
    ];
  const sessionOption = (session, name, checked) => `<div class="inline-session-editor" data-session-id="${session.id}"><input class="session-enabled" type="checkbox" name="${name}" value="${session.id}" ${checked ? "checked" : ""} hidden><label>Start<input class="form-control session-start" type="time" value="${session.start || "09:00"}" required></label><label>End<input class="form-control session-end" type="time" value="${session.end || "17:00"}" required></label><label>Break<input class="form-control session-break" type="number" min="0" max="480" value="${Number(session.breakMinutes || 0)}" required></label><strong class="session-duration">0.0 h</strong><button class="remove-inline-session" type="button" aria-label="Remove session" title="Remove session"><i class="fa-solid fa-trash"></i></button></div>`;
  fixedSessionOptions.innerHTML = availableSessions.map((session) => sessionOption(session, "fixedSessions[]", true)).join("");
  fixedSessionOptions.insertAdjacentHTML("beforebegin", '<button class="btn btn-outline-primary btn-sm mb-3 add-fixed-session" type="button"><i class="fa-solid fa-plus me-2"></i>Add session</button>');
  function selectedScheduleDays() {
    return [...scheduleDays.querySelectorAll('input[type="checkbox"]:checked')].map((field) => field.value);
  }
  function flexibleSelections() {
    const values = {};
    flexibleSessionDays.querySelectorAll("[data-schedule-day]").forEach((row) => {
      values[row.dataset.scheduleDay] = [...row.querySelectorAll(".inline-session-editor")].map((editor) => ({ id: editor.dataset.sessionId, start: editor.querySelector(".session-start").value, end: editor.querySelector(".session-end").value, breakMinutes: Number(editor.querySelector(".session-break").value || 0) }));
    });
    return values;
  }
  function renderFlexibleSessions(selectedByDay) {
    const previous = selectedByDay || flexibleSelections();
    flexibleSessionDays.innerHTML = selectedScheduleDays().map((day) => {
      const selected = previous[day] || [availableSessions[0]];
      return `<div class="flexible-session-day" data-schedule-day="${day}"><div class="flexible-session-day-title"><div><strong>${day}</strong><small>Create sessions for this day</small></div><button class="btn btn-outline-primary btn-sm add-flexible-session" type="button"><i class="fa-solid fa-plus me-2"></i>Add session</button></div><div class="group-session-options">${selected.filter(Boolean).map((session) => sessionOption(session, `daySessions[${day}][]`, true)).join("") || sessionOption({ id: `${day}-${Date.now()}`, start: "09:00", end: "17:00", breakMinutes: 60 }, `daySessions[${day}][]`, true)}</div></div>`;
    }).join("");
  }
  function updateScheduleType() {
    const flexible = scheduleType.value === "flexible";
    fixedScheduleSessions.hidden = flexible;
    flexibleScheduleSessions.hidden = !flexible;
    fixedSessionOptions.querySelectorAll("input").forEach((field) => { field.disabled = flexible; });
    flexibleSessionDays.querySelectorAll("input").forEach((field) => { field.disabled = !flexible; });
    if (flexible) renderFlexibleSessions();
    scheduleDayError.hidden = true;
    scheduleSessionError.hidden = true;
  }
  const sharedDays = (days, sessions) => Object.fromEntries(days.map((day) => [day, sessions.map((session) => ({ ...session }))]));
  const builtInSchedules = [
    { id: "SCH-001", name: "Exhibition Team Schedule", type: "fixed", days: ["Sun", "Mon", "Tue", "Wed", "Thu"], sessionsByDay: sharedDays(["Sun", "Mon", "Tue", "Wed", "Thu"], [{ start: "09:00", end: "12:00", breakMinutes: 0 }, { start: "13:00", end: "17:00", breakMinutes: 0 }]) },
    { id: "SCH-002", name: "Warehouse Rotation", type: "fixed", days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], sessionsByDay: sharedDays(["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], [{ start: "08:00", end: "12:00", breakMinutes: 0 }, { start: "13:00", end: "17:00", breakMinutes: 0 }]) },
    { id: "SCH-003", name: "Event Support Flexible", type: "flexible", days: ["Thu", "Fri", "Sat"], sessionsByDay: { Thu: [{ start: "16:00", end: "22:30", breakMinutes: 30 }], Fri: [{ start: "15:00", end: "21:30", breakMinutes: 30 }], Sat: [{ start: "17:00", end: "23:00", breakMinutes: 0 }] } },
  ];
  let savedSchedules = [];
  try { savedSchedules = JSON.parse(localStorage.getItem("tamamFlexSchedules") || "[]"); } catch (_) { savedSchedules = []; }
  const schedules = [...builtInSchedules, ...(Array.isArray(savedSchedules) ? savedSchedules : [])];
  schedules.forEach((schedule) => {
    const option = document.createElement("option");
    option.value = schedule.id;
    option.textContent = `${schedule.name} · ${schedule.type === "flexible" ? "Flexible" : "Fixed"}`;
    groupSchedule.appendChild(option);
  });
  const sessionKey = (session) => `${session.start}-${session.end}-${Number(session.breakMinutes || 0)}`;
  function applySelectedSchedule(schedule) {
    if (!schedule) return;
    scheduleType.value = String(schedule.type).toLowerCase() === "flexible" ? "flexible" : "fixed";
    scheduleDays.querySelectorAll('input[type="checkbox"]').forEach((field) => { field.checked = schedule.days.includes(field.value); });
    const rawSessions = Object.values(schedule.sessionsByDay || {}).flat();
    const uniqueSessions = [...new Map(rawSessions.map((session) => [sessionKey(session), session])).values()];
    availableSessions.splice(0, availableSessions.length, ...uniqueSessions.map((session) => ({ id: sessionKey(session), start: session.start, end: session.end, breakMinutes: Number(session.breakMinutes || 0) })));
    fixedSessionOptions.innerHTML = availableSessions.map((session) => sessionOption(session, "fixedSessions[]", true)).join("");
    updateScheduleType();
    if (scheduleType.value === "flexible") {
      const selectedByDay = Object.fromEntries(Object.entries(schedule.sessionsByDay || {}).map(([day, values]) => [day, values.map((session) => ({ id: sessionKey(session), ...session }))]));
      renderFlexibleSessions(selectedByDay);
    }
    validateGroupSchedule();
  }
  function validateGroupSchedule() {
    const days = selectedScheduleDays();
    const hasDays = days.length > 0;
    let hasSessions = false;
    if (scheduleType.value === "fixed") {
      hasSessions = Boolean(fixedSessionOptions.querySelector('input[type="checkbox"]:checked'));
    } else {
      hasSessions = hasDays && days.every((day) => flexibleSessionDays.querySelector(`[data-schedule-day="${day}"] input[type="checkbox"]:checked`));
    }
    const editors = scheduleType.value === "fixed" ? fixedSessionOptions.querySelectorAll(".inline-session-editor") : flexibleSessionDays.querySelectorAll(".inline-session-editor");
    editors.forEach((row) => {
      const start = row.querySelector(".session-start").value.split(":").map(Number), finish = row.querySelector(".session-end").value.split(":").map(Number), duration = (finish[0] * 60 + finish[1]) - (start[0] * 60 + start[1]) - Number(row.querySelector(".session-break").value || 0);
      if (!Number.isFinite(duration) || duration <= 0) hasSessions = false;
      row.querySelector(".session-duration").textContent = duration > 0 ? `${(duration / 60).toFixed(1)} h` : "Invalid";
    });
    scheduleDayError.hidden = hasDays;
    scheduleSessionError.hidden = hasSessions;
    return hasDays && hasSessions;
  }
  function readGroupSchedule() {
    const days = selectedScheduleDays();
    const readEditors = (root) => [...root.querySelectorAll(".inline-session-editor")].map((row) => ({ start: row.querySelector(".session-start").value, end: row.querySelector(".session-end").value, breakMinutes: Number(row.querySelector(".session-break").value || 0) }));
    if (scheduleType.value === "fixed") {
      const sessions = readEditors(fixedSessionOptions);
      return { scheduleId: groupSchedule.value, type: "fixed", days, sessionsByDay: Object.fromEntries(days.map((day) => [day, sessions.map((session) => ({ ...session }))])) };
    }
    return { scheduleId: groupSchedule.value, type: "flexible", days, sessionsByDay: Object.fromEntries(days.map((day) => [day, readEditors(flexibleSessionDays.querySelector(`[data-schedule-day="${day}"]`))])) };
  }
  scheduleType.addEventListener("change", updateScheduleType);
  groupSchedule.addEventListener("change", () => applySelectedSchedule(schedules.find((schedule) => schedule.id === groupSchedule.value)));
  scheduleDays.addEventListener("change", () => {
    if (scheduleType.value === "flexible") renderFlexibleSessions();
    validateGroupSchedule();
  });
  fixedSessionOptions.addEventListener("change", validateGroupSchedule);
  flexibleSessionDays.addEventListener("change", validateGroupSchedule);
  form.addEventListener("input", (event) => { if (event.target.closest(".inline-session-editor")) validateGroupSchedule(); });
  document.addEventListener("click", (event) => {
    const fixedAdd = event.target.closest(".add-fixed-session"), flexibleAdd = event.target.closest(".add-flexible-session"), remove = event.target.closest(".remove-inline-session");
    if (fixedAdd) fixedSessionOptions.insertAdjacentHTML("beforeend", sessionOption({ id: `fixed-${Date.now()}`, start: "09:00", end: "17:00", breakMinutes: 60 }, "fixedSessions[]", true));
    if (flexibleAdd) { const day = flexibleAdd.closest("[data-schedule-day]"); day.querySelector(".group-session-options").insertAdjacentHTML("beforeend", sessionOption({ id: `${day.dataset.scheduleDay}-${Date.now()}`, start: "09:00", end: "17:00", breakMinutes: 60 }, `daySessions[${day.dataset.scheduleDay}][]`, true)); }
    if (remove) { const container = remove.closest(".group-session-options"); if (container.querySelectorAll(".inline-session-editor").length > 1) remove.closest(".inline-session-editor").remove(); }
    if (fixedAdd || flexibleAdd || remove) validateGroupSchedule();
  });
  updateScheduleType();
  const contentColumn = form.querySelector(":scope > .row.g-4 > .col-12"),
    wizardSections = [...contentColumn.querySelectorAll(":scope > section")],
    reviewColumn = form.querySelectorAll(":scope > .row.g-4 > .col-12")[1],
    stepButtons = [...form.querySelectorAll("[data-wizard-step]")],
    backButton = document.getElementById("wizardBack"),
    nextButton = document.getElementById("wizardNext"),
    progress = document.getElementById("wizardProgress"),
    stepSections = [[wizardSections[0]], [wizardSections[2]], [wizardSections[3]], [wizardSections[4]], [wizardSections[1]], [wizardSections[5]], []];
  let currentStep = 0;
  function showStep(step) {
    currentStep = Math.max(0, Math.min(step, stepSections.length - 1));
    wizardSections.forEach((section) => (section.hidden = true));
    stepSections[currentStep].forEach((section) => (section.hidden = false));
    if (stepSections[currentStep].includes(wizardSections[3]) && attendanceMap) {
      window.setTimeout(() => attendanceMap.invalidateSize(), 0);
    }
    reviewColumn.hidden = currentStep !== stepSections.length - 1;
    stepButtons.forEach((button, index) => {
      button.classList.toggle("is-active", index === currentStep);
      button.classList.toggle("is-complete", index < currentStep);
    });
    backButton.style.visibility = currentStep ? "visible" : "hidden";
    nextButton.innerHTML = currentStep === stepSections.length - 1
      ? 'Review complete<i class="fa-solid fa-check ms-2"></i>'
      : 'Next<i class="fa-solid fa-arrow-right ms-2"></i>';
    nextButton.disabled = currentStep === stepSections.length - 1;
    progress.textContent = `Step ${currentStep + 1} of ${stepSections.length}`;
    window.scrollTo({ top: form.offsetTop - 90, behavior: "smooth" });
  }
  function validateStep() {
    if (stepSections[currentStep].some((section) => section.contains(start))) {
      end.setCustomValidity(end.value && start.value && end.value <= start.value ? "invalid" : "");
    }
    const fields = stepSections[currentStep].flatMap((section) => [...section.querySelectorAll("input, select, textarea")]);
    let valid = true;
    fields.forEach((field) => {
      if (!field.checkValidity()) valid = false;
    });
    if (stepSections[currentStep].some((section) => section.contains(scheduleType)) && !validateGroupSchedule()) valid = false;
    form.classList.toggle("was-validated", !valid);
    if (!valid) fields.find((field) => !field.checkValidity())?.focus();
    return valid;
  }
  nextButton.addEventListener("click", () => {
    if (validateStep()) {
      form.classList.remove("was-validated");
      showStep(currentStep + 1);
    }
  });
  backButton.addEventListener("click", () => {
    form.classList.remove("was-validated");
    showStep(currentStep - 1);
  });
  stepButtons.forEach((button, index) => button.addEventListener("click", () => {
    if (index < currentStep) showStep(index);
    else if (index === currentStep + 1 && validateStep()) showStep(index);
  }));
  showStep(0);
  let action = "active";
  form
    .querySelectorAll("[data-action]")
    .forEach((b) =>
      b.addEventListener("click", () => (action = b.dataset.action)),
    );
  picker.addEventListener(
    "change",
    () =>
      (document.getElementById("selectedCount").textContent =
        picker.querySelectorAll("input:checked").length + " selected"),
  );
  search.addEventListener("input", () =>
    picker
      .querySelectorAll("label")
      .forEach(
        (row) =>
          (row.hidden = !row.textContent
            .toLowerCase()
            .includes(search.value.toLowerCase())),
      ),
  );
  locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
      locationFeedback.textContent = "Location access is not supported by this browser.";
      locationFeedback.className = "text-danger d-block mt-1";
      return;
    }
    locationButton.disabled = true;
    locationButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i>Getting location...';
    locationFeedback.textContent = "Getting your current location...";
    locationFeedback.className = "text-muted d-block mt-1";
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setAttendanceLocation(position.coords.latitude, position.coords.longitude, "Current location");
        locationFeedback.textContent = "Current location added.";
        locationFeedback.className = "text-success d-block mt-1";
        form.classList.remove("was-validated");
        locationButton.disabled = false;
        locationButton.innerHTML = '<i class="fa-solid fa-location-crosshairs me-2"></i>Use current location';
      },
      () => {
        locationFeedback.textContent = "Unable to get your location. Check browser permission and try again.";
        locationFeedback.className = "text-danger d-block mt-1";
        locationButton.disabled = false;
        locationButton.innerHTML = '<i class="fa-solid fa-location-crosshairs me-2"></i>Use current location';
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    end.setCustomValidity(
      end.value && start.value && end.value <= start.value ? "invalid" : "",
    );
    form.classList.add("was-validated");
    if (!form.checkValidity() || !validateGroupSchedule()) return;
    localStorage.setItem("tamamflex.pendingGroupSchedule", JSON.stringify(readGroupSchedule()));
    if (window.PayrollPolicyStore) {
      localStorage.setItem("tamamflex.pendingGroupPayrollPolicy", JSON.stringify({
        policy: PayrollPolicyStore.readForm(groupPayrollRuleFields),
        attendancePeriodSetup: {
          cycle: groupAttendanceCycle.value,
          firstPeriodDate: groupFirstAttendanceDate.value,
          attendanceClosingTime: document.getElementById("attendanceClosingTime").value,
          payrollClosureTime: document.getElementById("payrollClosureTime").value,
          budget: Number(document.getElementById("groupBudget").value || 0),
          currency: document.getElementById("groupBudgetCurrency").value,
        },
      }));
    }
    document.getElementById("toastMessage").textContent =
      action === "draft"
        ? "Work group saved as a draft."
        : "Work group created and activated successfully.";
    bootstrap.Toast.getOrCreateInstance(
      document.getElementById("successToast"),
    ).show();
  });
  document
    .getElementById("menuToggle")
    .addEventListener("click", () =>
      document.body.classList.toggle("show-contract-sidebar"),
    );
})();
