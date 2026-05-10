"use client";

import { useRouter } from "next/navigation";
import { useExamStore } from "@/store/examStore";
import { ALL_QUESTIONS } from "@/data/questions";
import { Clock, BookOpen, Target, ChevronRight, Trophy, XCircle } from "lucide-react";

export default function MockExamPage() {
  const router = useRouter();
  const { history, startNewExam } = useExamStore();

  const recentHistory = [...history].reverse().slice(0, 3);
  const examCounts = ALL_QUESTIONS.reduce(
    (acc, q) => {
      acc[q.exam] = (acc[q.exam] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const handleStart = () => {
    startNewExam();
    router.push("/mock-exam/exam");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#005B99] text-white py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-2">ISTQB Test Manager</h1>
          <p className="text-blue-100 text-lg">Luyện thi chứng chỉ Test Manager</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* Exam Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-5">Thông tin bài thi</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="flex flex-col items-center p-4 bg-blue-50 rounded-xl">
              <BookOpen className="text-[#005B99] mb-2" size={28} />
              <span className="text-2xl font-bold text-gray-800">40</span>
              <span className="text-sm text-gray-500 text-center">câu hỏi</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-blue-50 rounded-xl">
              <Clock className="text-[#005B99] mb-2" size={28} />
              <span className="text-2xl font-bold text-gray-800">90</span>
              <span className="text-sm text-gray-500 text-center">phút</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-blue-50 rounded-xl">
              <Target className="text-[#005B99] mb-2" size={28} />
              <span className="text-2xl font-bold text-gray-800">65%</span>
              <span className="text-sm text-gray-500 text-center">để đạt</span>
            </div>
          </div>

          {/* Nguồn đề */}
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Nguồn câu hỏi ({ALL_QUESTIONS.length} câu từ 5 đề):</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(examCounts).map(([exam, count]) => (
                <span
                  key={exam}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                >
                  {exam} ({count} câu)
                </span>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6 text-sm text-amber-700">
            💡 Mỗi lần thi sẽ chọn ngẫu nhiên 40 câu khác nhau từ pool câu hỏi.
          </div>

          <button
            onClick={handleStart}
            className="w-full bg-[#005B99] hover:bg-[#004a80] text-white font-semibold py-4 rounded-xl text-lg flex items-center justify-center gap-2 transition-colors"
          >
            Bắt đầu thi thử
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Lịch sử thi */}
        {recentHistory.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Lịch sử thi gần đây</h2>
            <div className="space-y-3">
              {recentHistory.map((entry) => (
                <div
                  key={entry.sessionId}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {entry.score.passed ? (
                      <Trophy size={18} className="text-green-600" />
                    ) : (
                      <XCircle size={18} className="text-red-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {new Date(entry.date).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="text-xs text-gray-500">
                        {entry.score.correct}/{entry.totalQuestions} câu đúng
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-lg font-bold ${
                        entry.score.passed ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {entry.score.percentage}%
                    </span>
                    <p
                      className={`text-xs font-medium ${
                        entry.score.passed ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {entry.score.passed ? "ĐẠT" : "CHƯA ĐẠT"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
