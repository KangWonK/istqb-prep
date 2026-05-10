import { Question, UserAnswer, ExamScore } from "@/types/exam";

export function randomQuestions(
  allQuestions: Question[],
  count: number,
  excludeIds: string[] = []
): Question[] {
  const excludeSet = new Set(excludeIds);
  const fresh = allQuestions.filter((q) => !excludeSet.has(q.id));
  const used = allQuestions.filter((q) => excludeSet.has(q.id));

  const shuffledFresh = shuffle([...fresh]);
  const shuffledUsed = shuffle([...used]);

  const combined = [...shuffledFresh, ...shuffledUsed];
  return combined.slice(0, Math.min(count, combined.length));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function calculateScore(
  questions: Question[],
  answers: Record<string, UserAnswer>,
  timeUsed: number
): ExamScore {
  let earnedPoints = 0;
  let maxPoints = 0;
  let correct = 0;
  let wrong = 0;
  let skipped = 0;

  const byExamMap: Record<
    string,
    { correct: number; total: number; earnedPoints: number; maxPoints: number }
  > = {};
  const byKLevelMap: Record<
    number,
    { correct: number; total: number; earnedPoints: number; maxPoints: number }
  > = {};

  for (const q of questions) {
    const pts = q.credits;
    maxPoints += pts;

    // init maps
    if (!byExamMap[q.exam]) {
      byExamMap[q.exam] = { correct: 0, total: 0, earnedPoints: 0, maxPoints: 0 };
    }
    if (!byKLevelMap[q.kLevel]) {
      byKLevelMap[q.kLevel] = { correct: 0, total: 0, earnedPoints: 0, maxPoints: 0 };
    }
    byExamMap[q.exam].total++;
    byExamMap[q.exam].maxPoints += pts;
    byKLevelMap[q.kLevel].total++;
    byKLevelMap[q.kLevel].maxPoints += pts;

    const answer = answers[q.id];
    if (!answer || answer.selected.length === 0) {
      skipped++;
      continue;
    }

    const isCorrect = arraysEqual(
      [...answer.selected].sort(),
      [...q.correctAnswers].sort()
    );

    if (isCorrect) {
      correct++;
      earnedPoints += pts;
      byExamMap[q.exam].correct++;
      byExamMap[q.exam].earnedPoints += pts;
      byKLevelMap[q.kLevel].correct++;
      byKLevelMap[q.kLevel].earnedPoints += pts;
    } else {
      wrong++;
    }
  }

  const percentage =
    maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100 * 10) / 10 : 0;

  const byExam = Object.entries(byExamMap).map(([exam, d]) => ({
    exam,
    correct: d.correct,
    total: d.total,
    earnedPoints: d.earnedPoints,
    maxPoints: d.maxPoints,
    percentage:
      d.maxPoints > 0 ? Math.round((d.earnedPoints / d.maxPoints) * 100) : 0,
  }));

  const byKLevel = Object.entries(byKLevelMap)
    .map(([level, d]) => ({
      level: Number(level),
      correct: d.correct,
      total: d.total,
      earnedPoints: d.earnedPoints,
      maxPoints: d.maxPoints,
    }))
    .sort((a, b) => a.level - b.level);

  return {
    totalQuestions: questions.length,
    answered: correct + wrong,
    correct,
    wrong,
    skipped,
    earnedPoints,
    maxPoints,
    percentage,
    passed: percentage >= 65,
    byExam,
    byKLevel,
    timeUsed,
  };
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

export function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
