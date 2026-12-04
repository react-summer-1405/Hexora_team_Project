const asText = (value) => typeof value === "string" ? value.trim() : "";

const asId = (value) => (
  typeof value === "string" || (typeof value === "number" && Number.isFinite(value))
    ? String(value).trim()
    : ""
);

const asUrl = (value) => {
  const text = asText(value);
  if (!text) return null;

  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
};

const readTeacher = (row) => ({
  id: asId(row?.teacherId),
  name: asText(row?.fullName),
  image: asUrl(row?.pictureAddress),
  linkedin: asUrl(row?.linkdinProfileLink),
});

const isListedTeacher = (row) => {
  const roles = row?.roles ?? row?.roleName ?? row?.role;
  return roles == null || [roles].flat().some((role) => (
    asText(role?.roleName ?? role?.name ?? role).toLowerCase() === "teacher"
  ));
};

export function readTeacherDirectory(rows) {
  if (!Array.isArray(rows)) {
    throw new Error("Invalid teacher directory response");
  }

  const teachers = new Map();

  for (const row of rows) {
    if (!isListedTeacher(row)) continue;

    const teacher = readTeacher(row);
    if (!teacher.id || !teacher.name || teachers.has(teacher.id)) continue;

    teachers.set(teacher.id, teacher);
  }

  return [...teachers.values()];
}

export function readTeacherDetails(row, teacherId) {
  const teacher = readTeacher(row);

  if (!isListedTeacher(row) || teacher.id !== String(teacherId) || !Array.isArray(row?.courses)) {
    throw new Error("Invalid teacher details response");
  }

  const courses = new Map();

  for (const course of row.courses) {
    const id = asId(course?.courseId);
    const title = asText(course?.title);
    if (!id || !title || courses.has(id)) continue;

    courses.set(id, {
      id,
      title,
      description: asText(course.miniDescribe),
      image: asUrl(course.imageAddress),
    });
  }

  return {
    ...teacher,
    department: asText(row.departaman),
    courses: [...courses.values()],
  };
}
