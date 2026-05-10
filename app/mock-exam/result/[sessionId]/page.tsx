"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useExamStore } from "@/store/examStore";
import QuestionCard from "@/components/exam/QuestionCard";
import {
  Trophy,
  XCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Home,
  Eye,
  EyeOff,
  Clock,
} from "lucide-react";
import { formatTime } from "@/lib/examUtils";

export default function ResultPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;

  const { currentSession, startNewExam } = useExamStore();
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [expandedWrong, setExpandedWrong] = useState<Set<string>>(new Set());

  const session = currentSession?.sessionId === sessionId ? currentSession : null;

  useEffect(() => {
    if (!session || !session.score) {
      router.replace("/mock-exam");
    }
  }, [session, router]);

  if (!session?.score) return null;

  const { score, questions, answers, status } = session;
  const wrongQuestions = questions.filter((q) => {
    const a = answers[q.id];
    return !a || a.selected.length === 0 || !a.isCorrect;
  });

  const handleRetake = () => {
    startNewExam();
    router.push("/mock-exam/exam");
  };

  const toggleExpandWrong = (id: string) => {
    setExpandedWrong((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const PassBadge = score.passed ? (
    <div className="flex flex-col items-center gap-1">
      <Trophy size={48} className="text-green-500" />
      <span className="text-3xl font-bold text-green-600">ĐẠT</span>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-1">
      <XCircle size={48} className="text-red-500" />
      <span className="text-3xl font-bold text-red-500">CHƯA ĐẠT</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className={`py-10 px-4 text-white text-center ${
          score.passed
            ? "bg-gradient-to-b from-green-600 to-green-500"
            : "bg-gradient-to-b from-red-600 to-red-500"
        }`}
      >
        <div className="max-w-2xl mx-auto">
          {PassBadge}
          <p className="text-4xl font-bold mt-3">
            {score.percentage}%
          </p>
          <p className="text-white/80 mt-1 text-lg">
            {score.earnedPoints} / {score.maxPoints} điểm
          </p>
          <p className="text-white/70 text-sm mt-1">
            Ngưỡng đạt: 65%
          </p>
          {status === "timeout" && (
            <p className="text-white/80 text-sm mt-2 bg-white/10 rounded-full px-3 py-1 inline-block">
              ⏰ Hết giờ — bài thi đã tự động nộp
            </p>
          )}
          <div className="flex items-center justify-center gap-1.5 mt-3 text-white/80 text-sm">
            <Clock size={14} />
            <span>Thời gian làm: {formatTime(score.timeUsed)}</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Câu đúng", value: score.correct, color: "text-green-600" },
            { label: "Câu sai", value: score.wrong, color: "text-red-500" },
            { label: "Bỏ qua", value: score.skipped, color: "text-gray-500" },
            { label: "Tổng câu", value: score.totalQuestions, color: "text-[#005B99]" },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white rounded-xl border border-gray-200 p-4 text-center"
            >
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Breakdown by exam */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Kết quả theo đề</h3>
          <div className="space-y-3">
            {score.byExam.map((row) => (
              <div key={row.exam}>
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="font-medium text-gray-700">{row.exam}</span>
                  <span className="text-gray-500">
                    {row.earnedPoints}/{row.maxPoints} điểm ({row.correct}/{row.total} câu)
                  </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      row.percentage >= 65 ? "bg-green-500" : "bg-red-400"
                    }`}
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>
                <div className="text-right text-xs text-gray-500 mt-0.5">
                  {row.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breakdown by K-Level */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Kết quả theo K-Level</h3>
          <div className="space-y-2">
            {score.byKLevel.map((row) => (
              <div key={row.level} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-gray-600 font-medium">
                  K{row.level}{" "}
                  <span className="text-gray-400 font-normal">
                    ({row.level === 1 || row.level === 2 ? "1pt" : row.level === 3 ? "2pt" : "3pt"})
                  </span>
                </span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#005B99] rounded-full"
                    style={{
                      width: row.total > 0
                        ? `${Math.round((row.correct / row.total) * 100)}%`
                        : "0%",
                    }}
                  />
                </div>
                <span className="text-gray-500 w-20 text-right">
                  {row.correct}/{row.total} câu
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Wrong questions review */}
        {wrongQuestions.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-800 mb-1">
              Câu trả lời sai / bỏ qua ({wrongQuestions.length} câu)
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Nhấn vào từng câu để xem đáp án đúng
            </p>
            <div className="space-y-2">
              {wrongQuestions.map((q, i) => {
                const isExpanded = expandedWrong.has(q.id);
                const userAns = answers[q.id]?.selected ?? [];
                const isSkipped = userAns.length === 0;

                return (
                  <div
                    key={q.id}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() => toggleExpandWrong(q.id)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`flex-shrink-0 w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold ${
                            isSkipped
                              ? "bg-gray-300 text-gray-600"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {isSkipped ? "–" : "✗"}
                        </span>
                        <span className="text-sm font-medium text-gray-700 truncate">
                          Câu {questions.indexOf(q) + 1} — {q.exam}
                          {isSkipped ? " (bỏ qua)" : ""}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp size={16} className="text-gray-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="p-4 border-t border-gray-200">
                        <QuestionCard
                          question={q}
                          index={questions.indexOf(q)}
                          total={questions.length}
                          selectedKeys={userAns}
                          isFlagged={false}
                          onToggleAnswer={() => {}}
                          onToggleFlag={() => {}}
                          showAnswer={true}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Show all questions toggle */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <button
            onClick={() => setShowAllQuestions((v) => !v)}
            className="flex items-center gap-2 text-[#005B99] font-medium text-sm"
          >
            {showAllQuestions ? <EyeOff size={16} /> : <Eye size={16} />}
            {showAllQuestions ? "Ẩn tất cả câu hỏi" : "Xem tất cả 40 câu + đáp án"}
          </button>

          {showAllQuestions && (
            <div className="mt-4 space-y-4">
              {questions.map((q, i) => (
                <div key={q.id} className={answers[q.id]?.isCorrect ? "opacity-80" : ""}>
                  <QuestionCard
                    question={q}
                    index={i}
                    total={questions.length}
                    selectedKeys={answers[q.id]?.selected ?? []}
                    isFlagged={false}
                    onToggleAnswer={() => {}}
                    onToggleFlag={() => {}}
                    showAnswer={true}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pb-8">
          <button
            onClick={handleRetake}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#005B99] hover:bg-[#004a80] text-white rounded-xl font-semibold transition-colors"
          >
            <RotateCcw size={18} /> Thi lại (câu mới)
          </button>
          <button
            onClick={() => router.push("/mock-exam")}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            <Home size={18} /> Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}
