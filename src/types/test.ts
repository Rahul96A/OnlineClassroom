export interface TestRules {
  timeLimit: number; // minutes
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  allowBacktrack: boolean;
  maxAttempts: number;
  passingScore: number;
  showResults: "immediate" | "after_deadline" | "manual";
  poolRules: PoolRule[];
  proctoring: {
    lockBrowser: boolean;
    tabSwitchLimit: number;
  };
  scheduling: {
    startAt: string | null;
    endAt: string | null;
    lateSubmissionPenalty: number;
  };
  geoFence: {
    allowedCountries: string[];
  };
}

export interface PoolRule {
  bankId: string;
  count: number;
  difficulty?: number[];
  tags?: string[];
}

export interface MCOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MCMetadata {
  options: MCOption[];
  explanation?: string;
}

export interface TrueFalseMetadata {
  correctAnswer: boolean;
  explanation?: string;
}

export interface ShortAnswerMetadata {
  acceptedAnswers: string[];
  caseSensitive: boolean;
}

export interface EssayMetadata {
  rubric: string;
  maxWords?: number;
  sampleAnswer?: string;
}

export interface FillInBlankMetadata {
  blanks: {
    id: string;
    acceptedAnswers: string[];
    caseSensitive: boolean;
  }[];
}

export type QuestionMetadata =
  | MCMetadata
  | TrueFalseMetadata
  | ShortAnswerMetadata
  | EssayMetadata
  | FillInBlankMetadata;

export interface StudentAnswer {
  answer: unknown;
  answeredAt: string;
  flagged: boolean;
}

export type AnswerMap = Record<string, StudentAnswer>;

export const DEFAULT_TEST_RULES: TestRules = {
  timeLimit: 60,
  shuffleQuestions: true,
  shuffleOptions: true,
  allowBacktrack: true,
  maxAttempts: 1,
  passingScore: 40,
  showResults: "after_deadline",
  poolRules: [],
  proctoring: {
    lockBrowser: false,
    tabSwitchLimit: 5,
  },
  scheduling: {
    startAt: null,
    endAt: null,
    lateSubmissionPenalty: 0,
  },
  geoFence: {
    allowedCountries: [],
  },
};
