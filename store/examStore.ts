"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ExamSession,
  UserAnswer,
  HistoryEntry,
  ExamScore,
} from "@/types/exam";
import { Question } from "@/types/exam";
import {
  randomQuestions,
  calculateScore,
  generateSessionId,
} from "@/lib/examUtils";
import { ALL_QUESTIONS } from "@/data/questions";

const EXAM_QUESTION_COUNT = 40;
const EXAM_TIME_LIMIT = 90 * 60; // 90 minutes in seconds

type ExamStore = {
  currentSession: ExamSession | null;
  history: HistoryEntry[];

  startNewExam: () => void;
  selectAnswer: (questionId: string, selectedKeys: string[]) => void;
  toggleAnswer: (questionId: string, key: string) => void;
  toggleFlag: (questionId: string) => void;
  flaggedQuestions: Set<string>;
  submitExam: () => void;
  timeUp: () => void;
  clearSession: () => void;
  getSessionById: (sessionId: string) => ExamSession | null;
};

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      currentSession: null,
      history: [],
      flaggedQuestions: new Set<string>(),

      startNewExam: () => {
        const { history } = get();

        // Collect ids from the last exam to avoid repeating them
        const lastEntry = history[history.length - 1];
        const excludeIds: string[] = [];
        if (lastEntry) {
          const lastSession = get().getSessionById(lastEntry.sessionId);
          if (lastSession) {
            excludeIds.push(...lastSession.questions.map((q) => q.id));
          }
        }

        const questions = randomQuestions(
          ALL_QUESTIONS,
          EXAM_QUESTION_COUNT,
          excludeIds
        );

        const session: ExamSession = {
          sessionId: generateSessionId(),
          questions,
          answers: {},
          startTime: Date.now(),
          timeLimit: EXAM_TIME_LIMIT,
          status: "in_progress",
        };

        set({ currentSession: session, flaggedQuestions: new Set() });
      },

      selectAnswer: (questionId, selectedKeys) => {
        const { currentSession } = get();
        if (!currentSession || currentSession.status !== "in_progress") return;

        const question = currentSession.questions.find(
          (q) => q.id === questionId
        );
        if (!question) return;

        const isCorrect =
          JSON.stringify([...selectedKeys].sort()) ===
          JSON.stringify([...question.correctAnswers].sort());

        const userAnswer: UserAnswer = {
          questionId,
          selected: selectedKeys,
          isCorrect,
          earnedPoints: isCorrect ? question.credits : 0,
          maxPoints: question.credits,
        };

        set({
          currentSession: {
            ...currentSession,
            answers: {
              ...currentSession.answers,
              [questionId]: userAnswer,
            },
          },
        });
      },

      toggleAnswer: (questionId, key) => {
        const { currentSession, selectAnswer } = get();
        if (!currentSession) return;

        const question = currentSession.questions.find(
          (q) => q.id === questionId
        );
        if (!question) return;

        const existing = currentSession.answers[questionId]?.selected ?? [];

        if (question.isMultiple) {
          const newSelected = existing.includes(key)
            ? existing.filter((k) => k !== key)
            : [...existing, key];
          selectAnswer(questionId, newSelected);
        } else {
          selectAnswer(questionId, [key]);
        }
      },

      toggleFlag: (questionId) => {
        const flags = new Set(get().flaggedQuestions);
        if (flags.has(questionId)) {
          flags.delete(questionId);
        } else {
          flags.add(questionId);
        }
        set({ flaggedQuestions: flags });
      },

      submitExam: () => {
        const { currentSession } = get();
        if (!currentSession) return;

        const endTime = Date.now();
        const timeUsed = Math.round((endTime - currentSession.startTime) / 1000);
        const score = calculateScore(
          currentSession.questions,
          currentSession.answers,
          timeUsed
        );

        const updatedSession: ExamSession = {
          ...currentSession,
          endTime,
          status: "submitted",
          score,
        };

        const historyEntry: HistoryEntry = {
          sessionId: currentSession.sessionId,
          date: endTime,
          score,
          totalQuestions: currentSession.questions.length,
        };

        set((state) => ({
          currentSession: updatedSession,
          history: [...state.history, historyEntry].slice(-20), // keep last 20
        }));
      },

      timeUp: () => {
        const { currentSession } = get();
        if (!currentSession) return;

        const endTime = Date.now();
        const score = calculateScore(
          currentSession.questions,
          currentSession.answers,
          currentSession.timeLimit
        );

        const updatedSession: ExamSession = {
          ...currentSession,
          endTime,
          status: "timeout",
          score,
        };

        const historyEntry: HistoryEntry = {
          sessionId: currentSession.sessionId,
          date: endTime,
          score,
          totalQuestions: currentSession.questions.length,
        };

        set((state) => ({
          currentSession: updatedSession,
          history: [...state.history, historyEntry].slice(-20),
        }));
      },

      clearSession: () => set({ currentSession: null }),

      getSessionById: (sessionId) => {
        const { currentSession } = get();
        if (currentSession?.sessionId === sessionId) return currentSession;
        return null;
      },
    }),
    {
      name: "istqb-exam-store",
      // Only persist history, not the active session timer
      partialize: (state) => ({
        history: state.history,
        currentSession: state.currentSession,
      }),
    }
  )
);
