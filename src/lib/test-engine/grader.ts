import type { Question } from "@prisma/client";
import type { MCMetadata, TrueFalseMetadata, ShortAnswerMetadata, FillInBlankMetadata } from "@/types/test";

interface GradeResult {
  questionId: string;
  score: number;
  maxScore: number;
  autoGraded: boolean;
}

export function gradeQuestion(question: Question, answer: unknown): GradeResult {
  const metadata = question.metadata as Record<string, unknown>;
  const maxScore = question.points;

  switch (question.type) {
    case "MULTIPLE_CHOICE": {
      const meta = metadata as unknown as MCMetadata;
      const correctOption = meta.options.find((o) => o.isCorrect);
      const isCorrect = correctOption?.id === answer;
      return { questionId: question.id, score: isCorrect ? maxScore : 0, maxScore, autoGraded: true };
    }

    case "MULTIPLE_SELECT": {
      const meta = metadata as unknown as MCMetadata;
      const correctIds = new Set(meta.options.filter((o) => o.isCorrect).map((o) => o.id));
      const selectedIds = new Set(answer as string[]);
      if (correctIds.size === 0) {
        return { questionId: question.id, score: selectedIds.size === 0 ? maxScore : 0, maxScore, autoGraded: true };
      }
      let correct = 0;
      let incorrect = 0;
      for (const id of selectedIds) {
        if (correctIds.has(id)) correct++;
        else incorrect++;
      }
      const score = Math.max(0, (correct / correctIds.size - incorrect / correctIds.size) * maxScore);
      return { questionId: question.id, score: Math.round(score * 100) / 100, maxScore, autoGraded: true };
    }

    case "TRUE_FALSE": {
      const meta = metadata as unknown as TrueFalseMetadata;
      const isCorrect = meta.correctAnswer === answer;
      return { questionId: question.id, score: isCorrect ? maxScore : 0, maxScore, autoGraded: true };
    }

    case "SHORT_ANSWER": {
      const meta = metadata as unknown as ShortAnswerMetadata;
      const studentAnswer = String(answer || "").trim();
      const isCorrect = meta.acceptedAnswers.some((accepted) =>
        meta.caseSensitive
          ? studentAnswer === accepted.trim()
          : studentAnswer.toLowerCase() === accepted.trim().toLowerCase()
      );
      return { questionId: question.id, score: isCorrect ? maxScore : 0, maxScore, autoGraded: true };
    }

    case "FILL_IN_BLANK": {
      const meta = metadata as unknown as FillInBlankMetadata;
      const answers = answer as Record<string, string>;
      let totalCorrect = 0;
      for (const blank of meta.blanks) {
        const studentBlank = (answers[blank.id] || "").trim();
        const isCorrect = blank.acceptedAnswers.some((accepted) =>
          blank.caseSensitive
            ? studentBlank === accepted.trim()
            : studentBlank.toLowerCase() === accepted.trim().toLowerCase()
        );
        if (isCorrect) totalCorrect++;
      }
      const score = meta.blanks.length > 0 ? (totalCorrect / meta.blanks.length) * maxScore : 0;
      return { questionId: question.id, score: Math.round(score * 100) / 100, maxScore, autoGraded: true };
    }

    case "ESSAY": {
      // Cannot auto-grade essays
      return { questionId: question.id, score: 0, maxScore, autoGraded: false };
    }

    default:
      return { questionId: question.id, score: 0, maxScore, autoGraded: false };
  }
}

export function gradeAttempt(
  questions: Question[],
  answers: Record<string, { answer: unknown }>
): { totalScore: number; totalMaxScore: number; results: GradeResult[]; hasUngraded: boolean } {
  const results: GradeResult[] = [];
  let totalScore = 0;
  let totalMaxScore = 0;
  let hasUngraded = false;

  for (const question of questions) {
    const studentAnswer = answers[question.id]?.answer;
    const result = gradeQuestion(question, studentAnswer);
    results.push(result);
    totalScore += result.score;
    totalMaxScore += result.maxScore;
    if (!result.autoGraded) hasUngraded = true;
  }

  return { totalScore, totalMaxScore, results, hasUngraded };
}
