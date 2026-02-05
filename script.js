const taskInput = document.getElementById("taskInput");
const taskTime = document.getElementById("taskTime");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Request notification permission
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function notify(task) {
  if (Notification.permission === "granted") {
    new Notification("⏰ Task Reminder", {
      body: `Deadline near: ${task.text}`
    });
  }
}

function scheduleReminder(task) {
  const now = new Date().getTime();
  const taskTimeMs = new Date(task.time).getTime();

  // Notify 5 minutes before deadline
  const reminderTime = taskTimeMs - (5 * 60 * 1000);

  if (reminderTime > now) {
    setTimeout(() => notify(task), reminderTime - now);
  }
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.innerHTML = `<strong>${task.text}</strong><small>${task.time}</small>`;
    if (task.done) info.classList.add("completed");

    const actions = document.createElement("div");

    const doneBtn = document.createElement("button");
    doneBtn.textContent = "✔";
    doneBtn.onclick = () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    };

    actions.append(doneBtn, delBtn);
    li.append(info, actions);
    taskList.appendChild(li);

    if (!task.done && task.time) {
      scheduleReminder(task);
    }
  });
}

addBtn.onclick = () => {
  if (!taskInput.value || !taskTime.value) return;

  const task = {
    text: taskInput.value,
    time: taskTime.value,
    done: false
  };

  tasks.push(task);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskTime.value = "";
};

renderTasks();
