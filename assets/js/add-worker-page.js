(function () {
  "use strict";

  const main = document.querySelector("main.page-body");
  const storageKey = "tamamFlexWorkers";
  const requestedId = new URLSearchParams(location.search).get("id");
  const workers = JSON.parse(localStorage.getItem(storageKey) || "[]");
  const worker = workers.find(function (item) { return item.id === requestedId; });
  const editing = Boolean(worker);
  const existingFiles = worker && worker.files || {};

  document.title = `${editing ? "Edit" : "New"} Worker | Tamam Flex`;
  main.className = "page-body new-worker-page";
  main.innerHTML = `
    <div class="container-fluid py-4">
      <div class="mb-4">
        <h1 class="mb-2">${editing ? "Edit Worker" : "New Worker"}</h1>
        <p class="text-muted mb-0">Create the worker profile, identity record, and payment details.</p>
      </div>
      <form id="workerForm" class="card mb-0">
        <div class="card-body p-4">
          <div class="d-flex align-items-center justify-content-between gap-3 mb-4">
            <h4 class="worker-form-section-title mb-0"><span class="center-items bg-light-success text-success"><i class="fa-regular fa-address-card"></i></span>Personal Information</h4>
            <span class="badge badge-light-info">Required fields</span>
          </div>
          <div class="row g-4">
            <div class="col-lg-4 col-md-6"><label class="form-label" for="fullName">Full Name *</label><input class="form-control" id="fullName" placeholder="Full legal name" required></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="nationalId">National ID / Iqama *</label><input class="form-control" id="nationalId" inputmode="numeric" required></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="mobile">Mobile Number *</label><input class="form-control" id="mobile" type="tel" placeholder="+966 5X XXX XXXX" required></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="nationality">Nationality *</label><select class="form-select" id="nationality" required><option>Saudi</option><option>Egyptian</option><option>Jordanian</option><option>Indian</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="dateOfBirth">Date of Birth</label><input class="form-control" id="dateOfBirth" type="date"></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="currentJob">Current Job</label><input class="form-control" id="currentJob" placeholder="e.g. Installation Worker"></div>
          </div>

          <!--<h4 class="worker-form-section-title mt-4 mb-3"><span class="center-items bg-light-info text-info"><i class="fa-solid fa-file-contract"></i></span>Contract &amp; Payment</h4>
          <div class="row g-4">
            <div class="col-lg-4 col-md-6"><label class="form-label" for="contract">Contract Type *</label><select class="form-select" id="contract" required><option>Temporary Contract</option><option>Daily Contract</option><option>Weekly Contract</option><option>Monthly Contract</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="payBasis">Pay Basis *</label><select class="form-select" id="payBasis" required><option>Daily</option><option>Hourly</option><option>Weekly</option><option>Monthly</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="payRate">Pay Rate *</label><div class="input-group"><input class="form-control" id="payRate" type="number" min="0" step="0.01" value="250" required><span class="input-group-text">SAR</span></div></div>
            <div class="col-lg-6"><label class="form-label" for="payment">Payment Method</label><select class="form-select" id="payment"><option>Bank Transfer</option><option>Mada</option><option>Cash</option></select></div>
            <div class="col-lg-6"><label class="form-label" for="iban">IBAN</label><input class="form-control" id="iban" placeholder="SA00 0000 0000 0000 0000 0000"></div>
          </div>-->

          <h4 class="worker-form-section-title mt-4 mb-3"><span class="center-items bg-light-warning text-warning"><i class="fa-solid fa-briefcase"></i></span>Assignment &amp; Compliance</h4>
          <div class="row g-4">
            <div class="col-lg-4 col-md-6"><label class="form-label" for="city">City</label><select class="form-select" id="city"><option>Riyadh</option><option>Dammam</option><option>Jeddah</option><option>Khobar</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="group">Current Group</label><select class="form-select" id="group"><option>Unassigned</option><option>Riyadh Group</option><option>Dammam Group</option><option>Jeddah Group</option><option>Construction</option><option>Maintenance</option><option>Operations</option><option>Cleaning</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="status">Worker Status</label><select class="form-select" id="status"><option>Pending</option><option>Available</option><option>Assigned</option><option>Active</option><option>Under Review</option><option>Missing Documents</option><option>Inactive</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="contractStatus">Contract Status</label><select class="form-select" id="contractStatus"><option>Active</option><option>Expired</option><option>Pending</option></select></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="contractEndDate">Contract End Date</label><input class="form-control" id="contractEndDate" type="date"></div>
            <div class="col-lg-4 col-md-6"><label class="form-label" for="documents">Document Status</label><select class="form-select" id="documents"><option>Complete</option><option>Under Review</option><option>Missing</option></select></div>
          </div>

          <h4 class="worker-form-section-title mt-4 mb-3"><span class="center-items bg-light-secondary text-secondary"><i class="fa-solid fa-paperclip"></i></span>Worker Documents</h4>
          <p class="text-muted mb-3">Upload PDF or image files.</p>
          <div class="row g-4 worker-file-grid">
            <div class="col-lg-6"><div class="worker-file-field"><div class="d-flex align-items-center justify-content-between gap-2 mb-2"><label class="form-label mb-0" for="identityFile">National ID / Iqama</label><span class="badge badge-light-secondary">Optional</span></div><input class="form-control" id="identityFile" type="file" accept=".pdf,.jpg,.jpeg,.png"><small class="text-muted d-block mt-2" id="identityFileName">${existingFiles.identity ? `Current file: ${existingFiles.identity}` : "PDF, JPG, or PNG up to 5 MB"}</small></div></div>
            <div class="col-lg-6"><div class="worker-file-field"><div class="d-flex align-items-center justify-content-between gap-2 mb-2"><label class="form-label mb-0" for="contractFile">Signed Employment Contract</label><span class="badge badge-light-secondary">Optional</span></div><input class="form-control" id="contractFile" type="file" accept=".pdf,.jpg,.jpeg,.png"><small class="text-muted d-block mt-2" id="contractFileName">${existingFiles.contract ? `Current file: ${existingFiles.contract}` : "PDF, JPG, or PNG up to 5 MB"}</small></div></div>
            <div class="col-lg-6"><div class="worker-file-field"><div class="d-flex align-items-center justify-content-between gap-2 mb-2"><label class="form-label mb-0" for="healthFile">Health Certificate</label><span class="badge badge-light-secondary">Optional</span></div><input class="form-control" id="healthFile" type="file" accept=".pdf,.jpg,.jpeg,.png"><small class="text-muted d-block mt-2" id="healthFileName">${existingFiles.health ? `Current file: ${existingFiles.health}` : "For applicable roles only"}</small></div></div>
            <div class="col-lg-6"><div class="worker-file-field"><div class="d-flex align-items-center justify-content-between gap-2 mb-2"><label class="form-label mb-0" for="photoFile">Personal Photo</label><span class="badge badge-light-secondary">Optional</span></div><input class="form-control" id="photoFile" type="file" accept=".jpg,.jpeg,.png"><small class="text-muted d-block mt-2" id="photoFileName">${existingFiles.photo ? `Current file: ${existingFiles.photo}` : "JPG or PNG portrait image"}</small></div></div>
          </div>

          <div class="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-4">
            <a class="btn btn-outline-secondary px-4" href="workers.html">Cancel</a>
            <button class="btn btn-primary px-4" type="submit">${editing ? "Update Worker" : "Create Worker"}</button>
          </div>
        </div>
      </form>
    </div>`;

  const values = {
    fullName: worker && worker.name,
    nationalId: worker && worker.nationalId,
    mobile: worker && worker.mobile,
    nationality: worker && worker.nationality,
    dateOfBirth: worker && worker.dateOfBirth,
    currentJob: worker && worker.currentJob,
    contract: worker && worker.contract,
    payBasis: worker && worker.payBasis,
    payRate: worker && worker.payRate,
    payment: worker && worker.payment,
    iban: worker && worker.iban,
    city: worker && worker.city,
    group: worker && (worker.group === "—" ? "Unassigned" : worker.group),
    status: worker && worker.status,
    contractStatus: worker && worker.contractStatus,
    contractEndDate: worker && worker.contractEndDate,
    documents: worker && worker.documents
  };
  Object.keys(values).forEach(function (id) {
    if (values[id] !== undefined && values[id] !== null && values[id] !== "") document.getElementById(id).value = values[id];
  });

  ["identityFile", "contractFile", "healthFile", "photoFile"].forEach(function (id) {
    const input = document.getElementById(id);
    const label = document.getElementById(`${id}Name`);
    input.addEventListener("change", function () {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        input.value = "";
        label.textContent = "File is too large. Maximum size is 5 MB.";
        label.classList.add("text-danger");
        return;
      }
      label.textContent = `Selected: ${file.name}`;
      label.classList.remove("text-danger");
      label.classList.add("text-success");
    });
  });

  document.getElementById("workerForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const nextNumber = workers.reduce(function (max, item) { return Math.max(max, Number(item.id.replace(/\D/g, "")) || 0); }, 0) + 1;
    const id = editing ? worker.id : `W-${String(nextNumber).padStart(4, "0")}`;
    const selectedFiles = {
      identity: document.getElementById("identityFile").files[0] && document.getElementById("identityFile").files[0].name || existingFiles.identity || "",
      contract: document.getElementById("contractFile").files[0] && document.getElementById("contractFile").files[0].name || existingFiles.contract || "",
      health: document.getElementById("healthFile").files[0] && document.getElementById("healthFile").files[0].name || existingFiles.health || "",
      photo: document.getElementById("photoFile").files[0] && document.getElementById("photoFile").files[0].name || existingFiles.photo || ""
    };
    const record = Object.assign({}, worker || {}, {
      id: id,
      name: document.getElementById("fullName").value.trim(),
      nationalId: document.getElementById("nationalId").value.trim(),
      mobile: document.getElementById("mobile").value.trim(),
      nationality: document.getElementById("nationality").value,
      dateOfBirth: document.getElementById("dateOfBirth").value,
      currentJob: document.getElementById("currentJob").value.trim(),
      contract: document.getElementById("contract").value,
      contractEndDate: document.getElementById("contractEndDate").value,
      contractDate: document.getElementById("contractEndDate").value ? `Ends ${new Date(document.getElementById("contractEndDate").value + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}` : worker && worker.contractDate || "End date pending",
      contractStatus: document.getElementById("contractStatus").value,
      payBasis: document.getElementById("payBasis").value,
      payRate: document.getElementById("payRate").value,
      payment: document.getElementById("payment").value,
      iban: document.getElementById("iban").value.trim(),
      city: document.getElementById("city").value,
      group: document.getElementById("group").value,
      status: document.getElementById("status").value,
      documents: document.getElementById("documents").value,
      files: selectedFiles
    });
    const existingIndex = workers.findIndex(function (item) { return item.id === id; });
    if (existingIndex >= 0) workers[existingIndex] = record; else workers.push(record);
    localStorage.setItem(storageKey, JSON.stringify(workers));
    location.href = `worker-details.html?id=${encodeURIComponent(id)}`;
  });
})();
