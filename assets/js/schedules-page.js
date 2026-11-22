(function () {
    const data = [
        {
            id: "SCH-001",
            name: "Exhibition Team Schedule",
            type: "Fixed",
            days: ["Sun", "Mon", "Tue", "Wed", "Thu"],
            daily: "7.0 hrs",
            weekly: "35.0 hrs",
            status: "Active",
            shifts: [
                ["09:00", "12:00", "0 min", "3.0 hrs"],
                ["13:00", "17:00", "0 min", "4.0 hrs"],
            ],
            notes: "Split shift with a one-hour interval between periods.",
        },
        {
            id: "SCH-002",
            name: "Warehouse Rotation",
            type: "Shift-based",
            days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"],
            daily: "8.0 hrs",
            weekly: "48.0 hrs",
            status: "Active",
            shifts: [
                ["08:00", "12:00", "0 min", "4.0 hrs"],
                ["13:00", "17:00", "0 min", "4.0 hrs"],
            ],
            notes: "Six-day rotating warehouse schedule.",
        },
        {
            id: "SCH-003",
            name: "Event Support Flexible",
            type: "Flexible",
            days: ["Thu", "Fri", "Sat"],
            daily: "6.0 hrs",
            weekly: "18.0 hrs",
            status: "Active",
            shifts: [["16:00", "22:30", "30 min", "6.0 hrs"]],
            notes: "Evening schedule; exact start may vary by event.",
        },
        {
            id: "SCH-004",
            name: "Weekend Coverage",
            type: "Fixed",
            days: ["Fri", "Sat"],
            daily: "8.0 hrs",
            weekly: "16.0 hrs",
            status: "Draft",
            shifts: [["09:00", "17:30", "30 min", "8.0 hrs"]],
            notes: "Draft coverage template for weekend operations.",
        },
    ];
    const allDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        body = document.getElementById("schedulesTableBody"),
        search = document.getElementById("scheduleSearch"),
        type = document.getElementById("scheduleTypeFilter"),
        status = document.getElementById("scheduleStatusFilter");
    if (!body) return;
    const badge = (s) =>
        s === "Active" ? "badge-light-success" : "badge-light-secondary";
    function show(s) {
        document
            .querySelectorAll(".schedule-table tbody tr")
            .forEach((r) =>
                r.classList.toggle("is-selected", r.dataset.id === s.id),
            );
        const map = {
            detailScheduleName: s.name,
            detailScheduleId: s.id,
            detailScheduleType: s.type,
            detailWeeklyHours: s.weekly,
            detailNotes: s.notes,
        };
        Object.entries(map).forEach(
            ([id, v]) => (document.getElementById(id).textContent = v),
        );
        document.getElementById("detailScheduleStatus").innerHTML =
            '<span class="badge ' +
            badge(s.status) +
            '">' +
            s.status +
            "</span>";
        document.getElementById("detailDays").innerHTML = allDays
            .map(
                (d) =>
                    '<span class="' +
                    (s.days.includes(d) ? "is-active" : "") +
                    '"><i class="fa-' +
                    (s.days.includes(d)
                        ? "solid fa-check"
                        : "regular fa-minus") +
                    '"></i>' +
                    d +
                    "</span>",
            )
            .join("");
        document.getElementById("detailShifts").innerHTML = s.shifts
            .map(
                (x, i) =>
                    "<tr><td>" +
                    (i + 1) +
                    "</td><td>" +
                    x[0] +
                    "</td><td>" +
                    x[1] +
                    "</td><td>" +
                    x[2] +
                    "</td><td><strong>" +
                    x[3] +
                    "</strong></td></tr>",
            )
            .join("");
    }
    function render() {
        const q = search.value.toLowerCase(),
            list = data.filter(
                (s) =>
                    (!q ||
                        Object.values(s).join(" ").toLowerCase().includes(q)) &&
                    (!type.value || s.type === type.value) &&
                    (!status.value || s.status === status.value),
            );
        body.innerHTML =
            list
                .map(
                    (s) =>
                        '<tr tabindex="0" data-id="' +
                        s.id +
                        '"><td><strong>' +
                        s.name +
                        '</strong><small class="d-block text-muted">' +
                        s.id +
                        "</small></td><td>" +
                        s.type +
                        "</td><td>" +
                        s.days.length +
                        " days</td><td>" +
                        s.daily +
                        "</td><td>" +
                        s.weekly +
                        '</td><td><span class="badge ' +
                        badge(s.status) +
                        '">' +
                        s.status +
                        '</span></td><td><i class="fa-solid fa-chevron-down text-muted"></i></td></tr>',
                )
                .join("") ||
            '<tr><td colspan="8" class="text-center text-muted py-5">No schedules match these filters.</td></tr>';
        document.getElementById("scheduleCount").textContent =
            "Showing " + list.length + " of " + data.length + " schedules";
        body.querySelectorAll("[data-id]").forEach((r) => {
            const open = () => show(data.find((s) => s.id === r.dataset.id));
            r.addEventListener("click", open);
            r.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    open();
                }
            });
        });
        if (list.length) show(list[0]);
    }
    [search, type, status].forEach((el) =>
        el.addEventListener(el === search ? "input" : "change", render),
    );
    document
        .getElementById("duplicateSchedule")
        .addEventListener(
            "click",
            () => (location.href = "add-schedule.html?duplicate=1"),
        );
    render();
})();
