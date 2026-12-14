// Класс курса: номер, название и список студентов.
export class Course {
  constructor(courseId, title, students = []) {
    this.courseId = courseId;
    this.title = title;
    this.students = [...students];
  }

  addStudent(student) {
    if (this.students.some((item) => item.id === student.id)) {
      return false;
    }

    this.students.push(student);
    return true;
  }

  removeStudent(studentId) {
    const index = this.students.findIndex((item) => item.id === studentId);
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

// Группировка курсов по количеству студентов.
export function groupCoursesByStudentCount(courses) {
  const result = {};

  for (const course of courses) {
    const count = course.students.length;
    if (!result[count]) {
      result[count] = [];
    }
    result[count].push(course);
  }

  return result;
}

// Уникальные студенты по их ID.
export function getUniqueStudents(courses) {
  const result = [];

  for (const course of courses) {
    for (const student of course.students) {
      if (!result.some((item) => item.id === student.id)) {
        result.push(student);
      }
    }
  }

  return result;
}

// Курсы, на которых учится студент с заданным ID.
export function findCoursesByStudent(courses, studentId) {
  return courses.filter((course) =>
    course.students.some((student) => student.id === studentId),
  );
}

// Дополнительное имя для той же операции.
export function getCoursesByStudentId(courses, studentId) {
  return findCoursesByStudent(courses, studentId);
}

// Список студентов каждого курса (ключ — ID курса).
export function groupStudentsByCourse(courses) {
  const result = {};

  for (const course of courses) {
    result[course.courseId] = [...course.students];
  }

  return result;
}

// Все курсы с наибольшим количеством студентов.
export function getCoursesWithMostStudents(courses) {
  if (courses.length === 0) {
    return [];
  }

  let max = 0;
  for (const course of courses) {
    if (course.students.length > max) {
      max = course.students.length;
    }
  }

  return courses.filter((course) => course.students.length === max);
}

// Дополнительное имя для поиска максимальных курсов.
export function getCoursesWithMaxStudents(courses) {
  return getCoursesWithMostStudents(courses);
}

// Название функции из проверочного контракта варианта 39.
export function findLargestCourses(courses) {
  return getCoursesWithMostStudents(courses);
}
