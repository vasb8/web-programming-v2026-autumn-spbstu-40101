// 4.1. Класс курса
export class Course {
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
export function groupCoursesByStudentCount(list) {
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
export function getUniqueStudents(list) {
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
export function getCoursesByStudentId(list, studentId) {
  return list.filter(currentCourse =>
    currentCourse.students.some(student => student.id === studentId)
  );
}

// Группировка студентов по курсам: ключ — ID курса.
export function groupStudentsByCourse(list) {
  const result = {};

  for (const currentCourse of list) {
    result[currentCourse.courseId] = currentCourse.students;
  }

  return result;
}

// Все курсы с наибольшим количеством студентов.
export function getCoursesWithMostStudents(list) {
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
