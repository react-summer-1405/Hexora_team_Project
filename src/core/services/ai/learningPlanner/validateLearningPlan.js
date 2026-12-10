
const DAY_NAMES = [
    "saturday",
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
];

const validTaskTypes = [
    "study",
    "review",
    "practice",
    "assignment",
    "rest",
    "quiz",

];
const toMinutes = (time) => {
    if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return null;
    }

    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

const getError = (message) => {
    throw new Error(message);
};

const validateQuiz = (task, quizIds) => {
    if (
        typeof task.quizId !== "string" ||
        !task.quizId.trim()
    ) {
        getError(`شناسه آزمونک فعالیت «${task.title}» معتبر نیست.`);
    }

    if (quizIds.has(task.quizId)) {
        getError(`شناسه آزمونک ${task.quizId} تکراری است.`);
    }

    quizIds.add(task.quizId);

    const quiz = task.quiz;

    if (
        !quiz ||
        typeof quiz !== "object" ||
        typeof quiz.title !== "string" ||
        !quiz.title.trim() ||
        typeof quiz.topic !== "string" ||
        !quiz.topic.trim()
    ) {
        getError(`اطلاعات آزمونک «${task.title}» معتبر نیست.`);
    }

    if (!Array.isArray(quiz.questions) || quiz.questions.length !== 6) {
        getError(`آزمونک «${task.title}» باید دقیقاً ۶ سؤال داشته باشد.`);
    }

    const questionIds = new Set();

    for (const question of quiz.questions) {
        if (
            !question ||
            typeof question.id !== "string" ||
            !question.id.trim() ||
            typeof question.question !== "string" ||
            !question.question.trim()
        ) {
            getError(`ساختار یکی از سؤال‌های آزمونک «${task.title}» معتبر نیست.`);
        }

        if (questionIds.has(question.id)) {
            getError(`شناسه سؤال ${question.id} تکراری است.`);
        }

        questionIds.add(question.id);

        if (
            !Array.isArray(question.options) ||
            question.options.length !== 4 ||
            question.options.some(
                (option) =>
                    typeof option !== "string" || !option.trim()
            )
        ) {
            getError(`سؤال «${question.question}» باید دقیقاً ۴ گزینه معتبر داشته باشد.`);
        }

        if (
            !Number.isInteger(question.correctAnswer) ||
            question.correctAnswer < 0 ||
            question.correctAnswer > 3
        ) {
            getError(`پاسخ صحیح سؤال «${question.question}» معتبر نیست.`);
        }

        if (
            typeof question.explanation !== "string" ||
            !question.explanation.trim()
        ) {
            getError(`توضیحات پاسخ سؤال «${question.question}» خالی است.`);
        }
    }
};

export const createSessionConflictError = (message) => {
    const error = new Error(message);
    error.name = "SessionConflictError";
    return error;
};

const getDayName = (dateString) => {
    const datePart = String(dateString || "").slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        return null;
    }

    const date = new Date(`${datePart}T12:00:00`);

    if (Number.isNaN(date.getTime())) return null;

    if (
        date.getFullYear() !== Number(datePart.slice(0, 4)) ||
        date.getMonth() + 1 !== Number(datePart.slice(5, 7)) ||
        date.getDate() !== Number(datePart.slice(8, 10))
    ) {
        return null;
    }

    return DAY_NAMES[(date.getDay() + 1) % 7];
};

const normalizeTime = (time) => {
    if (
        typeof time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)
    ) {
        return null;
    }

    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
};
const validateSessionConflicts = (plan, upcomingSessions = []) => {
    if (!Array.isArray(upcomingSessions)) {
        throw new Error("اطلاعات جلسات آینده معتبر نیست.");
    }

    for (const session of upcomingSessions) {
        const sessionDay = getDayName(session.startDate);

        const sessionStart = normalizeTime(session.startTime);
        const sessionEnd = normalizeTime(session.endTime);

        if (
            !sessionDay ||
            sessionStart === null ||
            sessionEnd === null ||
            sessionStart >= sessionEnd
        ) {
            throw new Error(
                "اطلاعات تاریخ یا ساعت یکی از کلاس‌های آینده معتبر نیست."
            );
        }

        const dayPlan = plan.days.find(
            (item) => String(item.day || "").toLowerCase() === sessionDay
        );

        if (!dayPlan) continue;

        for (const task of dayPlan.tasks) {
            const taskStart = normalizeTime(task.startTime);
            const taskEnd = normalizeTime(task.endTime);

            if (taskStart === null || taskEnd === null) continue;

            const hasConflict =
                taskStart < sessionEnd &&
                taskEnd > sessionStart;

            if (hasConflict) {
                throw createSessionConflictError(
                    `فعالیت «${task.title}» با یکی از کلاس‌های روز ${sessionDay} تداخل دارد.`
                );
            }
        }
    }
};

export { validateSessionConflicts };


export const validateLearningPlan = (
    plan,
    preferences,
    upcomingSessions = []
) => {
    if (!plan || !Array.isArray(plan.days)) {
        getError("ساختار برنامه هفتگی معتبر نیست.");
    }

    const {
        preferredDays = [],
        availableStartTime,
        availableEndTime,
        weeklyStudyHours,
    } = preferences || {};

    if (
        !Array.isArray(preferredDays) ||
        !preferredDays.length ||
        preferredDays.some(
            (day) => !DAY_NAMES.includes(String(day).toLowerCase())
        )
    ) {
        getError("روزهای آزاد دانشجو معتبر نیستند.");
    }
    const availableStart = toMinutes(availableStartTime);
    const availableEnd = toMinutes(availableEndTime);

    if (
        availableStart === null ||
        availableEnd === null ||
        availableStart >= availableEnd
    ) {
        getError("محدوده ساعت آزاد دانشجو معتبر نیست.");
    }

    if (
        typeof weeklyStudyHours !== "number" ||
        !Number.isFinite(weeklyStudyHours) ||
        weeklyStudyHours < 1 ||
        weeklyStudyHours > 80
    ) {
        getError("میزان ساعات مطالعه هفتگی معتبر نیست.");
    }
    const selectedDays = preferredDays.map((day) =>
        String(day).toLowerCase()
    );

    const taskIds = new Set();
    const quizIds = new Set();
    const plannedDays = new Set();

    let totalStudyMinutes = 0;

    for (const dayItem of plan.days) {
        if (!dayItem || typeof dayItem !== "object") {
            getError("ساختار یکی از روزهای برنامه معتبر نیست.");
        }

        const day = String(dayItem.day || "").toLowerCase();

        if (plannedDays.has(day)) {
            getError(`روز ${day} در برنامه تکراری است.`);
        }

        plannedDays.add(day);

        if (!DAY_NAMES.includes(day)) {
            getError(`روز ${day} در برنامه معتبر نیست.`);
        }

        if (!selectedDays.includes(day)) {
            getError(`برای روز ${day} برنامه‌ریزی شده که انتخاب نشده است.`);
        }

        if (!Array.isArray(dayItem.tasks)) {
            getError(`ساختار فعالیت‌های روز ${day} معتبر نیست.`);
        }

        const dailyTasks = [];

        for (const task of dayItem.tasks) {
            if (
                typeof task.id !== "string" ||
                !task.id.trim() ||
                typeof task.title !== "string" ||
                !task.title.trim()
            ) {
                getError(`یکی از فعالیت‌های روز ${day} اطلاعات کافی ندارد.`);
            }

            if (taskIds.has(task.id)) {
                getError(`شناسه فعالیت ${task.id} تکراری است.`);
            }

            taskIds.add(task.id);

            if (
                task.homeworkId !== null &&
                task.homeworkId !== undefined &&
                typeof task.homeworkId !== "string" &&
                typeof task.homeworkId !== "number"
            ) {
                getError(`شناسه تکلیف فعالیت «${task.title}» معتبر نیست.`);
            }

            if (task.repeatWeekly !== true) {
                getError(`فعالیت «${task.title}» باید تکرارشونده باشد.`);
            }

            const start = toMinutes(task.startTime);
            const end = toMinutes(task.endTime);

            if (start === null || end === null || start >= end) {
                getError(`ساعت فعالیت «${task.title}» معتبر نیست.`);
            }

            if (start < availableStart || end > availableEnd) {
                getError(`فعالیت «${task.title}» خارج از ساعت آزاد دانشجو است.`);
            }

            const calculatedDuration = end - start;

            if (
                typeof task.duration !== "number" ||
                task.duration !== calculatedDuration
            ) {
                getError(`مدت زمان فعالیت «${task.title}» با ساعت شروع و پایان مطابقت ندارد.`);
            }


            if (
                typeof task.title !== "string" ||
                !task.title.trim() ||
                typeof task.description !== "string" ||
                !task.description.trim() ||
                !validTaskTypes.includes(task.type)
            ) {
                getError(`اطلاعات فعالیت روز ${day} معتبر نیست.`);
            }

            if (task.type === "quiz") {
                validateQuiz(task, quizIds);
            }

            dailyTasks.push({
                title: task.title,
                start,
                end,
            });

            if (task.type !== "rest") {
                totalStudyMinutes += calculatedDuration;
            }
        }

        dailyTasks.sort((a, b) => a.start - b.start);

        for (let i = 1; i < dailyTasks.length; i++) {
            if (dailyTasks[i].start < dailyTasks[i - 1].end) {
                getError(
                    `فعالیت «${dailyTasks[i].title}» با فعالیت «${dailyTasks[i - 1].title}» تداخل دارد.`
                );
            }
        }
    }

    if (totalStudyMinutes > weeklyStudyHours * 60) {
        getError("مجموع زمان فعالیت‌ها از ساعات مطالعه هفتگی بیشتر است.");
    }


    validateSessionConflicts(plan, upcomingSessions);

    return plan;
};
