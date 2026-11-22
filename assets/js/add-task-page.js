document.addEventListener("DOMContentLoaded", () => {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];

    // Input elements
    const task = {
        name: $("#taskName"),
        desc: $("#taskDescription"),
        category: $("#category"),
        priority: $("#priority"),
        group: $("#relatedGroup")
    };

    // Step elements
    const stepOne = $("#taskStepOne");
    const stepTwo = $("#taskStepTwo");
    const stepThree = $("#taskStepThree");
    const stepFour = $("#taskStepFour");
    const stepFive = $("#taskStepFive");
    const stepContainers = [stepOne, stepTwo, stepThree, stepFour, stepFive];

    const stepsNav = $$("[data-task-step]");
    const backBtn = $("#taskWizardBack");
    const nextBtn = $("#taskWizardNext");
    const progressTxt = $("#taskWizardProgress");

    // Worker data & initial subtasks
    const workers = [
        { name: "Mohamed Ali", role: "Sew Curtains" },
        { name: "Ahmed Saeed", role: "Install and Hang Curtains" },
        { name: "Khalid Abdullah", role: "Install Curtain Brackets" },
        { name: "Omar Ibrahim", role: "Install Curtain Brackets" },
        { name: "Youssef Hassan", role: "Quality Inspector" },
        { name: "Tariq Mansour", role: "Fabric Specialist" },
        { name: "Sami Al-Otaibi", role: "Measurement Tech" },
        { name: "Fahad Al-Zahrani", role: "Mounting Installer" },
        { name: "Nasser Al-Ghamdi", role: "Safety Supervisor" }
    ];

    const initials = (n) => n.split(" ").map((v) => v[0]).join("").slice(0, 2);

    let assignmentMode = "Distributed Task";
    let subtasks = [
        {
            title: "Sew Curtains",
            workers: ["Mohamed Ali", "Tariq Mansour", "Youssef Hassan"],
            date: "2026-08-28",
            time: "12:00",
            priority: "Medium",
            note: "Cut and sew curtains according to measurements."
        },
        {
            title: "Install Curtain Brackets",
            workers: ["Khalid Abdullah", "Omar Ibrahim", "Fahad Al-Zahrani", "Sami Al-Otaibi", "Nasser Al-Ghamdi"],
            date: "2026-08-28",
            time: "15:00",
            priority: "High",
            note: "Fix and secure curtain brackets on walls. Ensure proper alignment and strength."
        },
        {
            title: "Install and Hang Curtains",
            workers: ["Ahmed Saeed", "Mohamed Ali", "Fahad Al-Zahrani", "Youssef Hassan"],
            date: "2026-08-28",
            time: "17:00",
            priority: "High",
            note: "Hang curtains on installed brackets and check final look with client."
        }
    ];

    let attachedFiles = [];
    let currentStep = 0;
    let leafletMap = null;
    let mapMarker = null;
    let mapRadius = null;

    // Helper HTML generators for subtask list rendering
    const workerPicker = (sub) =>
        `<details class="worker-picker"><summary>Assigned workers <span class="assigned-count">(${sub.workers.length})</span></summary><div class="worker-picker-menu">${workers.map((w) => `<label><input type="checkbox" value="${w.name}" ${sub.workers.includes(w.name) ? "checked" : ""}><i>${initials(w.name)}</i><span>${w.name}</span></label>`).join("")}</div></details>`;

    const card = (sub, i) =>
        `<article class="subtask-card" data-index="${i}"><div class="subtask-order">${i + 1}</div><div><label>Sub-task Title <b class="text-danger">*</b></label><input class="form-control sub-title" value="${sub.title}"></div><div><label>Assigned Workers <b class="text-danger">*</b></label>${workerPicker(sub)}</div><div><label>Due Date &amp; Time</label><div class="subtask-date-time"><input class="form-control sub-date" type="date" value="${sub.date}"><input class="form-control sub-time" type="time" value="${sub.time}"></div></div><div><label>Priority</label><select class="form-select sub-priority"><option ${sub.priority === "Low" ? "selected" : ""}>Low</option><option ${sub.priority === "Medium" ? "selected" : ""}>Medium</option><option ${sub.priority === "High" ? "selected" : ""}>High</option></select></div><div class="subtask-actions"><button class="duplicate-subtask" type="button" title="Duplicate"><i class="fa-regular fa-copy"></i></button><button class="delete-subtask" type="button" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div><div class="subtask-instructions"><label>Instructions for this sub-task (optional)</label><input class="form-control sub-note" value="${sub.note}"></div></article>`;

    function renderSubtasks() {
        const subtaskList = $("#subtaskList");
        if (!subtaskList) return;

        subtaskList.innerHTML = subtasks.map(card).join("");

        $$(".subtask-card").forEach((cardEl) => {
            const i = +cardEl.dataset.index;
            const s = subtasks[i];

            cardEl.querySelector(".sub-title").oninput = (e) => {
                s.title = e.target.value;
                updateAllSummaries();
            };
            cardEl.querySelector(".sub-date").onchange = (e) => {
                s.date = e.target.value;
                updateAllSummaries();
            };
            cardEl.querySelector(".sub-time").onchange = (e) => {
                s.time = e.target.value;
                updateAllSummaries();
            };
            cardEl.querySelector(".sub-priority").onchange = (e) => {
                s.priority = e.target.value;
                updateAllSummaries();
            };
            cardEl.querySelector(".sub-note").oninput = (e) => {
                s.note = e.target.value;
            };
            cardEl.querySelectorAll(".worker-picker input").forEach((box) => {
                box.onchange = () => {
                    s.workers = [...cardEl.querySelectorAll(".worker-picker input:checked")].map((x) => x.value);
                    updateAllSummaries();
                };
            });
            cardEl.querySelector(".duplicate-subtask").onclick = () => {
                subtasks.splice(i + 1, 0, { ...s, workers: [...s.workers] });
                renderSubtasks();
                updateAllSummaries();
            };
            cardEl.querySelector(".delete-subtask").onclick = () => {
                if (subtasks.length > 1) {
                    subtasks.splice(i, 1);
                    renderSubtasks();
                    updateAllSummaries();
                }
            };
        });
    }

    function updateAllSummaries() {
        const nameVal = task.name ? task.name.value || "Untitled task" : "Untitled task";
        const descVal = task.desc ? task.desc.value || "Add a description for this task." : "";
        const catVal = task.category ? task.category.value : "";
        const prioVal = task.priority ? task.priority.value : "";
        const groupVal = task.group ? task.group.value : "";
        const taskTypeEl = $('input[name="taskType"]:checked');
        const typeVal = taskTypeEl ? taskTypeEl.value : "Individual Tasks";

        // 1. Step 1 Preview Card
        if ($("#previewName")) $("#previewName").textContent = nameVal;
        if ($("#previewDescription")) $("#previewDescription").textContent = descVal;
        if ($("#descriptionCount")) $("#descriptionCount").textContent = `${descVal.length}/500`;
        if ($("#previewType")) $("#previewType").textContent = typeVal;
        if ($("#previewPriority")) $("#previewPriority").textContent = `${prioVal} Priority`;
        if ($("#previewCategoryText")) $("#previewCategoryText").textContent = catVal;
        if ($("#previewGroupText")) $("#previewGroupText").textContent = groupVal;

        // Active unique workers
        const activeWorkers = [...new Set(subtasks.flatMap((s) => s.workers))];

        // 2. Step 2 Assignment Summary
        if ($("#assignSummaryTitle")) $("#assignSummaryTitle").textContent = nameVal;
        if ($("#assignSummaryMode")) $("#assignSummaryMode").textContent = assignmentMode;
        if ($("#assignSummaryPriority")) $("#assignSummaryPriority").textContent = `${prioVal} Priority`;
        if ($("#assignSummaryGroup")) $("#assignSummaryGroup").textContent = groupVal;
        if ($("#assignSummaryCategory")) $("#assignSummaryCategory").textContent = catVal;
        if ($("#assignSummaryDesc")) $("#assignSummaryDesc").textContent = descVal.length > 105 ? descVal.slice(0, 105) + "..." : descVal;

        const workerListContainer = $("#assignSummaryWorkerList");
        if (workerListContainer) {
            workerListContainer.innerHTML = `<strong>Assigned Workers (${activeWorkers.length})</strong>` +
                activeWorkers.map((name) => {
                    const sub = subtasks.find((s) => s.workers.includes(name));
                    return `<div><i>${initials(name)}</i><b>${name}</b><br><span class="ms-4">${sub ? sub.title : ""}</span></div>`;
                }).join("");
        }

        // 3. Step 3 Timing Summary
        if ($("#timingSummaryTitle")) $("#timingSummaryTitle").textContent = nameVal;
        if ($("#timingSummaryType")) $("#timingSummaryType").textContent = typeVal;
        if ($("#timingSummaryPriority")) $("#timingSummaryPriority").textContent = `${prioVal} Priority`;
        if ($("#timingSummaryGroup")) $("#timingSummaryGroup").textContent = groupVal;
        if ($("#timingSummaryCategory")) $("#timingSummaryCategory").textContent = catVal;
        if ($("#timingWorkerCount")) $("#timingWorkerCount").textContent = `${activeWorkers.length || 4} workers`;
        if ($("#timingSummaryDesc")) $("#timingSummaryDesc").textContent = descVal.length > 105 ? descVal.slice(0, 105) + "..." : descVal;

        // 4. Step 4 Media Summary
        if ($("#mediaSummaryTitle")) $("#mediaSummaryTitle").textContent = nameVal;
        if ($("#mediaSummaryType")) $("#mediaSummaryType").textContent = typeVal;
        if ($("#mediaSummaryPriority")) $("#mediaSummaryPriority").textContent = `${prioVal} Priority`;
        if ($("#mediaSummaryGroup")) $("#mediaSummaryGroup").textContent = groupVal;
        if ($("#mediaSummaryWorkerCount")) $("#mediaSummaryWorkerCount").textContent = `${activeWorkers.length || 4} workers`;

        const sDate = $("#timingStartDate") ? $("#timingStartDate").value : "2026-08-28";
        const sTime = $("#timingStartTime") ? $("#timingStartTime").value : "08:00";
        const dTime = $("#timingDueTime") ? $("#timingDueTime").value : "17:00";
        if ($("#mediaSummaryTiming")) $("#mediaSummaryTiming").textContent = `${sDate}, ${sTime} - ${dTime}`;

        const isCustomLoc = $('input[name="timingLocation"]:checked')?.value === "custom";
        const locText = isCustomLoc
            ? ($("#customLocation")?.value || "Custom task location")
            : "Riyadh, Saudi Arabia";
        if ($("#mediaSummaryLocation")) $("#mediaSummaryLocation").textContent = locText;

        const mediaSubtaskContainer = $("#mediaSummarySubtasks");
        if (mediaSubtaskContainer) {
            mediaSubtaskContainer.innerHTML = `<strong>Sub-tasks (${subtasks.length})</strong>` +
                subtasks.map((sub, i) => `<div><i>${i + 1}</i><b>${sub.title}</b></div>`).join("");
        }

        // 5. Step 5 Review Summary Card
        if ($("#reviewTaskName")) $("#reviewTaskName").textContent = nameVal;
        if ($("#reviewPriorityBadge")) $("#reviewPriorityBadge").textContent = `${prioVal} Priority`;
        if ($("#reviewTypeBadge")) $("#reviewTypeBadge").textContent = typeVal;
        if ($("#reviewCategory")) $("#reviewCategory").textContent = catVal;
        if ($("#reviewGroup")) $("#reviewGroup").textContent = groupVal;
        if ($("#reviewDescription")) $("#reviewDescription").textContent = descVal;
        if ($("#reviewStartDate")) $("#reviewStartDate").textContent = sDate;
        if ($("#reviewStartTime")) $("#reviewStartTime").textContent = sTime;
        if ($("#reviewDueDate")) $("#reviewDueDate").textContent = $("#timingDueDate") ? $("#timingDueDate").value : "2026-08-28";
        if ($("#reviewDueTime")) $("#reviewDueTime").textContent = dTime;
        if ($("#reviewLocation")) $("#reviewLocation").innerHTML = `${locText} <a href="#taskLocationMap" class="ms-1 text-decoration-none fs-8"><i class="fa-solid fa-map-pin"></i> View</a>`;
        if ($("#reviewAssignmentMode")) $("#reviewAssignmentMode").textContent = assignmentMode === "Group Task" ? "Shared Group Task" : "Distributed into Sub-tasks";
        if ($("#reviewSubtaskCountHeader")) $("#reviewSubtaskCountHeader").textContent = subtasks.length;

        // Subtasks Table in Step 5
        const tbody = $("#reviewSubtasksTableBody");
        if (tbody) {
            tbody.innerHTML = subtasks.map((sub, i) => {
                const prioClass = sub.priority === "High" ? "bg-danger-subtle text-danger" : sub.priority === "Medium" ? "bg-warning-subtle text-warning-emphasis" : "bg-info-subtle text-info-emphasis";
                
                // Smart truncation for large number of workers (>2)
                const maxVisible = 2;
                let workerChips = "";
                if (sub.workers.length <= maxVisible) {
                    workerChips = sub.workers.map(w => `<span class="worker-avatar-chip"><i>${initials(w)}</i>${w}</span>`).join("");
                } else {
                    const visible = sub.workers.slice(0, maxVisible);
                    const extraCount = sub.workers.length - maxVisible;
                    const allNames = sub.workers.join(", ");
                    workerChips = visible.map(w => `<span class="worker-avatar-chip"><i>${initials(w)}</i>${w}</span>`).join("") +
                        `<span class="worker-avatar-chip text-muted bg-light border" title="${allNames}" style="cursor:help;">+${extraCount} more</span>`;
                }

                return `<tr>
                    <td class="ps-3 fw-bold text-muted">${i + 1}</td>
                    <td class="fw-semibold text-dark">${sub.title}</td>
                    <td>${workerChips || '<span class="text-muted fs-8">Unassigned</span>'}</td>
                    <td class="text-nowrap">${sub.date} ${sub.time}</td>
                    <td><span class="badge ${prioClass} px-2 py-1">${sub.priority}</span></td>
                    <td class="pe-3 text-wrap fs-8 text-secondary" style="max-width:220px;">${sub.note || "-"}</td>
                </tr>`;
            }).join("");
        }

        // Instructions list in Step 5
        const instVal = $("#generalInstructions") ? $("#generalInstructions").value : "";
        const instList = $("#reviewInstructionsList");
        if (instList && instVal) {
            const lines = instVal.split('.').map(l => l.trim()).filter(Boolean);
            if (lines.length > 0) {
                instList.innerHTML = lines.map(l => `<li>${l}.</li>`).join("");
            }
        }

        // Attachments in Step 5
        const attCount = $("#reviewAttachmentCount");
        if (attCount) attCount.textContent = attachedFiles.length || 2;

        const attList = $("#reviewAttachmentsList");
        if (attList) {
            if (attachedFiles.length > 0) {
                attList.innerHTML = attachedFiles.map(f => {
                    const isPdf = f.name.toLowerCase().endsWith('.pdf');
                    const iconClass = isPdf ? 'fa-file-pdf text-danger' : 'fa-file-image text-success';
                    const sizeMb = (f.size / (1024 * 1024)).toFixed(1);
                    return `<div class="d-flex align-items-center justify-content-between p-2 rounded border bg-light-subtle">
                        <div class="d-flex align-items-center gap-2 fs-7 overflow-hidden">
                            <i class="fa-solid ${iconClass} fs-5"></i>
                            <div class="text-truncate">
                                <strong class="d-block text-dark text-truncate">${f.name}</strong>
                                <small class="text-muted">${sizeMb > 0 ? sizeMb + ' MB' : 'Attachment'}</small>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-icon btn-light text-primary" type="button" title="Download"><i class="fa-solid fa-download"></i></button>
                    </div>`;
                }).join("");
            }
        }
    }

    function applyAssignmentMode() {
        const selected = $('input[name="assignmentMode"]:checked');
        if (!selected) return;
        assignmentMode = selected.value;

        const sharedInfo = $("#sharedGroupTaskInfo");
        const subtaskSec = $("#distributedSubtaskSection");

        if (assignmentMode === "Group Task") {
            if (sharedInfo) sharedInfo.classList.remove("d-none");
            if (subtaskSec) subtaskSec.classList.add("d-none");
        } else {
            if (sharedInfo) sharedInfo.classList.add("d-none");
            if (subtaskSec) subtaskSec.classList.remove("d-none");
        }
        updateAllSummaries();
    }

    // Step navigation
    function showStep(i) {
        currentStep = Math.max(0, Math.min(i, 4));

        stepContainers.forEach((container, idx) => {
            if (container) {
                container.hidden = (idx !== currentStep);
            }
        });

        stepsNav.forEach((btn, index) => {
            btn.classList.toggle("is-active", index === currentStep);
            btn.classList.toggle("is-complete", index < currentStep);
        });

        if (backBtn) backBtn.style.visibility = currentStep ? "visible" : "hidden";
        if (progressTxt) progressTxt.textContent = `Step ${currentStep + 1} of 5`;

        if (nextBtn) {
            nextBtn.innerHTML = (currentStep === 4)
                ? 'Create Task<i class="fa-solid fa-check ms-2"></i>'
                : 'Next<i class="fa-solid fa-arrow-right ms-2"></i>';
            nextBtn.disabled = false;
        }

        if (currentStep === 1) {
            renderSubtasks();
            applyAssignmentMode();
        } else if (currentStep === 2) {
            initLeafletMap();
        }

        updateAllSummaries();
    }

    // Leaflet map setup for step 3
    function initLeafletMap() {
        const mapBox = $("#taskLocationMap");
        if (!mapBox || mapBox.dataset.mapReady || !window.L) return;
        mapBox.dataset.mapReady = "true";

        leafletMap = L.map("taskLocationMap", { scrollWheelZoom: false }).setView([24.7136, 46.6753], 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(leafletMap);

        mapMarker = L.marker([24.7136, 46.6753], { draggable: true }).addTo(leafletMap);
        mapRadius = L.circle([24.7136, 46.6753], {
            radius: 200,
            color: "#1477ec",
            fillColor: "#1477ec",
            fillOpacity: 0.12
        }).addTo(leafletMap);

        const latInput = $("#taskLatitude");
        const lngInput = $("#taskLongitude");
        const searchInput = $("#taskLocationSearch");
        const feedback = $("#taskLocationFeedback");

        const setLocation = (lat, lng, labelText) => {
            if (latInput) latInput.value = Number(lat).toFixed(6);
            if (lngInput) lngInput.value = Number(lng).toFixed(6);
            mapMarker.setLatLng([lat, lng]);
            mapRadius.setLatLng([lat, lng]);
            leafletMap.setView([lat, lng], 16);
            if (labelText && searchInput) searchInput.value = labelText;
            if (feedback) feedback.textContent = "Location updated. Drag the pin to refine it.";
            if ($("#mapLabel")) $("#mapLabel").textContent = labelText || "Selected location";
            updateAllSummaries();
        };

        mapMarker.on("dragend", (event) => {
            const point = event.target.getLatLng();
            setLocation(point.lat, point.lng);
        });

        if ($("#searchTaskLocation")) {
            $("#searchTaskLocation").addEventListener("click", async () => {
                const query = searchInput ? searchInput.value.trim() : "";
                if (!query) {
                    if (searchInput) searchInput.focus();
                    return;
                }
                if (feedback) feedback.textContent = "Searching for the location...";
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
                        { headers: { Accept: "application/json" } }
                    );
                    const [result] = await response.json();
                    if (!result) throw new Error("No matching location found");
                    setLocation(result.lat, result.lon, result.display_name);
                } catch (error) {
                    if (feedback) feedback.textContent = error.message || "Unable to search for this location.";
                }
            });
        }

        if (searchInput) {
            searchInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    if ($("#searchTaskLocation")) $("#searchTaskLocation").click();
                }
            });
        }

        if ($("#useTaskCurrentLocation")) {
            $("#useTaskCurrentLocation").addEventListener("click", () => {
                if (!navigator.geolocation) {
                    if (feedback) feedback.textContent = "Location access is not supported by this browser.";
                    return;
                }
                if (feedback) feedback.textContent = "Getting your current location...";
                navigator.geolocation.getCurrentPosition(
                    (position) => setLocation(position.coords.latitude, position.coords.longitude, "Current location"),
                    () => { if (feedback) feedback.textContent = "Unable to get your location. Check browser permission and try again."; },
                    { enableHighAccuracy: true, timeout: 10000 }
                );
            });
        }

        window.setTimeout(() => leafletMap.invalidateSize(), 100);
    }

    // Event Bindings
    Object.values(task).forEach((field) => {
        if (!field) return;
        field.addEventListener("input", updateAllSummaries);
        field.addEventListener("change", updateAllSummaries);
    });

    $$('input[name="taskType"]').forEach((el) => el.addEventListener("change", updateAllSummaries));

    if ($("#taskImage")) {
        $("#taskImage").addEventListener("change", (e) => {
            if (e.target.files[0]) {
                const url = URL.createObjectURL(e.target.files[0]);
                if ($("#previewImage")) $("#previewImage").src = url;
                if ($("#assignSummaryImg")) $("#assignSummaryImg").src = url;
                if ($("#timingSummaryImg")) $("#timingSummaryImg").src = url;
                if ($("#mediaSummaryImg")) $("#mediaSummaryImg").src = url;
            }
        });
    }

    $$('input[name="assignmentMode"]').forEach((el) => {
        el.addEventListener("change", applyAssignmentMode);
    });

    if ($("#addSubtask")) {
        $("#addSubtask").onclick = () => {
            subtasks.push({
                title: "New sub-task",
                workers: [],
                date: "2026-08-28",
                time: "09:00",
                priority: "Medium",
                note: ""
            });
            renderSubtasks();
            updateAllSummaries();
        };
    }

    if ($("#loadTemplate")) {
        $("#loadTemplate").onclick = () => {
            subtasks.push({
                title: "Final Quality Check",
                workers: ["Ahmed Saeed"],
                date: "2026-08-28",
                time: "18:00",
                priority: "Low",
                note: "Confirm the finish meets the required standard."
            });
            renderSubtasks();
            updateAllSummaries();
        };
    }

    // Timing & Location bindings
    $$('input[name="timingLocation"]').forEach((input) => {
        input.addEventListener("change", () => {
            const isCustom = $('input[name="timingLocation"]:checked')?.value === "custom";
            if ($("#differentLocation")) $("#differentLocation").hidden = !isCustom;
            if ($("#groupLocation")) $("#groupLocation").hidden = isCustom;
            if ($("#mapLabel")) {
                $("#mapLabel").textContent = isCustom
                    ? ($("#customLocation")?.value || "Custom task location")
                    : "Riyadh, Saudi Arabia";
            }
            updateAllSummaries();
        });
    });

    if ($("#customLocation")) {
        $("#customLocation").addEventListener("input", (e) => {
            if ($('input[name="timingLocation"]:checked')?.value === "custom") {
                if ($("#mapLabel")) $("#mapLabel").textContent = e.target.value || "Custom task location";
                updateAllSummaries();
            }
        });
    }

    if ($("#editGroupLocation")) {
        $("#editGroupLocation").addEventListener("click", () => {
            const customRadio = $('input[value="custom"]');
            if (customRadio) customRadio.checked = true;
            if ($("#differentLocation")) $("#differentLocation").hidden = false;
            if ($("#groupLocation")) $("#groupLocation").hidden = true;
            if ($("#customLocation")) $("#customLocation").focus();
        });
    }

    ["#timingStartDate", "#timingStartTime", "#timingDueDate", "#timingDueTime"].forEach((selector) => {
        const el = $(selector);
        if (el) {
            el.addEventListener("change", () => {
                const sDate = $("#timingStartDate")?.value || "";
                const sTime = $("#timingStartTime")?.value || "";
                const dDate = $("#timingDueDate")?.value || "";
                const dTime = $("#timingDueTime")?.value || "";
                const start = `${sDate}T${sTime}`;
                const due = `${dDate}T${dTime}`;

                if ($("#scheduleOk")) {
                    $("#scheduleOk").innerHTML = new Date(due) >= new Date(start)
                        ? '<i class="fa-solid fa-circle-check me-1"></i>Within schedule'
                        : '<i class="fa-solid fa-triangle-exclamation me-1"></i>Check task timing';
                }
                updateAllSummaries();
            });
        }
    });

    // Media & Attachments
    $$("[data-photo-toggle]").forEach((t) => {
        t.addEventListener("change", () => {
            const countSel = $(`[data-photo-count="${t.dataset.photoToggle}"]`);
            if (countSel) countSel.disabled = !t.checked;
        });
    });

    if ($("#taskAttachments")) {
        $("#taskAttachments").addEventListener("change", (e) => {
            attachedFiles = [...attachedFiles, ...e.target.files];
            renderAttachments();
            $("#taskAttachments").value = "";
        });
    }

    function renderAttachments() {
        const list = $("#attachmentList");
        if (!list) return;
        list.innerHTML = attachedFiles.map((f, i) =>
            `<span class="attachment"><i class="fa-solid fa-file"></i>${f.name}<button data-remove-file="${i}" type="button">×</button></span>`
        ).join("");
    }

    if ($("#attachmentList")) {
        $("#attachmentList").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-remove-file]");
            if (btn) {
                attachedFiles.splice(+btn.dataset.removeFile, 1);
                renderAttachments();
            }
        });
    }

    // Wizard navigation controls
    if (nextBtn) {
        nextBtn.onclick = () => {
            if (currentStep === 4) {
                nextBtn.disabled = true;
                nextBtn.innerHTML = 'Task created<i class="fa-solid fa-check ms-2"></i>';
            } else {
                showStep(currentStep + 1);
            }
        };
    }

    if (backBtn) {
        backBtn.onclick = () => showStep(currentStep - 1);
    }

    stepsNav.forEach((b, i) => {
        b.onclick = () => {
            if (i <= currentStep) showStep(i);
        };
    });

    // Edit Step Buttons in Review Card
    document.addEventListener("click", (e) => {
        const editBtn = e.target.closest(".btn-edit-step");
        if (editBtn && editBtn.dataset.gotoStep !== undefined) {
            showStep(parseInt(editBtn.dataset.gotoStep, 10));
        }
    });

    // Initial setup
    renderSubtasks();
    showStep(0);
});