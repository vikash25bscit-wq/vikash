(() => {
  const STORAGE_KEY = "recoveranova_incidents_v1";
  const THEME_KEY = "recoveranova_theme";

  const defaultIncidents = [
    {
      id: "INC-101",
      title: "Coastal Storm Surge Flooding",
      type: "Flood",
      severity: "critical",
      location: "Coastal Zone A",
      affected: 420,
      status: "Active",
      x: 115,
      y: 235
    },
    {
      id: "INC-102",
      title: "Northern Ridge Wildfire",
      type: "Wildfire",
      severity: "critical",
      location: "Sector North",
      affected: 185,
      status: "Responding",
      x: 210,
      y: 78
    },
    {
      id: "INC-103",
      title: "Substation Power Outage",
      type: "Medical",
      severity: "high",
      location: "Sector East",
      affected: 90,
      status: "Responding",
      x: 470,
      y: 120
    },
    {
      id: "INC-104",
      title: "Highway Bridge Landslide",
      type: "Earthquake",
      severity: "moderate",
      location: "Sector South",
      affected: 45,
      status: "Active",
      x: 430,
      y: 245
    }
  ];

  const shelters = [
    { name: "Central Civic Arena", occupied: 380, capacity: 450, zone: "Sector Central" },
    { name: "Northview High Gym", occupied: 165, capacity: 250, zone: "Sector North" },
    { name: "Harbor Community Hall", occupied: 290, capacity: 300, zone: "Coastal Zone" },
    { name: "Eastside Relief Center", occupied: 110, capacity: 220, zone: "Sector East" }
  ];

  const teams = [
    { id: "RT-Alpha", name: "Swift Water Rescue", members: 14, status: "Deployed", zone: "Coastal Zone A" },
    { id: "RT-Bravo", name: "Wildfire Containment", members: 22, status: "Deployed", zone: "Sector North" },
    { id: "RT-Charlie", name: "Mobile Medical Unit", members: 10, status: "Standby", zone: "Base HQ" },
    { id: "RT-Delta", name: "Structural Assessment", members: 8, status: "Deployed", zone: "Sector South" }
  ];

  let incidents = loadIncidents();
  let activeFilter = "all";
  let searchQuery = "";

  // DOM References
  const incidentList = document.getElementById("incidentList");
  const shelterList = document.getElementById("shelterList");
  const teamList = document.getElementById("teamList");
  const mapPins = document.getElementById("mapPins");
  const mapHint = document.getElementById("mapHint");
  const kpiActive = document.getElementById("kpiActive");
  const kpiCriticalCount = document.getElementById("kpiCriticalCount");
  const kpiSheltered = document.getElementById("kpiSheltered");
  const kpiCapacityMeta = document.getElementById("kpiCapacityMeta");
  const kpiTeams = document.getElementById("kpiTeams");
  const alertBanner = document.getElementById("alertBanner");
  const searchInput = document.getElementById("searchInput");
  const liveClock = document.getElementById("liveClock");
  const themeToggle = document.getElementById("themeToggle");
  const reportModal = document.getElementById("reportModal");
  const openReportBtn = document.getElementById("openReportBtn");
  const closeReportBtn = document.getElementById("closeReportBtn");
  const cancelReportBtn = document.getElementById("cancelReportBtn");
  const reportForm = document.getElementById("reportForm");
  const toastContainer = document.getElementById("toastContainer");

  function loadIncidents() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return [...defaultIncidents];
  }

  function saveIncidents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function severityColor(severity) {
    if (severity === "critical") return "#ef4444";
    if (severity === "high") return "#f97316";
    return "#eab308";
  }

  function getFilteredIncidents() {
    return incidents.filter((inc) => {
      const matchesFilter = activeFilter === "all" || inc.severity === activeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        inc.title.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q) ||
        inc.type.toLowerCase().includes(q) ||
        inc.id.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }

  function renderKPIs() {
    const openIncidents = incidents.filter((i) => i.status !== "Resolved");
    const criticalCount = openIncidents.filter((i) => i.severity === "critical").length;
    const totalOccupied = shelters.reduce((sum, s) => sum + s.occupied, 0);
    const totalCap = shelters.reduce((sum, s) => sum + s.capacity, 0);
    const deployedTeams = teams.filter((t) => t.status === "Deployed").length;

    kpiActive.textContent = openIncidents.length;
    kpiCriticalCount.textContent = `${criticalCount} critical`;
    kpiSheltered.textContent = totalOccupied.toLocaleString();
    kpiCapacityMeta.textContent = `of ${totalCap.toLocaleString()} capacity across ${shelters.length} shelters`;
    kpiTeams.textContent = `${deployedTeams}/${teams.length}`;

    if (criticalCount > 0) {
      alertBanner.hidden = false;
      alertBanner.innerHTML = `<strong>ALERT:</strong> ${criticalCount} Critical Incident${criticalCount > 1 ? "s" : ""} Require Immediate Dispatch`;
    } else {
      alertBanner.hidden = true;
    }
  }

  function renderMap() {
    mapPins.innerHTML = "";
    getFilteredIncidents().forEach((inc) => {
      if (inc.status === "Resolved") return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.style.cursor = "pointer";

      const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      ring.setAttribute("cx", inc.x);
      ring.setAttribute("cy", inc.y);
      ring.setAttribute("r", inc.severity === "critical" ? "13" : "10");
      ring.setAttribute("fill", severityColor(inc.severity));
      ring.setAttribute("opacity", "0.28");

      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", inc.x);
      dot.setAttribute("cy", inc.y);
      dot.setAttribute("r", "5.5");
      dot.setAttribute("fill", severityColor(inc.severity));
      dot.setAttribute("stroke", "#ffffff");
      dot.setAttribute("stroke-width", "1.5");

      g.appendChild(ring);
      g.appendChild(dot);
      g.addEventListener("click", () => {
        mapHint.textContent = `${inc.id} • ${inc.title} (${inc.location}) — ${inc.affected} affected • Status: ${inc.status}`;
      });
      mapPins.appendChild(g);
    });
  }

  function renderIncidents() {
    const filtered = getFilteredIncidents();
    if (!filtered.length) {
      incidentList.innerHTML = `<div class="list-item"><span class="item-meta">No incidents match your current filter.</span></div>`;
      return;
    }

    incidentList.innerHTML = filtered
      .map(
        (inc) => `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">${inc.title}</span>
          <span class="item-meta">${inc.id} • ${inc.type} • ${inc.location} • ${inc.affected} affected</span>
        </div>
        <div class="item-actions">
          <span class="badge badge-${inc.status === "Resolved" ? "resolved" : inc.severity}">
            ${inc.status === "Resolved" ? "Resolved" : inc.severity}
          </span>
          <button class="btn btn-ghost btn-sm" data-action="cycle" data-id="${inc.id}" type="button">
            ${inc.status === "Active" ? "Dispatch" : inc.status === "Responding" ? "Resolve" : "Reopen"}
          </button>
        </div>
      </div>`
      )
      .join("");
  }

  function renderShelters() {
    shelterList.innerHTML = shelters
      .map((s) => {
        const pct = Math.min(100, Math.round((s.occupied / s.capacity) * 100));
        return `
        <div class="list-item shelter-item">
          <div class="shelter-top">
            <strong>${s.name}</strong>
            <span>${s.occupied}/${s.capacity} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${pct >= 85 ? "high-load" : ""}" style="width:${pct}%"></div>
          </div>
          <span class="item-meta">${s.zone}</span>
        </div>`;
      })
      .join("");
  }

  function renderTeams() {
    teamList.innerHTML = teams
      .map(
        (t) => `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">${t.name}</span>
          <span class="item-meta">${t.id} • ${t.members} personnel • ${t.zone}</span>
        </div>
        <button class="btn btn-ghost btn-sm" data-team="${t.id}" type="button">
          ${t.status === "Deployed" ? "Deployed" : "Standby"}
        </button>
      </div>`
      )
      .join("");
  }

  function renderAll() {
    renderKPIs();
    renderMap();
    renderIncidents();
    renderShelters();
    renderTeams();
  }

  // Event Listeners
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeFilter = chip.dataset.filter;
      renderIncidents();
      renderMap();
    });
  });

  document.querySelectorAll(".nav-item").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  });

  document.querySelectorAll(".recovery-card").forEach((card) => {
    card.addEventListener("click", () => {
      showToast(card.dataset.recovery);
      if (card.dataset.scroll) {
        const target = document.querySelector(card.dataset.scroll);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderIncidents();
    renderMap();
  });

  incidentList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action='cycle']");
    if (!btn) return;
    const inc = incidents.find((i) => i.id === btn.dataset.id);
    if (!inc) return;
    inc.status =
      inc.status === "Active" ? "Responding" : inc.status === "Responding" ? "Resolved" : "Active";
    saveIncidents();
    renderAll();
    showToast(`${inc.id} updated to ${inc.status}.`);
  });

  teamList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-team]");
    if (!btn) return;
    const team = teams.find((t) => t.id === btn.dataset.team);
    if (!team) return;
    team.status = team.status === "Deployed" ? "Standby" : "Deployed";
    renderKPIs();
    renderTeams();
    showToast(`${team.name} set to ${team.status}.`);
  });

  function openModal() {
    reportModal.hidden = false;
    document.getElementById("incTitle").focus();
  }

  function closeModal() {
    reportModal.hidden = true;
    reportForm.reset();
  }

  openReportBtn.addEventListener("click", openModal);
  closeReportBtn.addEventListener("click", closeModal);
  cancelReportBtn.addEventListener("click", closeModal);
  reportModal.addEventListener("click", (e) => {
    if (e.target === reportModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !reportModal.hidden) closeModal();
  });

  reportForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newInc = {
      id: `INC-${101 + incidents.length}`,
      title: document.getElementById("incTitle").value.trim(),
      type: document.getElementById("incType").value,
      severity: document.getElementById("incSeverity").value,
      location: document.getElementById("incLocation").value.trim(),
      affected: Number(document.getElementById("incAffected").value) || 0,
      status: "Active",
      x: Math.floor(60 + Math.random() * 480),
      y: Math.floor(50 + Math.random() * 220)
    };
    incidents.unshift(newInc);
    saveIncidents();
    renderAll();
    closeModal();
    showToast(`Alert dispatched: ${newInc.title}`);
  });

  // Theme Toggle
  if (localStorage.getItem(THEME_KEY) === "light") {
    document.body.classList.add("light-theme");
  }
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
  });

  // Recovery Task Board
  const TASKS_KEY = "recoveranova_tasks_v1";
  const defaultTasks = [
    { id: "T-1", title: "Inspect coastal seawall breach", priority: "high", status: "pending", assignee: "RT-Alpha" },
    { id: "T-2", title: "Distribute 500 water kits to Harbor Hall", priority: "moderate", status: "in-progress", assignee: "RT-Charlie" },
    { id: "T-3", title: "Restore backup generator at Sector East", priority: "high", status: "in-progress", assignee: "RT-Delta" },
    { id: "T-4", title: "Verify shelter check-in logs", priority: "low", status: "completed", assignee: "Base HQ" }
  ];

  let tasks = (() => {
    try {
      const saved = localStorage.getItem(TASKS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [...defaultTasks];
  })();

  const taskForm = document.getElementById("taskForm");
  const taskInput = document.getElementById("taskInput");
  const taskPriority = document.getElementById("taskPriority");
  const colPending = document.getElementById("tasksPending");
  const colInProgress = document.getElementById("tasksInProgress");
  const colCompleted = document.getElementById("tasksCompleted");
  const taskSearchInput = document.getElementById("taskSearchInput");
  let taskQuery = "";

  if (taskSearchInput) {
    taskSearchInput.addEventListener("input", (e) => {
      taskQuery = e.target.value.trim().toLowerCase();
      renderTaskBoard();
    });
  }

  function saveTasks() {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }

  function renderTaskBoard() {
    if (!colPending) return;
    const pendingItems = tasks.filter((t) => t.status === "pending");
    const ongoingItems = tasks.filter((t) => t.status === "in-progress");
    const completedItems = tasks.filter((t) => t.status === "completed");

    const elTotal = document.getElementById("taskTotalBadge");
    const elPending = document.getElementById("statusPendingCount");
    const elOngoing = document.getElementById("statusOngoingCount");
    const elCompleted = document.getElementById("statusCompletedCount");
    if (elTotal) elTotal.textContent = `${tasks.length} total tasks`;
    if (elPending) elPending.textContent = pendingItems.length;
    if (elOngoing) elOngoing.textContent = ongoingItems.length;
    if (elCompleted) elCompleted.textContent = completedItems.length;

    const renderCol = (container, status, nextLabel) => {
      const items = tasks.filter(
        (t) =>
          t.status === status &&
          (!taskQuery ||
            t.title.toLowerCase().includes(taskQuery) ||
            (t.assignee || "").toLowerCase().includes(taskQuery) ||
            t.priority.toLowerCase().includes(taskQuery))
      );
      container.innerHTML = items.length
        ? items
            .map(
              (t) => `
          <div class="task-card">
            <div class="task-card-top">
              <span>${t.title}</span>
              <span class="badge badge-${t.priority === "high" ? "critical" : t.priority === "moderate" ? "moderate" : "info"}">${t.priority}</span>
            </div>
            <span class="item-meta">Assigned: ${t.assignee || "Unassigned"}</span>
            <div class="task-card-actions">
              <button class="btn btn-ghost btn-sm" data-task-edit="${t.id}" type="button">Edit</button>
              <button class="btn btn-ghost btn-sm" data-task-move="${t.id}" type="button">${nextLabel}</button>
              <button class="btn btn-ghost btn-sm" data-task-del="${t.id}" type="button">&times;</button>
            </div>
          </div>`
            )
            .join("")
        : `<span class="item-meta">No tasks</span>`;
    };
    renderCol(colPending, "pending", "Start →");
    renderCol(colInProgress, "in-progress", "Done ✓");
    renderCol(colCompleted, "completed", "Reopen");
  }

  if (taskForm) {
    taskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = taskInput.value.trim();
      if (!title) return;
      const assignee = (document.getElementById("taskAssignee")?.value || "").trim() || "Unassigned";
      tasks.unshift({
        id: `T-${Date.now().toString().slice(-4)}`,
        title,
        priority: taskPriority.value,
        status: "pending",
        assignee
      });
      saveTasks();
      renderTaskBoard();
      taskForm.reset();
      showToast(`Task added: ${title}`);
    });

    document.querySelector(".task-board").addEventListener("click", (e) => {
      const editBtn = e.target.closest("button[data-task-edit]");
      const moveBtn = e.target.closest("button[data-task-move]");
      const delBtn = e.target.closest("button[data-task-del]");
      if (editBtn) {
        const task = tasks.find((t) => t.id === editBtn.dataset.taskEdit);
        if (!task) return;
        const updated = prompt("Edit recovery task title:", task.title);
        if (updated && updated.trim()) {
          task.title = updated.trim();
          saveTasks();
          renderTaskBoard();
          showToast(`Task updated: ${task.title}`);
        }
      } else if (moveBtn) {
        const task = tasks.find((t) => t.id === moveBtn.dataset.taskMove);
        if (task) {
          task.status =
            task.status === "pending" ? "in-progress" : task.status === "in-progress" ? "completed" : "pending";
          saveTasks();
          renderTaskBoard();
        }
      } else if (delBtn) {
        tasks = tasks.filter((t) => t.id !== delBtn.dataset.taskDel);
        saveTasks();
        renderTaskBoard();
      }
    });
  }

  const clearCompletedTasksBtn = document.getElementById("clearCompletedTasksBtn");
  if (clearCompletedTasksBtn) {
    clearCompletedTasksBtn.addEventListener("click", () => {
      const before = tasks.length;
      tasks = tasks.filter((t) => t.status !== "completed");
      const removed = before - tasks.length;
      if (removed > 0) {
        saveTasks();
        renderTaskBoard();
        showToast(`Deleted ${removed} completed task${removed > 1 ? "s" : ""}.`);
      } else {
        showToast("No completed tasks to clear.");
      }
    });
  }

  // Recovery Activities Checklist
  const CHECKLIST_KEY = "recoveranova_checklist_v1";
  const defaultChecklist = [
    { id: "A-1", text: "Activate emergency communication channels", done: true },
    { id: "A-2", text: "Conduct headcount at all active shelters", done: true },
    { id: "A-3", text: "Clear debris from primary evacuation roads", done: false },
    { id: "A-4", text: "Deploy potable water tankers to Sector South", done: false },
    { id: "A-5", text: "Complete structural safety inspection of bridges", done: false },
    { id: "A-6", text: "Publish daily recovery situation report (SITREP)", done: false }
  ];

  let checklist = (() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [...defaultChecklist];
  })();

  const activityChecklist = document.getElementById("activityChecklist");
  const checklistProgress = document.getElementById("checklistProgress");
  const activityForm = document.getElementById("activityForm");
  const activityInput = document.getElementById("activityInput");

  function renderChecklist() {
    if (!activityChecklist) return;
    const doneCount = checklist.filter((a) => a.done).length;
    if (checklistProgress) {
      checklistProgress.textContent = `${doneCount}/${checklist.length} done`;
    }
    activityChecklist.innerHTML = checklist
      .map(
        (item) => `
      <div class="list-item">
        <label style="display:flex;align-items:center;gap:0.65rem;cursor:pointer;flex:1;">
          <input type="checkbox" data-check-id="${item.id}" ${item.done ? "checked" : ""} />
          <span style="${item.done ? "text-decoration:line-through;color:var(--muted);" : ""}">${item.text}</span>
        </label>
        <div class="item-actions">
          <span class="badge ${item.done ? "badge-resolved" : "badge-warning"}">${item.done ? "Done" : "Pending"}</span>
          <button class="btn btn-ghost btn-sm" data-check-del="${item.id}" type="button" aria-label="Delete activity">&times;</button>
        </div>
      </div>`
      )
      .join("");
  }

  if (activityForm) {
    activityForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = activityInput.value.trim();
      if (!text) return;
      checklist.unshift({
        id: `A-${Date.now().toString().slice(-4)}`,
        text,
        done: false
      });
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist));
      renderChecklist();
      activityForm.reset();
      showToast(`New recovery activity added: ${text}`);
    });
  }

  if (activityChecklist) {
    activityChecklist.addEventListener("change", (e) => {
      const box = e.target.closest("input[data-check-id]");
      if (!box) return;
      const item = checklist.find((a) => a.id === box.dataset.checkId);
      if (!item) return;
      item.done = box.checked;
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist));
      renderChecklist();
    });

    activityChecklist.addEventListener("click", (e) => {
      const delBtn = e.target.closest("button[data-check-del]");
      if (!delBtn) return;
      checklist = checklist.filter((a) => a.id !== delBtn.dataset.checkDel);
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist));
      renderChecklist();
      showToast("Recovery activity deleted.");
    });
  }

  // Disaster Preparedness Checklist
  const PREP_KEY = "recoveranova_prep_v1";
  const defaultPrep = [
    { id: "P-1", text: "72-hour emergency go-bag packed", done: true },
    { id: "P-2", text: "First-aid kit and essential medications stocked", done: true },
    { id: "P-3", text: "Backup power banks and flashlights charged", done: false },
    { id: "P-4", text: "Printed emergency contact directory ready", done: true },
    { id: "P-5", text: "Minimum 3-day drinking water supply stored", done: false },
    { id: "P-6", text: "Copies of vital IDs sealed in waterproof pouch", done: false }
  ];

  let prepList = (() => {
    try {
      const saved = localStorage.getItem(PREP_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [...defaultPrep];
  })();

  const prepChecklist = document.getElementById("prepChecklist");
  const prepProgress = document.getElementById("prepProgress");

  function renderPrepChecklist() {
    if (!prepChecklist) return;
    const done = prepList.filter((i) => i.done).length;
    const pct = prepList.length ? Math.round((done / prepList.length) * 100) : 0;
    if (prepProgress) prepProgress.textContent = `${pct}% ready`;
    prepChecklist.innerHTML = prepList
      .map(
        (item) => `
      <label class="list-item" style="cursor:pointer;">
        <span style="display:flex;align-items:center;gap:0.65rem;">
          <input type="checkbox" data-prep-id="${item.id}" ${item.done ? "checked" : ""} />
          <span style="${item.done ? "text-decoration:line-through;color:var(--muted);" : ""}">${item.text}</span>
        </span>
        <span class="badge ${item.done ? "badge-resolved" : "badge-info"}">${item.done ? "Ready" : "Needed"}</span>
      </label>`
      )
      .join("");
  }

  if (prepChecklist) {
    prepChecklist.addEventListener("change", (e) => {
      const box = e.target.closest("input[data-prep-id]");
      if (!box) return;
      const item = prepList.find((i) => i.id === box.dataset.prepId);
      if (!item) return;
      item.done = box.checked;
      localStorage.setItem(PREP_KEY, JSON.stringify(prepList));
      renderPrepChecklist();
    });
  }

  // Emergency Contacts
  const CONTACTS_KEY = "recoveranova_contacts_v1";
  const defaultContacts = [
    { id: "C-1", name: "National Emergency", role: "All-Hazard Hotline", phone: "112" },
    { id: "C-2", name: "Fire & Rescue HQ", role: "Fire Response", phone: "101" },
    { id: "C-3", name: "Ambulance Control", role: "Medical Emergency", phone: "108" },
    { id: "C-4", name: "Disaster Helpline", role: "Relief Coordination", phone: "1070" }
  ];

  let contacts = (() => {
    try {
      const saved = localStorage.getItem(CONTACTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [...defaultContacts];
  })();

  const contactList = document.getElementById("contactList");
  const contactForm = document.getElementById("contactForm");

  function renderContacts() {
    if (!contactList) return;
    contactList.innerHTML = contacts.length
      ? contacts
          .map(
            (c) => `
        <div class="list-item">
          <div class="item-main">
            <span class="item-title">${c.name}</span>
            <span class="item-meta">${c.role}</span>
          </div>
          <div class="item-actions">
            <a class="btn btn-ghost btn-sm" href="tel:${c.phone}" style="text-decoration:none;">📞 ${c.phone}</a>
            <button class="btn btn-ghost btn-sm" data-contact-del="${c.id}" type="button" aria-label="Delete contact">&times;</button>
          </div>
        </div>`
          )
          .join("")
      : `<div class="list-item"><span class="item-meta">No emergency contacts saved yet.</span></div>`;
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const role = document.getElementById("contactRole").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      if (!name || !phone) return;
      contacts.unshift({ id: `C-${Date.now().toString().slice(-4)}`, name, role, phone });
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
      renderContacts();
      contactForm.reset();
      showToast(`Saved contact: ${name}`);
    });
  }

  if (contactList) {
    contactList.addEventListener("click", (e) => {
      const delBtn = e.target.closest("button[data-contact-del]");
      if (!delBtn) return;
      contacts = contacts.filter((c) => c.id !== delBtn.dataset.contactDel);
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
      renderContacts();
      showToast("Contact removed.");
    });
  }

  // Notifications & Recovery Updates
  const notifications = [
    { id: "N-1", title: "High tide warning issued for Coastal Zone A", time: "5 min ago", level: "critical", read: false },
    { id: "N-2", title: "Medical supply convoy arrived at Harbor Hall", time: "18 min ago", level: "info", read: false },
    { id: "N-3", title: "Power restoration 70% complete in Sector East", time: "42 min ago", level: "success", read: false }
  ];

  const notifList = document.getElementById("notificationList");
  const notifUnreadBadge = document.getElementById("notifUnreadBadge");
  const markAllReadBtn = document.getElementById("markAllReadBtn");

  function renderNotifications() {
    if (!notifList) return;
    const unread = notifications.filter((n) => !n.read).length;
    if (notifUnreadBadge) {
      notifUnreadBadge.textContent = unread > 0 ? `${unread} unread` : "All caught up";
      notifUnreadBadge.className = `badge ${unread > 0 ? "badge-warning" : "badge-resolved"}`;
    }
    notifList.innerHTML = notifications
      .map(
        (n) => `
      <div class="list-item" style="opacity:${n.read ? "0.65" : "1"};">
        <div class="item-main">
          <span class="item-title">${n.title}</span>
          <span class="item-meta">${n.time}</span>
        </div>
        <span class="badge badge-${n.level}">${n.read ? "Read" : n.level}</span>
      </div>`
      )
      .join("");
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
      notifications.forEach((n) => (n.read = true));
      renderNotifications();
      showToast("All notifications marked as read.");
    });
  }

  // Live Clock
  function updateClock() {
    liveClock.textContent = new Date().toLocaleTimeString();
  }
  updateClock();
  setInterval(updateClock, 1000);

  renderAll();
  renderTaskBoard();
  renderChecklist();
  renderPrepChecklist();
  renderContacts();
  renderNotifications();
})();
