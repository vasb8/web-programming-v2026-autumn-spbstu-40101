import {
  Course,
  groupCoursesByStudentCount,
  getUniqueStudents,
  getCoursesByStudentId,
  groupStudentsByCourse,
  getCoursesWithMostStudents,
} from "./model.js";

const STORAGE_KEY = "variant39_lab4_courses";

function loadCourses() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) {
    try {
      const data = JSON.parse(saved);
      if (Array.isArray(data)) {
        return data.map(
          (item) => new Course(item.courseId, item.title, item.students),
        );
      }
    } catch {
      // Если данные повреждены, покажем начальные примеры.
    }
  }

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

let courses = loadCourses();
let busy = false;

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function delay() {
  return new Promise((resolve) => setTimeout(resolve, 400));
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

function makeElement(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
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

  if (courses.some((course) => String(course.courseId) === selectedId)) {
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
    const card = makeElement("article", "", "card");
    card.dataset.testid = "entity-card";
    card.appendChild(
      makeElement("h3", `${course.title} (ID: ${course.courseId})`),
    );
    card.appendChild(
      makeElement("p", `Количество студентов: ${course.studentCount}`),
    );

    const studentsList = document.createElement("ul");
    if (course.students.length === 0) {
      studentsList.appendChild(makeElement("li", "Студентов пока нет"));
    }

    for (const student of course.students) {
      const item = document.createElement("li");
      item.appendChild(
        makeElement("span", `${student.name} (ID: ${student.id})`),
      );

      const button = makeElement("button", "Удалить студента");
      button.type = "button";
      button.dataset.testid = "delete-student";
      button.addEventListener("click", () => {
        runAction(
          () => removeStudentFromCourse(course.courseId, student.id),
          "Студент удалён",
        );
      });
      item.appendChild(button);
      studentsList.appendChild(item);
    }

    card.appendChild(studentsList);

    const deleteButton = makeElement("button", "Удалить курс", "delete-course");
    deleteButton.type = "button";
    deleteButton.dataset.testid = "delete-entity";
    deleteButton.addEventListener("click", () => {
      runAction(() => removeCourse(course.courseId), "Курс удалён");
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

  statistics.appendChild(makeElement("h3", "Курсы по количеству студентов"));
  for (const count of Object.keys(byCount).sort(
    (a, b) => Number(a) - Number(b),
  )) {
    const titles = byCount[count].map((course) => course.title).join(", ");
    statistics.appendChild(makeElement("p", `${count}: ${titles}`));
  }

  statistics.appendChild(makeElement("h3", "Уникальные студенты"));
  const names = uniqueStudents
    .map((student) => `${student.name} (ID: ${student.id})`)
    .join(", ");
  statistics.appendChild(makeElement("p", names || "Студентов нет"));

  statistics.appendChild(makeElement("h3", "Студенты по курсам"));
  for (const course of courses) {
    const students = byCourse[course.courseId]
      .map((student) => student.name)
      .join(", ");
    statistics.appendChild(
      makeElement("p", `${course.title}: ${students || "нет студентов"}`),
    );
  }

  statistics.appendChild(makeElement("h3", "Курсы с максимумом студентов"));
  const maxTitles = maxCourses.map((course) => course.title).join(", ");
  statistics.appendChild(makeElement("p", maxTitles || "Курсов нет"));
}

function renderSearchResult() {
  const input = document.getElementById("search-id");
  const result = document.getElementById("search-result");
  if (input.value === "") {
    result.textContent = "";
    return;
  }

  const found = getCoursesByStudentId(courses, Number(input.value));
  result.textContent = found.length
    ? `Найденные курсы: ${found.map((course) => course.title).join(", ")}`
    : "Студент с таким ID не найден";
}

function render() {
  renderCourseOptions();
  renderCourses();
  renderStatistics();
  renderSearchResult();
  document.querySelectorAll("button").forEach((button) => {
    button.disabled =
      busy || (button.id === "add-student-button" && courses.length === 0);
  });
}

async function runAction(action, successMessage) {
  if (busy) {
    return false;
  }

  busy = true;
  render();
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

document
  .getElementById("course-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    const courseId = Number(document.getElementById("course-id").value);
    const title = document.getElementById("course-title").value.trim();

    if (!Number.isInteger(courseId) || courseId <= 0 || !title) {
      showMessage("Проверьте ID и название курса", true);
      return;
    }

    if (await runAction(() => addCourse(courseId, title), "Курс добавлен")) {
      event.target.reset();
    }
  });

document
  .getElementById("student-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    const courseId = Number(document.getElementById("student-course").value);
    const studentId = Number(document.getElementById("student-id").value);
    const name = document.getElementById("student-name").value.trim();

    if (!Number.isInteger(studentId) || studentId <= 0 || !name) {
      showMessage("Проверьте ID и имя студента", true);
      return;
    }

    if (
      await runAction(
        () => addStudentToCourse(courseId, { id: studentId, name }),
        "Студент добавлен",
      )
    ) {
      document.getElementById("student-id").value = "";
      document.getElementById("student-name").value = "";
    }
  });

document
  .getElementById("search-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();
    renderSearchResult();
  });

render();
