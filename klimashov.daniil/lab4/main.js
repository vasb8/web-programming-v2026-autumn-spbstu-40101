// 4.1. Класс курса
class Course {
  constructor(courseId, title, students = []) {
    this.courseId = courseId;
    this.title = title;
    this.students = students;
  }

  addStudent(student) {
    // Не добавляем одного студента дважды на один курс.
    if (this.students.some(item => item.id === student.id)) {
      return false;
    }

    this.students.push(student);
    return true;
  }

  removeStudent(studentId) {
    const index = this.students.findIndex(item => item.id === studentId);
    if (index === -1) {
      return false;
    }

    this.students.splice(index, 1);
    return true;
  }

  get studentCount() {
    return this.students.length;
  }
}

// 4.2. Работа с массивом курсов

// Группировка курсов по количеству студентов.
function groupCoursesByStudentCount(list) {
  const result = {};

  for (const currentCourse of list) {
    const count = currentCourse.studentCount;
    if (result[count] === undefined) {
      result[count] = [];
    }
    result[count].push(currentCourse);
  }

  return result;
}

// Уникальные студенты из всех курсов (уникальность по ID).
function getUniqueStudents(list) {
  const result = [];

  for (const currentCourse of list) {
    for (const student of currentCourse.students) {
      if (!result.some(item => item.id === student.id)) {
        result.push(student);
      }
    }
  }

  return result;
}

// Все курсы, на которых учится студент с заданным ID.
function getCoursesByStudentId(list, studentId) {
  return list.filter(currentCourse =>
    currentCourse.students.some(student => student.id === studentId)
  );
}

// Группировка студентов по курсам: ключ — ID курса.
function groupStudentsByCourse(list) {
  const result = {};

  for (const currentCourse of list) {
    result[currentCourse.courseId] = currentCourse.students;
  }

  return result;
}

// Все курсы с наибольшим количеством студентов.
function getCoursesWithMostStudents(list) {
  if (list.length === 0) {
    return [];
  }

  let max = 0;
  for (const currentCourse of list) {
    if (currentCourse.studentCount > max) {
      max = currentCourse.studentCount;
    }
  }

  return list.filter(currentCourse => currentCourse.studentCount === max);
}

// 4.3. Сохранение и загрузка данных
const STORAGE_KEY = "variant39_lab4_courses";

function loadCourses() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved !== null) {
    try {
      const data = JSON.parse(saved);
      if (Array.isArray(data)) {
        // После JSON.parse создаём настоящие объекты Course с методами.
        return data.map(item => new Course(item.courseId, item.title, item.students));
      }
    } catch (error) {
      console.log("Не удалось прочитать сохранённые данные:", error);
    }
  }

  // Примеры для первого запуска сайта.
  return [
    new Course(1, "JavaScript", [
      { id: 1, name: "Анна" },
      { id: 2, name: "Иван" }
    ]),
    new Course(2, "HTML и CSS", [
      { id: 2, name: "Иван" }
    ]),
    new Course(3, "Python", [
      { id: 1, name: "Анна" },
      { id: 3, name: "Оля" }
    ])
  ];
}

let courses = loadCourses();
let busy = false;

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

// Promise и setTimeout создают задержку 400 миллисекунд.
function delay() {
  return new Promise(resolve => setTimeout(resolve, 400));
}

// Все четыре операции добавления и удаления асинхронные.
async function addCourse(courseId, title) {
  await delay();
  if (courses.some(item => item.courseId === courseId)) {
    throw new Error("Курс с таким ID уже существует");
  }
  courses.push(new Course(courseId, title));
}

async function removeCourse(courseId) {
  await delay();
  courses = courses.filter(item => item.courseId !== courseId);
}

async function addStudentToCourse(courseId, student) {
  await delay();
  const currentCourse = courses.find(item => item.courseId === courseId);
  if (!currentCourse || !currentCourse.addStudent(student)) {
    throw new Error("Студент с таким ID уже есть на курсе");
  }
}

async function removeStudentFromCourse(courseId, studentId) {
  await delay();
  const currentCourse = courses.find(item => item.courseId === courseId);
  if (!currentCourse || !currentCourse.removeStudent(studentId)) {
    throw new Error("Студент не найден на курсе");
  }
}

// Создание HTML-элемента с безопасным текстом.
function makeElement(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function showMessage(text, isError = false) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.className = isError ? "error" : "";
}

function renderCourseOptions() {
  const select = document.getElementById("student-course");
  const selectedId = select.value;
  select.replaceChildren();

  for (const currentCourse of courses) {
    const option = document.createElement("option");
    option.value = currentCourse.courseId;
    option.textContent = `${currentCourse.title} (ID: ${currentCourse.courseId})`;
    select.appendChild(option);
  }

  if (courses.some(item => String(item.courseId) === selectedId)) {
    select.value = selectedId;
  }
}

function renderCourses() {
  const list = document.getElementById("course-list");
  list.replaceChildren();

  if (courses.length === 0) {
    list.appendChild(makeElement("p", "Пока нет курсов. Добавьте первый курс."));
  }

  for (const currentCourse of courses) {
    const card = makeElement("article", "", "card");
    card.appendChild(makeElement("h3", `${currentCourse.title} (ID: ${currentCourse.courseId})`));
    card.appendChild(makeElement("p", `Количество студентов: ${currentCourse.studentCount}`));

    const studentsList = document.createElement("ul");
    if (currentCourse.students.length === 0) {
      studentsList.appendChild(makeElement("li", "Студентов пока нет"));
    }

    for (const student of currentCourse.students) {
      const item = document.createElement("li");
      item.appendChild(makeElement("span", `${student.name} (ID: ${student.id})`));

      const removeButton = makeElement("button", "Удалить студента");
      removeButton.type = "button";
      removeButton.addEventListener("click", () => {
        runAction(
          () => removeStudentFromCourse(currentCourse.courseId, student.id),
          "Студент удалён"
        );
      });

      item.appendChild(removeButton);
      studentsList.appendChild(item);
    }

    card.appendChild(studentsList);

    const removeCourseButton = makeElement("button", "Удалить курс", "delete-course");
    removeCourseButton.type = "button";
    removeCourseButton.addEventListener("click", () => {
      runAction(() => removeCourse(currentCourse.courseId), "Курс удалён");
    });
    card.appendChild(removeCourseButton);

    list.appendChild(card);
  }
}

function renderStatistics() {
  const statistics = document.getElementById("statistics");
  statistics.replaceChildren();

  const byCount = groupCoursesByStudentCount(courses);
  const uniqueStudents = getUniqueStudents(courses);
  const byCourse = groupStudentsByCourse(courses);
  const maxCourses = getCoursesWithMostStudents(courses);

  statistics.appendChild(makeElement("h3", "1. Курсы по количеству студентов"));
  const counts = Object.keys(byCount).sort((a, b) => Number(a) - Number(b));
  if (counts.length === 0) {
    statistics.appendChild(makeElement("p", "Курсов нет"));
  }
  for (const count of counts) {
    const titles = byCount[count].map(item => item.title).join(", ");
    statistics.appendChild(makeElement("p", `${count} студент(ов): ${titles}`));
  }

  statistics.appendChild(makeElement("h3", "2. Уникальные студенты"));
  const names = uniqueStudents.map(item => `${item.name} (ID: ${item.id})`).join(", ");
  statistics.appendChild(makeElement("p", names || "Студентов нет"));

  statistics.appendChild(makeElement("h3", "3. Студенты по курсам"));
  if (courses.length === 0) {
    statistics.appendChild(makeElement("p", "Курсов нет"));
  }
  for (const currentCourse of courses) {
    const students = byCourse[currentCourse.courseId].map(item => item.name).join(", ");
    statistics.appendChild(makeElement("p", `${currentCourse.title}: ${students || "нет студентов"}`));
  }

  statistics.appendChild(makeElement("h3", "4. Курсы с максимальным числом студентов"));
  if (maxCourses.length === 0) {
    statistics.appendChild(makeElement("p", "Курсов нет"));
  } else {
    const titles = maxCourses.map(item => item.title).join(", ");
    statistics.appendChild(makeElement("p", `${titles} — ${maxCourses[0].studentCount} студент(ов)`));
  }
}

function renderSearchResult() {
  const input = document.getElementById("search-id");
  const result = document.getElementById("search-result");
  if (input.value === "") {
    result.textContent = "";
    return;
  }

  const found = getCoursesByStudentId(courses, Number(input.value));
  result.textContent = found.length > 0
    ? `Найденные курсы: ${found.map(item => item.title).join(", ")}`
    : "Студент с таким ID не найден";
}

function render() {
  renderCourseOptions();
  renderCourses();
  renderStatistics();
  renderSearchResult();
  document.querySelectorAll("button").forEach(button => {
    button.disabled = busy || (button.id === "add-student-button" && courses.length === 0);
  });
}

// Одна общая функция для обновления данных после каждой операции.
async function runAction(action, successMessage) {
  if (busy) {
    return false;
  }

  busy = true;
  document.querySelectorAll("button").forEach(button => button.disabled = true);

  let success = false;
  try {
    await action();
    saveCourses();
    showMessage(successMessage);
    success = true;
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    busy = false;
    render();
  }

  return success;
}

// Обработчики форм.
document.getElementById("course-form").addEventListener("submit", async event => {
  event.preventDefault();
  const courseId = Number(document.getElementById("course-id").value);
  const title = document.getElementById("course-title").value.trim();

  if (!Number.isInteger(courseId) || courseId <= 0 || !title) {
    showMessage("Проверьте ID и название курса", true);
    return;
  }

  const success = await runAction(() => addCourse(courseId, title), "Курс добавлен");
  if (success) {
    event.target.reset();
  }
});

document.getElementById("student-form").addEventListener("submit", async event => {
  event.preventDefault();
  const courseId = Number(document.getElementById("student-course").value);
  const studentId = Number(document.getElementById("student-id").value);
  const name = document.getElementById("student-name").value.trim();

  if (!Number.isInteger(studentId) || studentId <= 0 || !name) {
    showMessage("Проверьте ID и имя студента", true);
    return;
  }

  const success = await runAction(
    () => addStudentToCourse(courseId, { id: studentId, name }),
    "Студент добавлен"
  );
  if (success) {
    document.getElementById("student-id").value = "";
    document.getElementById("student-name").value = "";
  }
});

document.getElementById("search-form").addEventListener("submit", event => {
  event.preventDefault();
  renderSearchResult();
});

render();
