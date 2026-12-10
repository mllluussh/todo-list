const API_URL = "./daily-tasks.json";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const emptyMessage = document.querySelector("#emptyMessage");
const remainingCount = document.querySelector("#remainingCount");
const todayCount = document.querySelector("#todayCount");
const completedCount = document.querySelector("#completedCount");
const statusText = document.querySelector("#status");
const apiButton = document.querySelector("#apiButton");
const filterButtons = document.querySelectorAll(".filter");

let tasks = [];
let currentFilter = "all";
let dailyIdeas = [];

document.querySelector("#today").textContent =
  new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

function showStatus(message) {
  statusText.textContent = message;
}

function updateStatistics() {
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.filter((task) => !task.completed).length;

  todayCount.textContent = tasks.length;
  completedCount.textContent = completed;
  remainingCount.textContent = active;
}

function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Отметить задачу выполненной");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const titleArea = document.createElement("div");
    titleArea.className = "task-title";
    titleArea.textContent = task.todo;

    if (task.source === "api") {
      const source = document.createElement("span");
      source.className = "task-source";
      source.textContent = "API TASK · С СЕРВЕРА";
      titleArea.append(source);
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "small-button";
    editButton.type = "button";
    editButton.textContent = "Изменить";
    editButton.addEventListener("click", () => {
      const newTitle = prompt("Измени задачу:", task.todo);
      if (newTitle === null) return;
      if (!newTitle.trim()) {
        showStatus("Название задачи не может быть пустым.");
        return;
      }
      task.todo = newTitle.trim();
      saveTasks();
      renderTasks();
      showStatus("Задача обновлена.");
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "small-button delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Удалить";
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((itemTask) => itemTask.id !== task.id);
      saveTasks();
      renderTasks();
      showStatus("Задача удалена из списка.");
    });

    actions.append(editButton, deleteButton);
    item.append(checkbox, titleArea, actions);
    taskList.append(item);
  });

  emptyMessage.hidden = visibleTasks.length !== 0;
  updateStatistics();
}

function addTask(title, source = "local") {
  tasks.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    todo: title,
    completed: false,
    source
  });
  saveTasks();
  renderTasks();
}

async function loadDailyIdeas() {
  try {
    showStatus("Подключаюсь к серверу полезных задач...");
    const response = await fetch(API_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
      throw new Error("Сервер не вернул список задач");
    }

    dailyIdeas = data.tasks;
    showStatus(`API подключён: получено ${dailyIdeas.length} полезных идей с сервера.`);
  } catch (error) {
    dailyIdeas = [];
    showStatus("Не удалось загрузить список идей с сервера. Проверь интернет или запусти сайт через Live Server.");
  }
}

async function getRandomTaskFromAPI() {
  apiButton.disabled = true;
  apiButton.textContent = "Загружаю...";
  showStatus("Выполняю GET-запрос к daily-tasks.json...");

  try {
    const response = await fetch(API_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
      throw new Error("Список задач пуст");
    }

    dailyIdeas = data.tasks;
    const availableTasks = dailyIdeas.filter(
      (idea) => !tasks.some((task) => task.todo === idea.title)
    );
    const choices = availableTasks.length > 0 ? availableTasks : dailyIdeas;
    const selected = choices[Math.floor(Math.random() * choices.length)];

    addTask(selected.title, "api");
    showStatus("Успешно! Случайная полезная задача получена с сервера и добавлена в список.");
  } catch (error) {
    showStatus("Не удалось получить задачу. Убедись, что сайт запущен через сервер и есть подключение к интернету.");
  } finally {
    apiButton.disabled = false;
    apiButton.innerHTML = '<span aria-hidden="true">✦</span> Получить задачу';
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();

  if (!title) return;

  addTask(title);
  taskInput.value = "";
  taskInput.focus();
  showStatus("Твоя задача добавлена.");
});

apiButton.addEventListener("click", getRandomTaskFromAPI);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

function loadSavedTasks() {
  const savedTasks = localStorage.getItem("todoTasks");

  if (!savedTasks) {
    renderTasks();
    return;
  }

  try {
    tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) tasks = [];
  } catch {
    tasks = [];
    localStorage.removeItem("todoTasks");
  }

  renderTasks();
}

loadSavedTasks();
loadDailyIdeas();