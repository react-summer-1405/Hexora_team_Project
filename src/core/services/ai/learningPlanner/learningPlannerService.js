
import { requestAI } from "../aiService";
import { createLearningPlannerPrompt } from "./learningPlannerPrompt";
import { validateLearningPlan } from "./validateLearningPlan";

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

export const generateLearningPlan = async ({
    studentData,
    preferences,
    previousProgress,
}) => {
    const prompt = createLearningPlannerPrompt({
        studentData,
        preferences,
        previousProgress,
    });


    const messages = [
        {
            role: "system",
            content:
                "فقط JSON معتبر تولید کن. هیچ فعالیتی نباید با ساعت کلاس‌های دانشجو تداخل داشته باشد.",
        },
        {
            role: "user",
            content: prompt,
        },
    ];

    const MAX_ATTEMPTS = 3;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const response = await requestAI(messages, false);

        const content = response?.content;

        const plan = parseAIResponse(content);
        const validatedPlan = validateWeeklyPlan(plan);

        try {
            return validateLearningPlan(
                validatedPlan,
                preferences,
                studentData.upcomingSessions || []
            );
        } catch (error) {
            // فقط خطای تداخل کلاس باعث تلاش مجدد می‌شود
            if (error.name !== "SessionConflictError") {
                throw error;
            }

            if (attempt === MAX_ATTEMPTS) {
                throw new Error(
                    "برنامه بدون تداخل با کلاس‌ها ساخته نشد. لطفاً ساعات آزاد خود را تغییر دهید.", { cause: error }
                );
            }

            messages.push(
                {
                    role: "assistant",
                    content,
                },
                {
                    role: "user",
                    content: `
برنامه قبلی با کلاس‌های دانشجو تداخل داشت.

علت تداخل:
${error.message}

جلسات مسدود:
${JSON.stringify(studentData.upcomingSessions || [])}

برنامه را مجدداً تولید کن.

قوانین:
- هیچ فعالیتی نباید با جلسات مسدود تداخل داشته باشد.
- ساعات آزاد و روزهای انتخاب‌شده را رعایت کن.
- برنامه هفتگی تکرارشونده باشد.
- ساختار JSON قبلی را حفظ کن.
- فقط JSON معتبر برگردان.
`,
                }

            );
        }
    }

};
