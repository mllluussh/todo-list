const API_URL = "https://dummyjson.com/todos";
const STORAGE_KEY = "myTasks_v1";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const statusMessage = document.querySelector("#statusMessage");
const filterButtons = document.querySelectorAll(".filter-button");

let tasks = [];
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function showMessage(message) {
  statusMessage.textContent = message;
}

function makeId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

async function sendApiRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error("API request failed");
    return await response.json();
  } catch (error) {
    console.warn("API request:", error.message);
    return null;
  }
}

async function loadTasks() {
  showMessage("Loading tasks from API…");
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (savedTasks) {
    try {
      tasks = JSON.parse(savedTasks);
      showMessage("Your saved tasks are ready.");
      renderTasks();
      return;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const data = await sendApiRequest(`${API_URL}?limit=8&select=id,todo,completed,userId`);
  if (data && Array.isArray(data.todos)) {
    tasks = data.todos.map(item => ({
      id: item.id,
      title: item.todo,
      completed: item.completed
    }));
    saveTasks();
    showMessage("Tasks loaded from DummyJSON API.");
  } else {
    tasks = [
      { id: makeId(), title: "Plan my week", completed: false },
      { id: makeId() + 1, title: "Finish the project layout", completed: false },
      { id: makeId() + 2, title: "Review JavaScript homework", completed: true }
    ];
    saveTasks();
    showMessage("API is unavailable. Demo tasks are shown; you can still use the app.");
  }
  renderTasks();
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter(task => !task.completed);
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  return tasks;
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " is-completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Отметить задачу: ${task.title}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.title = "Изменить задачу";
    editButton.setAttribute("aria-label", "Изменить задачу");
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button delete";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.title = "Удалить задачу";
    deleteButton.setAttribute("aria-label", "Удалить задачу");
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(editButton, deleteButton);
    item.append(checkbox, title, actions);
    taskList.append(item);
  });

  const completed = tasks.filter(task => task.completed).length;
  document.querySelector("#totalCount").textContent = `${tasks.length} tasks`;
  document.querySelector("#completedCount").textContent = `${completed} of ${tasks.length}`;
  document.querySelector("#leftCount").textContent = tasks.length - completed;
  document.querySelector("#listTotal").textContent = `${tasks.length} tasks`;
  emptyState.hidden = visibleTasks.length !== 0;
}

async function addTask(title) {
  const apiResult = await sendApiRequest(`${API_URL}/add`, {
    method: "POST",
    body: JSON.stringify({ todo: title, completed: false, userId: 1 })
  });

  tasks.unshift({
    id: apiResult?.id ?? makeId(),
    title,
    completed: false
  });
  saveTasks();
  renderTasks();
  showMessage(apiResult ? "Task added. API response received." : "Task added and saved in this browser.");
}

async function toggleTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  task.completed = !task.completed;

  await sendApiRequest(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify({ completed: task.completed })
  });

  saveTasks();
  renderTasks();
  showMessage("Task status updated.");
}

async function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  const newTitle = prompt("Enter a new task name:", task.title);
  if (newTitle === null) return;
  const cleanTitle = newTitle.trim();
  if (!cleanTitle) {
    alert("Task name cannot be empty.");
    return;
  }

  task.title = cleanTitle;
  await sendApiRequest(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify({ todo: cleanTitle })
  });
  saveTasks();
  renderTasks();
  showMessage("Task edited.");
}

async function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  await sendApiRequest(`${API_URL}/${id}`, { method: "DELETE" });
  saveTasks();
  renderTasks();
  showMessage("Task deleted.");
}

taskForm.addEventListener("submit", async event => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  taskInput.value = "";
  await addTask(title);
  taskInput.focus();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("is-active", item === button));
    renderTasks();
  });
});

document.querySelector("#todayDate").textContent =
  new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date());

loadTasks();
