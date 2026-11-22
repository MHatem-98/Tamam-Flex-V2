(function () {
  "use strict";
  const permissionGroups = {
    General: ["Dashboard", "Workers", "Contracts", "Reports", "System Settings"],
    Operations: ["Work Groups", "Schedules", "Attendance", "Payroll", "Payment Terms"]
  };
  const allActions = ["view", "create", "edit", "delete", "approve"];
  const full = Object.fromEntries(Object.values(permissionGroups).flat().map((name) => [name, allActions]));
  const defaults = [
    { name: "System Administrator", description: "Full access to all system settings and operations", users: 2, status: "Active", permissions: full },
    { name: "Human Resources Manager", description: "Manages workers, contracts, and employee records", users: 4, status: "Active", permissions: Object.fromEntries(Object.values(permissionGroups).flat().map((name) => [name, name === "System Settings" ? ["view"] : ["view", "create", "edit", "approve"]])) },
    { name: "Payroll Manager", description: "Manages payroll cycles, payment terms, and reports", users: 3, status: "Active", permissions: { Dashboard: ["view"], Workers: ["view"], Reports: ["view", "create"], Payroll: allActions, "Payment Terms": allActions, Attendance: ["view", "approve"] } },
    { name: "Project Supervisor", description: "Supervises work groups and daily attendance", users: 8, status: "Active", permissions: { Dashboard: ["view"], Workers: ["view"], "Work Groups": ["view", "edit"], Schedules: ["view"], Attendance: ["view", "create", "edit", "approve"] } },
    { name: "Accountant", description: "Reviews payroll records and financial reports", users: 5, status: "Active", permissions: { Dashboard: ["view"], Reports: ["view", "create"], Payroll: ["view", "edit"], "Payment Terms": ["view"] } }
  ];
  let saved = []; try { saved = JSON.parse(localStorage.getItem("tamamFlexRoles") || "[]"); } catch (error) { saved = []; }
  const roles = defaults.concat(Array.isArray(saved) ? saved : []), body = document.getElementById("rolesTableBody"), permissionBody = document.getElementById("permissionsTableBody"), search = document.getElementById("roleSearch");
  let selectedRole = roles[0], category = "General";
  const badge = (value) => value === "Active" ? "badge-light-success" : "badge-light-secondary";
  function renderPermissions() {
    permissionBody.innerHTML = permissionGroups[category].map((permission) => `<tr><td><strong>${permission}</strong></td>${allActions.map((action) => `<td><i class="fa-solid ${(selectedRole.permissions[permission] || []).includes(action) ? "fa-square-check text-success" : "fa-square-minus text-muted opacity-50"}"></i></td>`).join("")}</tr>`).join("");
  }
  function show(role) {
    selectedRole = role; body.querySelectorAll("tr").forEach((row) => row.classList.toggle("is-selected", row.dataset.name === role.name)); document.getElementById("selectedRoleName").textContent = role.name; document.getElementById("selectedRoleStatus").innerHTML = `<span class="badge ${badge(role.status)}">${role.status}</span>`; renderPermissions();
  }
  function render() {
    const query = search.value.trim().toLowerCase(), filtered = roles.filter((role) => !query || `${role.name} ${role.description}`.toLowerCase().includes(query));
    body.innerHTML = filtered.map((role) => `<tr tabindex="0" data-name="${role.name}"><td><strong>${role.name}</strong></td><td>${role.description}</td><td>${role.users || 0}</td><td><span class="badge ${badge(role.status)}">${role.status}</span></td><td><i class="fa-solid fa-chevron-right text-muted"></i></td></tr>`).join("") || '<tr><td colspan="5" class="text-center text-muted py-5">No roles match your search.</td></tr>'; document.getElementById("roleCount").textContent = `Showing ${filtered.length} of ${roles.length} roles`;
    body.querySelectorAll("[data-name]").forEach((row) => { const open = () => show(roles.find((role) => role.name === row.dataset.name)); row.addEventListener("click", open); row.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } }); }); if (filtered.length) show(filtered[0]);
  }
  document.querySelectorAll("[data-category]").forEach((tab) => tab.addEventListener("click", () => { category = tab.dataset.category; document.querySelectorAll("[data-category]").forEach((item) => item.classList.toggle("active", item === tab)); renderPermissions(); })); search.addEventListener("input", render); document.getElementById("menuToggle").addEventListener("click", () => document.body.classList.toggle("show-contract-sidebar")); render();
}());
