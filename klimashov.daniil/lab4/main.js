import {
  Course,
  groupCoursesByStudentCount,
  getUniqueStudents,
  findCoursesByStudent,
  groupStudentsByCourse,
  getCoursesWithMostStudents,
} from "./model.js";

const STORAGE_KEY = "variant39_lab4_courses";

function initialCourses() {
  return [
    new Course(1, "JavaScript", [
      { id: 1, name: "Анна" },
      { id: 2, name: "Иван" },
    ]),
    new Course(2, "HTML и CSS", [{ id: 2, name: "Иван" }]),
    new Course(3, "Python", [
      { id: 1, name: "Анна" },
      { id: 3, name: "Оля" },
    ]),
  ];
}

function loadCourses() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return initialCourses();
  }

  try {
    const data = JSON.parse(saved);
    if (!Array.isArray(data)) {
      return initialCourses();
    }
    return data.map((item) => {
      return new Course(item.courseId, item.title, item.students);
    });
  } catch {
    return initialCourses();
  }
}

let courses = loadCourses();
let busy = false;

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function delay() {
  return new Promise((resolve) => {
    setTimeout(resolve, 400);
  });
}

async function addCourse(courseId, title) {
  await delay();
  if (courses.some((course) => course.courseId === courseId)) {
    throw new Error("Курс с таким ID уже существует");
  }
  courses.push(new Course(courseId, title));
}

async function removeCourse(courseId) {
  await delay();
  courses = courses.filter((course) => course.courseId !== courseId);
}

async function addStudentToCourse(courseId, student) {
  await delay();
  const course = courses.find((item) => item.courseId === courseId);
  if (!course || !course.addStudent(student)) {
    throw new Error("Студент с таким ID уже есть на курсе");
  }
}

async function removeStudentFromCourse(courseId, studentId) {
  await delay();
  const course = courses.find((item) => item.courseId === courseId);
  if (!course || !course.removeStudent(studentId)) {
    throw new Error("Студент не найден на курсе");
  }
}

function makeElement(tag, text = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function showMessage(text, isError = false) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.className = isError ? "message error" : "message";
}

function renderCourseOptions() {
  const select = document.getElementById("student-course");
  const selectedId = select.value;
  select.replaceChildren();

  for (const course of courses) {
    const option = document.createElement("option");
    option.value = course.courseId;
    option.textContent = `${course.title} (ID: ${course.courseId})`;
    select.appendChild(option);
  }

  const found = courses.some((course) => {
    return String(course.courseId) === selectedId;
  });
  if (found) {
    select.value = selectedId;
  }
}

function renderCourses() {
  const list = document.querySelector('[data-testid="entity-list"]');
  list.replaceChildren();

  if (courses.length === 0) {
    list.appendChild(makeElement("p", "Пока нет курсов"));
  }

  for (const course of courses) {
    const card = makeElement("article");
    card.className = "card";
    card.dataset.testid = "entity-card";

    const heading = makeElement("h3");
    heading.textContent = `${course.title} (ID: ${course.courseId})`;
    card.appendChild(heading);

    const count = makeElement("p");
    count.textContent = `Количество студентов: ${course.studentCount}`;
    card.appendChild(count);

    const studentsList = document.createElement("ul");
    if (course.students.length === 0) {
      studentsList.appendChild(makeElement("li", "Студентов пока нет"));
    }

    for (const student of course.students) {
      const item = document.createElement("li");
      const label = `${student.name} (ID: ${student.id})`;
      item.appendChild(makeElement("span", label));

      const button = makeElement("button", "Удалить студента");
      button.type = "button";
      button.dataset.testid = "delete-student";
      button.addEventListener("click", () => {
        const operation = () => {
          return removeStudentFromCourse(course.courseId, student.id);
        };
        runAction(operation, "Студент удалён");
      });
      item.appendChild(button);
      studentsList.appendChild(item);
    }

    card.appendChild(studentsList);

    const deleteButton = makeElement("button", "Удалить курс");
    deleteButton.className = "delete-course";
    deleteButton.type = "button";
    deleteButton.dataset.testid = "delete-entity";
    deleteButton.addEventListener("click", () => {
      const operation = () => removeCourse(course.courseId);
      runAction(operation, "Курс удалён");
    });
    card.appendChild(deleteButton);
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

  const countHeading = "Курсы по количеству студентов";
  statistics.appendChild(makeElement("h3", countHeading));
  const counts = Object.keys(byCount);
  counts.sort((a, b) => Number(a) - Number(b));
  for (const count of counts) {
    const titles = byCount[count].map((course) => course.title);
    const countText = `${count}: ${titles.join(", ")}`;
    statistics.appendChild(makeElement("p", countText));
  }

  statistics.appendChild(makeElement("h3", "Уникальные студенты"));
  const uniqueNames = uniqueStudents.map((student) => {
    return `${student.name} (ID: ${student.id})`;
  });
  const uniqueText = uniqueNames.join(", ") || "Студентов нет";
  statistics.appendChild(makeElement("p", uniqueText));

  statistics.appendChild(makeElement("h3", "Студенты по курсам"));
  for (const course of courses) {
    const students = byCourse[course.courseId];
    const studentNames = students.map((student) => student.name);
    const courseNames = studentNames.join(", ") || "нет студентов";
    const text = `${course.title}: ${courseNames}`;
    statistics.appendChild(makeElement("p", text));
  }

  const maxHeading = "Курсы с максимумом студентов";
  statistics.appendChild(makeElement("h3", maxHeading));
  const maxTitles = maxCourses.map((course) => course.title);
  const maxText = maxTitles.join(", ") || "Курсов нет";
  statistics.appendChild(makeElement("p", maxText));
}

function renderSearchResult() {
  const input = document.getElementById("search-id");
  const result = document.getElementById("search-result");
  if (input.value === "") {
    result.textContent = "";
    return;
  }

  const found = findCoursesByStudent(courses, Number(input.value));
  const titles = found.map((course) => course.title);
  result.textContent = titles.length
    ? `Найденные курсы: ${titles.join(", ")}`
    : "Студент с таким ID не найден";
}

function updateButtons() {
  document.querySelectorAll("button").forEach((button) => {
    button.disabled = busy;
  });
  const addStudentButton = document.getElementById("add-student-button");
  if (courses.length === 0) {
    addStudentButton.disabled = true;
  }
}

function render() {
  renderCourseOptions();
  renderCourses();
  renderStatistics();
  renderSearchResult();
  updateButtons();
}

async function runAction(operation, successMessage) {
  if (busy) {
    return false;
  }

  busy = true;
  // Не вызываем render() до задержки: карточка должна остаться на месте.
  updateButtons();
  try {
    await operation();
    saveCourses();
    showMessage(successMessage);
    render();
    return true;
  } catch (error) {
    showMessage(error.message, true);
    return false;
  } finally {
    busy = false;
    updateButtons();
  }
}

const courseForm = document.getElementById("course-form");
courseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const courseId = Number(document.getElementById("course-id").value);
  const title = document.getElementById("course-title").value.trim();

  if (!Number.isInteger(courseId) || courseId <= 0 || !title) {
    showMessage("Проверьте ID и название курса", true);
    return;
  }

  const operation = () => addCourse(courseId, title);
  if (await runAction(operation, "Курс добавлен")) {
    courseForm.reset();
  }
});

const studentForm = document.getElementById("student-form");
studentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const courseId = Number(document.getElementById("student-course").value);
  const studentId = Number(document.getElementById("student-id").value);
  const name = document.getElementById("student-name").value.trim();

  if (!Number.isInteger(studentId) || studentId <= 0 || !name) {
    showMessage("Проверьте ID и имя студента", true);
    return;
  }

  const student = { id: studentId, name };
  const operation = () => addStudentToCourse(courseId, student);
  if (await runAction(operation, "Студент добавлен")) {
    document.getElementById("student-id").value = "";
    document.getElementById("student-name").value = "";
  }
});

const searchForm = document.getElementById("search-form");
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderSearchResult();
});

render();
