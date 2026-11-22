(function () {
  "use strict";

  const dateInput = document.getElementById("dashboardDate");
  const daySelect = document.getElementById("dashboardDaySelect");
  const previousButton = document.getElementById("dashboardPreviousDay");
  const nextButton = document.getElementById("dashboardNextDay");
  const refreshButton = document.getElementById("dashboardRefresh");

  if (!dateInput || !daySelect || !previousButton || !nextButton || !refreshButton) return;

  const atMidnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const toDateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const shiftDate = (date, days) => {
    const result = atMidnight(date);
    result.setDate(result.getDate() + days);
    return result;
  };
  const getSelectedDate = () => {
    const parts = dateInput.value.split("-").map(Number);
    return parts.length === 3 && parts.every(Number.isFinite)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : atMidnight(new Date());
  };
  const syncDaySelect = () => {
    const today = atMidnight(new Date());
    if (dateInput.value === toDateValue(today)) daySelect.value = "today";
    else if (dateInput.value === toDateValue(shiftDate(today, -1))) daySelect.value = "yesterday";
    else if (dateInput.value === toDateValue(shiftDate(today, 1))) daySelect.value = "tomorrow";
    else daySelect.value = "custom";
  };
  const setDate = (date) => {
    dateInput.value = toDateValue(date);
    syncDaySelect();
    dateInput.dispatchEvent(new CustomEvent("dashboard:datechange", { detail: { date: dateInput.value } }));
  };

  daySelect.addEventListener("change", () => {
    const today = atMidnight(new Date());
    if (daySelect.value === "today") setDate(today);
    else if (daySelect.value === "yesterday") setDate(shiftDate(today, -1));
    else if (daySelect.value === "tomorrow") setDate(shiftDate(today, 1));
    else dateInput.showPicker?.();
  });
  dateInput.addEventListener("change", syncDaySelect);
  previousButton.addEventListener("click", () => setDate(shiftDate(getSelectedDate(), -1)));
  nextButton.addEventListener("click", () => setDate(shiftDate(getSelectedDate(), 1)));
  refreshButton.addEventListener("click", () => setDate(atMidnight(new Date())));

  setDate(atMidnight(new Date()));
})();
