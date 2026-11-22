(function () {
  "use strict";
  const form = document.getElementById("paymentTermForm");
  if (!form) return;
  let selectedStatus = "Active";
  form.querySelectorAll("[data-status]").forEach((button) => button.addEventListener("click", () => { selectedStatus = button.dataset.status; }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    const term = {
      name: document.getElementById("termName").value.trim(),
      type: document.getElementById("paymentType").value,
      description: document.getElementById("description").value.trim(),
      method: document.getElementById("calculationMethod").value,
      deductions: document.getElementById("includeDeductions").checked,
      additions: document.getElementById("includeAdditions").checked,
      status: selectedStatus
    };
    const stored = JSON.parse(localStorage.getItem("tamamFlexPaymentTerms") || "[]");
    stored.push(term);
    localStorage.setItem("tamamFlexPaymentTerms", JSON.stringify(stored));
    bootstrap.Toast.getOrCreateInstance(document.getElementById("successToast")).show();
    window.setTimeout(() => { location.href = "payment-terms.html"; }, 800);
  });
  document.getElementById("menuToggle").addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar"));
}());
