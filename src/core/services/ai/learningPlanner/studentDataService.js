
const getList = (response, possibleKeys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of possibleKeys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  return [];
};

const getDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString();
};

const getTime = (value) => {
  if (!value) return null;

  return String(value).slice(0, 5);
};


export const buildStudentLearningData = ({
  profileResponse,
  coursesResponse,
  sessionsResponse,
  homeworkResponse,
  reservationsResponse,
}) => {
  const profile =
    profileResponse?.data ||
    profileResponse?.profile ||
    profileResponse ||
    {};

  const courses = getList(coursesResponse, [
    "listOfMyCourses",
  ]);

  const sessions = getList(sessionsResponse);

  const homework = getList(homeworkResponse);

  const reservations = getList(reservationsResponse);

  const now = new Date();

  const safeProfile = {
    firstName: profile.fName || "",
    lastName: profile.lName || "",
    about: profile.userAbout || "",
  };

  const enrolledCourses = courses.map((item) => {
    const course = item.course || {};

    return {
      courseId: item.courseId || course.courseId || course.id,
      title: course.title || item.courseTitle || "",
      miniDescribe: course.miniDescribe || "",
      startTime: getDate(course.startTime),
      endTime: getDate(course.endTime),
      teacherName: course.teacher
        ? `${course.teacher.fName || ""} ${course.teacher.lName || ""}`.trim()
        : "",
      paymentStatus: item.paymentStatus || "",
    };
  });

  const normalizedSessions = sessions.map((session) => ({
    sessionId: session.id,
    courseGroupId: session.courseGroupId,
    startDate: getDate(session.startDate),
    startTime: getTime(session.startTime),
    endTime: getTime(session.endTime),
    isPresent: session.AP === true,
  }));

  const getSessionDateTime = (session) => {
  if (!session.startDate || !session.startTime) return null;

  const date = session.startDate.slice(0, 10);
  const dateTime = new Date(`${date}T${session.startTime}`);

  return Number.isNaN(dateTime.getTime()) ? null : dateTime;
};


const upcomingSessions = normalizedSessions.filter((session) => {
  const sessionDateTime = getSessionDateTime(session);

  return sessionDateTime && sessionDateTime >= now;
});

const pastSessions = normalizedSessions.filter((session) => {
  const sessionDateTime = getSessionDateTime(session);

  return sessionDateTime && sessionDateTime < now;
});

  const absences = pastSessions.filter(
    (session) => session.isPresent === false
  );

  const normalizedHomework = homework.map((item) => ({
    homeworkId: item.homeWorkId,
    title: item.hwTitle || "",
    description: item.hwDescribe || "",
    groupName: item.groupName || "",
    homeworkDate: getDate(item.homeWorkDate),
    courseStudentId: item.courseStudentId || null,
  }));

  const normalizedReservations = reservations.map((item) => ({
    reserveId: item.reserveId,
    courseId: item.courseId,
    courseName: item.courseName || "",
    accepted: item.accept,
    startDate: getDate(item.startDate),
    endDate: getDate(item.endDate),
  }));

  return {
    profile: safeProfile,

    education: {
      enrolledCourses,
      reservations: normalizedReservations,
    },

    schedule: {
      upcomingSessions,
      pastSessions,
      absences,
    },

    homework: normalizedHomework,

    generatedAt: new Date().toISOString(),
  };
};
