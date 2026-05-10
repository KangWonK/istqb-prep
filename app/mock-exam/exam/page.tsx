"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useExamStore } from "@/store/examStore";
import QuestionCard from "@/components/exam/QuestionCard";
import QuestionNav from "@/components/exam/QuestionNav";
import ExamTimer from "@/components/exam/ExamTimer";
import ProgressBar from "@/components/exam/ProgressBar";
import { ChevronLeft, ChevronRight, SendHorizontal, AlertTriangle } from "lucide-react";

export default function ExamPage() {
  const router = useRouter();
  const {
    currentSession,
    toggleAnswer,
    toggleFlag,
    flaggedQuestions,
    submitExam,
    timeUp,
    startNewExam,
  } = useExamStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!currentSession) {
      router.replace("/mock-exam");
      return;
    }
    if (currentSession.status !== "in_progress") {
      router.replace(`/mock-exam/result/${currentSession.sessionId}`);
    }
  }, [currentSession, router]);

  const handleTimeUp = useCallback(() => {
    timeUp();
    router.push(`/mock-exam/result/${currentSession?.sessionId}`);
  }, [timeUp, router, currentSession?.sessionId]);

  const handleSubmit = () => {
    submitExam();
    router.push(`/mock-exam/result/${currentSession?.sessionId}`);
  };

  if (!currentSession || currentSession.status !== "in_progress") {
    return null;
  }

  const { questions, answers } = currentSession;
  const q = questions[currentIndex];

  const answeredCount = Object.keys(answers).filter(
    (id) => answers[id].selected.length > 0
  ).length;
  const unansweredCount = questions.length - answeredCount;

  const answeredIds = Object.keys(answers).filter(
    (id) => answers[id].selected.length > 0
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-[#005B99] text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-10">
        <span className="font-semibold text-sm hidden sm:block">
          ISTQB TM Mock Exam
        </span>
        <div className="flex-1 mx-4">
          <ProgressBar answered={answeredCount} total={questions.length} />
        </div>
        <ExamTimer
          timeLimit={currentSession.timeLimit}
          startTime={currentSession.startTime}
          onTimeUp={handleTimeUp}
        />
      </header>

      {/* Main content */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex gap-6">
        {/* Question area */}
        <div className="flex-1 flex flex-col gap-4">
          <QuestionCard
            question={q}
            index={currentIndex}
            total={questions.length}
            selectedKeys={answers[q.id]?.selected ?? []}
            isFlagged={flaggedQuestions.has(q.id)}
            onToggleAnswer={(key) => toggleAnswer(q.id, key)}
            onToggleFlag={() => toggleFlag(q.id)}
          />

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              <ChevronLeft size={16} /> Câu trước
            </button>

            <span className="text-sm text-gray-500 font-medium">
              {currentIndex + 1} / {questions.length}
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#005B99] text-white hover:bg-[#004a80] text-sm font-medium transition-colors"
              >
                Câu tiếp <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={() => setShowConfirm(true)}
                className="flex items-center gap-1 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm font-medium transition-colors"
              >
                <SendHorizontal size={16} /> Nộp bài
              </button>
            )}
          </div>
        </div>

        {/* Sidebar nav */}
        <aside className="w-52 flex-shrink-0 hidden lg:block sticky top-20 self-start space-y-4">
          <QuestionNav
            total={questions.length}
            current={currentIndex}
            answeredIds={answeredIds}
            flaggedIds={Array.from(flaggedQuestions)}
            questionIds={questions.map((q) => q.id)}
            onJump={setCurrentIndex}
          />

          <button
            onClick={() => setShowConfirm(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <SendHorizontal size={16} /> Nộp bài
          </button>
        </aside>
      </div>

      {/* Confirm submit modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <div className="flex items-center gap-2 mb-3 text-amber-600">
              <AlertTriangle size={22} />
              <h3 className="text-lg font-semibold">Xác nhận nộp bài</h3>
            </div>
            <div className="space-y-1 mb-5 text-sm text-gray-600">
              <p>✅ Đã trả lời: <strong>{answeredCount}</strong> câu</p>
              {unansweredCount > 0 && (
                <p className="text-amber-600">
                  ⚠️ Chưa trả lời: <strong>{unansweredCount}</strong> câu
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
              >
                Tiếp tục làm
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Xác nhận nộp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
