
const form = document.getElementById("form");
const input = document.getElementById("input");
const due = document.getElementById("due");

const statuses = {
  "todo": "To Do",
  "in-progress": "In progress",
  "done": "Done"
};

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Сохраняем и сразу перерисовываем
function update() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

// Отображаем задачи и обновляем статистику
function render() {
  // Очищаем все три колонки
  for (const status in statuses) {
    document.getElementById(status).innerHTML = "";
  }

  // Счётчики задач в колонках
  document.getElementById("todo-count").textContent =
    tasks.filter(t => t.status === "todo").length;

  document.getElementById("progress-count").textContent =
    tasks.filter(t => t.status === "in-progress").length;

  document.getElementById("done-count").textContent =
    tasks.filter(t => t.status === "done").length;

  // Общая статистика Dashboard
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === "done").length;

  const percent = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById("total-count").textContent = total;
  document.getElementById("completed-count").textContent = completed;
  document.getElementById("progress-percent").textContent = percent + "%";

  document.getElementById("progress-fill").style.width = percent + "%";

  // Создаём карточки задач
  for (const task of tasks) {
    const li = document.createElement("li");

    // Название задачи
    const text = document.createElement("p");
    text.textContent = task.description;

    // Список для выбора статуса
    const select = document.createElement("select");

    for (const status in statuses) {
      select.add(new Option(statuses[status], status));
    }

    select.value = task.status;

    select.addEventListener("change", () => {
      task.status = select.value;
      update();
    });

    // Кнопка удаления
    const button = document.createElement("button");
    button.textContent = "Удалить";

    button.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);
      update();
    });

    // Дедлайн
    const deadline = document.createElement("label");
    deadline.textContent = "Срок: ";

    const date = document.createElement("input");
    date.type = "date";
    date.value = task.due || "";

    date.addEventListener("change", () => {
      task.due = date.value;
      update();
    });

    deadline.append(date);

    // Проверяем просроченные задачи
    const today = new Date().toLocaleDateString("sv-SE");

    if (task.due && task.due < today && task.status !== "done") {
      li.classList.add("overdue");
      deadline.append(" просрочено!");
    }

    // Кнопка изменения задачи
    const edit = document.createElement("button");
    edit.textContent = "Изменить";
    edit.style.marginRight = "8px";

    edit.addEventListener("click", () => {
      const newText = prompt("Измените задачу:", task.description);

      // Если нажали Отмена или оставили пустое поле
      if (newText === null || !newText.trim()) return;

      task.description = newText.trim();
      update();
    });

    // Добавляем элементы в карточку
    li.append(text, deadline, select, edit, button);

    // Помещаем задачу в нужную колонку
    document.getElementById(task.status).append(li);
  }
}

// Добавление новой задачи
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = input.value.trim();

  if (!description) return;

  tasks.push({
    id: Date.now(),
    description: description,
    status: "todo",
    due: due.value
  });

  input.value = "";
  due.value = "";

  update();
});

// Первоначальная отрисовка
render();
