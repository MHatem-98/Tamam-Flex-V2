(function () {
  "use strict";
  const form = document.getElementById("payrollCycleForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault(); form.classList.add("was-validated"); if (!form.checkValidity()) return;
    let stored = []; try { stored = JSON.parse(localStorage.getItem("tamamFlexPayrollCycles") || "[]"); } catch (error) { stored = []; }
    const cycle = { name: document.getElementById("cycleName").value.trim(), cycleType: document.getElementById("cycleType").value, actualNumber: Number(document.getElementById("cycleActualNumber").value), referenceStartDate: document.getElementById("referenceStartDate").value, lastCycleHandling: document.getElementById("lastCycleHandling").value, openItems: document.getElementById("includeOpenItems").checked, description: "Custom payroll cycle", order: stored.length + 7, status: "Active" };
    stored.push(cycle); localStorage.setItem("tamamFlexPayrollCycles", JSON.stringify(stored)); bootstrap.Toast.getOrCreateInstance(document.getElementById("successToast")).show(); window.setTimeout(() => { location.href = "payroll-cycles.html"; }, 800);
  });
  document.getElementById("menuToggle").addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar"));
}());
