(function () {
  "use strict";
  document.querySelectorAll(".policy-table tbody tr").forEach(function (row) {
    row.addEventListener("click", function () {
      row.closest("tbody").querySelectorAll("tr").forEach(function (item) { item.classList.remove("is-selected"); });
      row.classList.add("is-selected");
      var code = row.cells[1] && row.cells[1].textContent.trim();
      var description = row.cells[2] && row.cells[2].textContent.trim();
      var label = row.closest(".policy-page").querySelector(".policy-details-card .text-muted");
      if (label && code && description) label.textContent = code + " · " + description;
    });
  });
  document.querySelectorAll(".policy-create-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopPropagation();
      form.classList.add("was-validated");
      if (form.checkValidity()) {
        var backLink = document.querySelector(".policy-create-page a[href$='policies.html']");
        if (backLink) window.location.href = backLink.href;
      }
    });
  });
})();
