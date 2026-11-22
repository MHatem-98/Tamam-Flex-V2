(function () {
  "use strict";
  const defaultTerms = [
    { name: "Daily Payment", type: "Daily", method: "Attendance days × daily rate", description: "Calculates pay from approved attendance days.", deductions: true, additions: true, status: "Active" },
    { name: "Hourly Payment", type: "Hourly", method: "Approved hours × hourly rate", description: "Calculates pay from approved working hours.", deductions: true, additions: true, status: "Active" },
    { name: "Fixed Project Fee", type: "Fixed Amount", method: "Fixed amount per payment cycle", description: "Pays an agreed amount for each payment cycle.", deductions: false, additions: true, status: "Active" },
    { name: "Performance Percentage", type: "Percentage", method: "Percentage of base pay", description: "Calculates a percentage from the worker's base pay.", deductions: false, additions: false, status: "Inactive" }
  ];
  let savedTerms = [];
  try { savedTerms = JSON.parse(localStorage.getItem("tamamFlexPaymentTerms") || "[]"); } catch (error) { savedTerms = []; }
  const terms = defaultTerms.concat(Array.isArray(savedTerms) ? savedTerms : []);
  const body = document.getElementById("termsTableBody");
  const search = document.getElementById("termSearch");
  const status = document.getElementById("statusFilter");
  if (!body) return;
  function badge(value) { return value === "Active" ? "badge-light-success" : "badge-light-secondary"; }
  function show(term) {
    body.querySelectorAll("tr").forEach((row) => row.classList.toggle("is-selected", row.dataset.name === term.name));
    document.getElementById("detailName").textContent = term.name;
    document.getElementById("detailType").textContent = term.type;
    document.getElementById("detailStatus").innerHTML = `<span class="badge ${badge(term.status)}">${term.status}</span>`;
    document.getElementById("detailDescription").textContent = term.description;
    document.getElementById("detailMethod").textContent = term.method;
    document.getElementById("detailDeductions").textContent = term.deductions ? "Yes" : "No";
    document.getElementById("detailAdditions").textContent = term.additions ? "Yes" : "No";
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    const filtered = terms.filter((term) => (!query || Object.values(term).join(" ").toLowerCase().includes(query)) && (!status.value || term.status === status.value));
    body.innerHTML = filtered.map((term) => `<tr tabindex="0" data-name="${term.name}"><td><strong>${term.name}</strong></td><td>${term.type}</td><td>${term.method}</td><td><span class="badge ${badge(term.status)}">${term.status}</span></td><td><i class="fa-solid fa-chevron-right text-muted"></i></td></tr>`).join("") || '<tr><td colspan="5" class="text-center text-muted py-5">No payment terms match these filters.</td></tr>';
    document.getElementById("termCount").textContent = `Showing ${filtered.length} of ${terms.length} terms`;
    body.querySelectorAll("[data-name]").forEach((row) => {
      const open = () => show(terms.find((term) => term.name === row.dataset.name));
      row.addEventListener("click", open);
      row.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
    });
    if (filtered.length) show(filtered[0]);
  }
  search.addEventListener("input", render);
  status.addEventListener("change", render);
  document.getElementById("menuToggle").addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar"));
  render();
}());
