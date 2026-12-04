const courseLevels = new Map([
  ["legend", "اسطوره‌ای"],
  ["noob", "تازه‌کار"],
  ["only legends", "فقط حرفه‌ای‌ها"],
  ["veteran", "باتجربه"],
]);

function normalizeText(value) {
  return typeof value === "string" ? value.trim() || null : null;
}

function normalizeNumber(value) {
  if (typeof value !== "number" && !normalizeText(value)) return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function normalizeDate(value) {
  const date = Date.parse(value);
  return Number.isFinite(date) ? date : null;
}

function normalizeRating(value) {
  const hasSummary = value !== null && typeof value === "object";
  if (hasSummary && normalizeNumber(value.count) === 0) return null;

  const average = normalizeNumber(hasSummary ? value.avg : value);
  return average === null ? null : Math.round(average * 10) / 10;
}

export function normalizeComparisonCourses(records) {
  const courses = new Map();
  const titles = new Map();

  for (const record of records) {
    if (record?.courseId == null || record.isDelete === true) continue;

    const id = String(record.courseId).trim();
    if (!id || courses.has(id)) continue;

    const title = normalizeText(record.title);
    const level = normalizeText(record.levelName);
    const course = {
      id,
      title,
      teacher: normalizeText(record.teacherName),
      level: courseLevels.get(level?.toLowerCase()) ?? level,
      status: normalizeText(record.statusName),
      startDate: normalizeDate(record.startTime),
      endDate: normalizeDate(record.endTime),
      students: normalizeNumber(record.currentRegistrants),
      capacity: normalizeNumber(record.capacity),
      price: normalizeNumber(record.cost),
      rating: normalizeRating(record.courseRate),
    };

    const coursesWithTitle = titles.get(title) ?? [];
    coursesWithTitle.push(course);
    titles.set(title, coursesWithTitle);
    courses.set(id, course);
  }

  for (const matches of titles.values()) {
    if (matches.length > 1) {
      matches.forEach((course, index) => {
        course.titleIndex = index + 1;
      });
    }
  }

  return [...courses.values()];
}

export function resolveComparisonSelection(courses, searchParams) {
  const firstId = searchParams.get("first");
  const secondId = searchParams.get("second");
  const requestedFirst = courses.find((course) => course.id === firstId);
  const requestedSecond = courses.find((course) => course.id === secondId);

  const findAlternative = (reference) =>
    courses.find(({ id, title }) => id !== reference?.id && title !== reference?.title)
    ?? courses.find(({ id }) => id !== reference?.id);

  const first = requestedFirst ?? findAlternative(requestedSecond) ?? courses[0];
  const second = requestedSecond && requestedSecond.id !== first?.id
    ? requestedSecond
    : findAlternative(first);

  return [first, second];
}
