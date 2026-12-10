
export const calculateQuizResult = (quiz, answers) => {
    if (
        !quiz ||
        !Array.isArray(quiz.questions) ||
        quiz.questions.length !== 6
    ) {
        throw new Error("ساختار آزمون معتبر نیست.");
    }

    let score = 0;

    const questionResults = quiz.questions.map((question) => {
        const selectedAnswer = answers?.[question.id];

        const isCorrect =
            Number.isInteger(selectedAnswer) &&
            selectedAnswer === question.correctAnswer;

        if (isCorrect) score++;

        return {
            questionId: question.id,
            question: question.question,
            topic: quiz.topic,
            selectedAnswer:
                Number.isInteger(selectedAnswer)
                    ? selectedAnswer
                    : null,
            correctAnswer: question.correctAnswer,
            isCorrect,
            explanation: question.explanation,
        };
    });

    return {
        score,
        totalQuestions: quiz.questions.length,
        percentage: Math.round(
            (score / quiz.questions.length) * 100
        ),
        answers: Object.fromEntries(
            questionResults.map((item) => [
                item.questionId,
                item.selectedAnswer,
            ])
        ),
        questionResults,
    };
};
