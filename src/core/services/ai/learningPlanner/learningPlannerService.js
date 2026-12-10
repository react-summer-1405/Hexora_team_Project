
import { requestAI } from "../aiService";
import { createLearningPlannerPrompt } from "./learningPlannerPrompt";
import { validateLearningPlan } from "./validateLearningPlan";

const MAX_ATTEMPTS = 3;


const createUniqueId = (prefix) => {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return `${prefix}-${crypto.randomUUID()}`;
    }

    return `${prefix}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 12)}`;
};

const assignFreshTaskIds = (plan) => ({
    ...plan,
    days: plan.days.map((day) => ({
        ...day,
        tasks: day.tasks.map((task) => ({
            ...task,
            id: createUniqueId("task"),
            ...(task.type === "quiz"
                ? { quizId: createUniqueId("quiz") }
                : {}),
        })),
    })),
});
const parseAIResponse = (content) => {
    if (!content || typeof content !== "string") {
        throw new Error("پاسخ هوش مصنوعی خالی است.");
    }

    const cleaned = content
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    try {
        return JSON.parse(cleaned);
    } catch {
        throw new Error("ساختار پاسخ هوش مصنوعی معتبر نیست.");
    }
};

const validateWeeklyPlan = (plan) => {
    if (
        !plan ||
        typeof plan !== "object" ||
        Array.isArray(plan) ||
        !Array.isArray(plan.days)
    ) {
        throw new Error("ساختار برنامه هفتگی ناقص است.");
    }

    const validDays = [
        "saturday",
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
    ];

    for (const day of plan.days) {
        if (
            !day ||
            typeof day !== "object" ||
            !validDays.includes(day.day) ||
            !Array.isArray(day.tasks)
        ) {
            throw new Error("اطلاعات روزهای برنامه معتبر نیست.");
        }

        for (const task of day.tasks) {
            if (
                !task ||
                typeof task !== "object" ||
                typeof task.id !== "string" ||
                !task.id.trim() ||
                typeof task.title !== "string" ||
                !task.title.trim() ||
                !task.startTime ||
                !task.endTime ||
                !Number.isFinite(task.duration)
            ) {
                throw new Error("یکی از فعالیت‌های برنامه ناقص است.");
            }
        }
    }

    return plan;
};

const createRepairPrompt = (
    error,
    studentData,
    preferences,
    previousProgress,
    previousQuizResults
) => {
    const isSessionConflict = error.name === "SessionConflictError";

    const originalPrompt = createLearningPlannerPrompt({
        studentData,
        preferences,
        previousProgress,
        previousQuizResults,
    });

    return `
برنامه قبلی معتبر نبود و باید آن را اصلاح کنی.

علت خطا:
${error.message}

اطلاعات و قوانین اصلی برنامه‌ریزی:
${originalPrompt}

${isSessionConflict
            ? `جلسات مسدود دانشجو:
${JSON.stringify(studentData.upcomingSessions || [])}`
            : ""
        }

قوانین اصلاح:
- تمام قوانین Prompt اولیه را رعایت کن.
- ساختار JSON مورد انتظار را حفظ کن.
- فقط JSON معتبر برگردان.
- هیچ فعالیتی نباید با کلاس‌های دانشجو تداخل داشته باشد.
- روزهای آزاد و ساعات آزاد دانشجو را رعایت کن.
- تمام فعالیت‌ها باید repeatWeekly برابر true داشته باشند.

قوانین آزمونک:
- هر آزمون دقیقاً ۶ سؤال داشته باشد.
- هر سؤال دقیقاً ۴ گزینه غیرخالی داشته باشد.
- correctAnswer باید عدد صحیح بین ۰ تا ۳ باشد.
- شناسه سؤال‌ها در هر آزمون تکراری نباشد.
- هر آزمونک quizId یکتا داشته باشد.
- عنوان و موضوع آزمونک خالی نباشند.
- توضیحات پاسخ هر سؤال خالی نباشد.
- سؤال‌ها فقط بر اساس عنوان و توضیحات واقعی دوره ساخته شوند.
- محتوای جلسات یا سرفصل‌هایی که در اختیار نداری را حدس نزن.
- اگر اطلاعات دوره برای ساخت آزمونک مناسب نیست، آن آزمونک را تولید نکن.

فقط خروجی JSON را برگردان.
`;
};

export const generateLearningPlan = async ({
    studentData,
    preferences,
    previousProgress,
    previousQuizResults,
}) => {
    const prompt = createLearningPlannerPrompt({
        studentData,
        preferences,
        previousProgress,
        previousQuizResults,
    });

    const messages = [
        {
            role: "system",
            content: `
فقط JSON معتبر تولید کن.

تمام فعالیت‌ها باید با کلاس‌های دانشجو سازگار باشند.

در صورت تولید آزمونک:
- هر آزمون دقیقاً ۶ سؤال داشته باشد.
- هر سؤال ۴ گزینه داشته باشد.
- فقط یک پاسخ صحیح داشته باشد.
- پاسخ صحیح با اندیس صفر تا سه مشخص شود.
- ساختار آزمونک مطابق Schema موجود در Prompt باشد.
- از نتایج آزمونک‌های قبلی برای تنظیم برنامه جدید استفاده کن.
- نتایج قبلی را تغییر نده یا جعل نکن.
- گزارش پیشرفت قبلی دانشجو را برای تنظیم حجم و نوع فعالیت‌ها بررسی کن.
- از اطلاعات موضوعی فعالیت‌های قبلی فقط در صورت وجود استفاده کن.
- اگر سابقه موضوعی وجود ندارد، درباره آن حدس نزن.
`,
        },
        {
            role: "user",
            content: prompt,
        },
    ];

    let lastError = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        let response;

        try {
            response = await requestAI(messages, false);
        } catch (error) {
            lastError = error;

            if (attempt === MAX_ATTEMPTS) {
                break;
            }

            continue;
        }

        const content = response?.content;

        try {
            const plan = parseAIResponse(content);

            const validatedPlan = validateWeeklyPlan(plan);

            const finalPlan = validateLearningPlan(
                validatedPlan,
                preferences,
                studentData.upcomingSessions || []
            );
            return assignFreshTaskIds(finalPlan);
        } catch (error) {
            lastError = error;

            if (attempt === MAX_ATTEMPTS) {
                break;
            }

            const preferenceErrors = [
                "روزهای آزاد دانشجو معتبر نیستند.",
                "محدوده ساعت آزاد دانشجو معتبر نیست.",
                "میزان ساعات مطالعه هفتگی معتبر نیست.",
            ];

            if (preferenceErrors.includes(error.message)) {
                throw error;
            }

            messages.push(
                {
                    role: "assistant",
                    content:
                        typeof content === "string"
                            ? content
                            : "پاسخ نامعتبر",
                },
                {
                    role: "user",
                    content: createRepairPrompt(
                        error,
                        studentData,
                        preferences,
                        previousProgress,
                        previousQuizResults
                    ),
                }
            );
        }
    }

    if (lastError?.name === "SessionConflictError") {
        throw new Error(
            "برنامه بدون تداخل با کلاس‌ها ساخته نشد. لطفاً ساعات آزاد خود را تغییر دهید.",
            { cause: lastError }
        );
    }

    throw new Error(
        `ساخت برنامه معتبر پس از ${MAX_ATTEMPTS} تلاش ناموفق بود: ${lastError?.message || "خطای نامشخص"
        }`,
        { cause: lastError }
    );
};
