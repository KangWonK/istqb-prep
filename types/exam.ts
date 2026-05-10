export type ExamOption = {
  key: string
  text: string
}

export type Question = {
  id: string
  exam: string
  number: string
  question: string
  options: ExamOption[]
  correctAnswers: string[]
  isMultiple: boolean
  kLevel: 1 | 2 | 3 | 4
  credits: 1 | 2 | 3
  topic?: string
}

export type UserAnswer = {
  questionId: string
  selected: string[]
  isCorrect: boolean
  earnedPoints: number
  maxPoints: number
}

export type ExamByBreakdown = {
  exam: string
  correct: number
  total: number
  percentage: number
  earnedPoints: number
  maxPoints: number
}

export type KLevelBreakdown = {
  level: number
  correct: number
  total: number
  earnedPoints: number
  maxPoints: number
}

export type ExamScore = {
  totalQuestions: number
  answered: number
  correct: number
  wrong: number
  skipped: number
  earnedPoints: number
  maxPoints: number
  percentage: number
  passed: boolean
  byExam: ExamByBreakdown[]
  byKLevel: KLevelBreakdown[]
  timeUsed: number
}

export type ExamSession = {
  sessionId: string
  questions: Question[]
  answers: Record<string, UserAnswer>
  startTime: number
  endTime?: number
  timeLimit: number
  status: 'in_progress' | 'submitted' | 'timeout'
  score?: ExamScore
}

export type HistoryEntry = {
  sessionId: string
  date: number
  score: ExamScore
  totalQuestions: number
}
