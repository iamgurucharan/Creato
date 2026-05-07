const state = {
  token: localStorage.getItem("token") || "",
  user: JSON.parse(localStorage.getItem("user") || "null"),
  projects: [],
  tasks: [],
};

const api = async (url, options = {}) => {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

const el = (id) => document.getElementById(id);

const showAuth = () => {
  el("authSection").classList.remove("hidden");
  el("appSection").classList.add("hidden");
};

const showApp = () => {
  el("authSection").classList.add("hidden");
  el("appSection").classList.remove("hidden");
  el("welcome").innerText = `Welcome ${state.user.name} (${state.user.role})`;
  el("projectForm").classList.toggle("hidden", state.user.role !== "Admin");
};

const renderDashboard = async () => {
  const summary = await api("/api/dashboard");
  el("summary").innerHTML = `
    <span class="badge">Total: ${summary.total}</span>
    <span class="badge">Todo: ${summary.todo}</span>
    <span class="badge">In Progress: ${summary.inProgress}</span>
    <span class="badge">Done: ${summary.done}</span>
    <span class="badge">Overdue: ${summary.overdue}</span>
  `;
};

const renderProjects = async () => {
  state.projects = await api("/api/projects");
  const options = state.projects.map((p) => `<option value="${p._id}">${p.name}</option>`).join("");

  el("projectList").innerHTML = state.projects
    .map(
      (p) => `
      <div class="card">
        <h3>${p.name}</h3>
        <small>Status: ${p.status}</small>
        <p>${p.description || "No description"}</p>
        <small>Team: ${p.team.map((m) => m.name).join(", ") || "None"}</small>
      </div>`
    )
    .join("");

  el("taskProject").innerHTML = `<option value="">Select project</option>${options}`;
};

const renderTasks = async () => {
  state.tasks = await api("/api/tasks");
  const now = new Date();

  el("taskList").innerHTML = state.tasks
    .map((t) => {
      const overdue = t.status !== "Done" && new Date(t.dueDate) < now;
      return `
      <div class="card">
        <h3>${t.title}</h3>
        <small>Project: ${t.project?.name || "N/A"}</small><br />
        <small>Assigned: ${t.assignedTo?.name || "N/A"}</small><br />
        <small>Priority: ${t.priority}</small><br />
        <small>Due: ${new Date(t.dueDate).toLocaleDateString()} ${overdue ? "(Overdue)" : ""}</small>
        <div class="inline">
          <select id="status-${t._id}">
            ${["Todo", "In Progress", "Done"]
              .map((s) => `<option value="${s}" ${t.status === s ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
          <button onclick="updateStatus('${t._id}')">Update</button>
        </div>
      </div>`;
    })
    .join("");
};

const refreshAll = async () => {
  await renderDashboard();
  await renderProjects();
  await renderTasks();
};

const setupAuthForms = () => {
  el("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: el("signupName").value,
        email: el("signupEmail").value,
        password: el("signupPassword").value,
        role: el("signupRole").value,
      };
      const data = await api("/api/auth/signup", { method: "POST", body: JSON.stringify(payload) });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      showApp();
      await refreshAll();
    } catch (error) {
      alert(error.message);
    }
  });

  el("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const payload = {
        email: el("loginEmail").value,
        password: el("loginPassword").value,
      };
      const data = await api("/api/auth/login", { method: "POST", body: JSON.stringify(payload) });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      showApp();
      await refreshAll();
    } catch (error) {
      alert(error.message);
    }
  });
};

const setupProjectForm = () => {
  el("projectForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: el("projectName").value,
        description: el("projectDescription").value,
        status: el("projectStatus").value,
      };
      await api("/api/projects", { method: "POST", body: JSON.stringify(payload) });
      e.target.reset();
      await refreshAll();
    } catch (error) {
      alert(error.message);
    }
  });
};

const setupTaskForm = () => {
  el("taskForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const projectId = el("taskProject").value;
      const project = state.projects.find((p) => p._id === projectId);
      const assignedTo = project?.team[0]?._id;

      if (!assignedTo) {
        alert("Selected project has no team members");
        return;
      }

      const payload = {
        title: el("taskTitle").value,
        description: el("taskDescription").value,
        projectId,
        assignedTo,
        priority: el("taskPriority").value,
        dueDate: el("taskDueDate").value,
      };

      await api("/api/tasks", { method: "POST", body: JSON.stringify(payload) });
      e.target.reset();
      await refreshAll();
    } catch (error) {
      alert(error.message);
    }
  });
};

window.updateStatus = async (taskId) => {
  try {
    const status = el(`status-${taskId}`).value;
    await api(`/api/tasks/${taskId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    await refreshAll();
  } catch (error) {
    alert(error.message);
  }
};

el("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  state.token = "";
  state.user = null;
  showAuth();
});

const init = async () => {
  setupAuthForms();
  setupProjectForm();
  setupTaskForm();

  if (!state.token || !state.user) {
    showAuth();
    return;
  }

  try {
    showApp();
    await refreshAll();
  } catch (error) {
    localStorage.clear();
    showAuth();
  }
};

init();
