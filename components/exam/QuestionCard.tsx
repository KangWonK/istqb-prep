"use client";

import { Question } from "@/types/exam";
import { Flag } from "lucide-react";

type Props = {
  question: Question;
  index: number;
  total: number;
  selectedKeys: string[];
  isFlagged: boolean;
  onToggleAnswer: (key: string) => void;
  onToggleFlag: () => void;
  showAnswer?: boolean; // for review mode
};

export default function QuestionCard({
  question,
  index,
  total,
  selectedKeys,
  isFlagged,
  onToggleAnswer,
  onToggleFlag,
  showAnswer = false,
}: Props) {
  const selectedSet = new Set(selectedKeys);

  const getOptionStyle = (key: string) => {
    if (!showAnswer) {
      if (selectedSet.has(key)) {
        return "border-[#005B99] bg-blue-50 text-blue-900";
      }
      return "border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50";
    }

    // Review mode
    const isCorrect = question.correctAnswers.includes(key);
    const isSelected = selectedSet.has(key);

    if (isCorrect && isSelected) return "border-green-500 bg-green-50 text-green-900";
    if (isCorrect && !isSelected) return "border-green-400 bg-green-50 text-green-700";
    if (!isCorrect && isSelected) return "border-red-400 bg-red-50 text-red-700";
    return "border-gray-200 bg-white text-gray-500";
  };

  const getOptionIcon = (key: string) => {
    if (!showAnswer) return null;
    const isCorrect = question.correctAnswers.includes(key);
    const isSelected = selectedSet.has(key);
    if (isCorrect) return <span className="text-green-600 font-bold ml-auto flex-shrink-0">✓</span>;
    if (!isCorrect && isSelected)
      return <span className="text-red-500 font-bold ml-auto flex-shrink-0">✗</span>;
    return null;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-gray-600">
            Câu {index + 1}/{total}
          </span>
          <span className="px-2 py-0.5 bg-blue-100 text-[#005B99] text-xs rounded-full font-medium">
            {question.exam}
          </span>
          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
            K{question.kLevel} · {question.credits} điểm
          </span>
          {question.isMultiple && (
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
              Nhiều đáp án
            </span>
          )}
        </div>
        <button
          onClick={onToggleFlag}
          className={`flex-shrink-0 p-1.5 rounded-lg transition-colors ${
            isFlagged
              ? "bg-yellow-100 text-yellow-600"
              : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          }`}
          title="Đánh dấu xem lại"
        >
          <Flag size={16} />
        </button>
      </div>

      {/* Question text */}
      <div className="mb-5">
        {question.question.split("\n").map((line, i) => {
          if (line.startsWith("|")) {
            return (
              <pre key={i} className="text-xs bg-gray-50 border border-gray-200 rounded p-2 my-1 overflow-x-auto whitespace-pre-wrap font-mono">
                {line}
              </pre>
            );
          }
          if (line.startsWith("-")) {
            return (
              <li key={i} className="text-gray-800 ml-4 text-sm leading-relaxed list-disc">
                {line.slice(1).trim()}
              </li>
            );
          }
          return line ? (
            <p key={i} className="text-gray-800 text-sm leading-relaxed mb-1">
              {line}
            </p>
          ) : (
            <br key={i} />
          );
        })}
      </div>

      {/* Options */}
      <div className="space-y-2">
        {question.options.map((opt) => {
          const type = question.isMultiple ? "checkbox" : "radio";
          const isSelected = selectedSet.has(opt.key);

          return (
            <label
              key={opt.key}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all select-none ${getOptionStyle(opt.key)}`}
            >
              <input
                type={type}
                checked={isSelected}
                disabled={showAnswer}
                onChange={() => {
                  if (!showAnswer) onToggleAnswer(opt.key);
                }}
                className="mt-0.5 flex-shrink-0 w-4 h-4 accent-[#005B99] cursor-pointer"
              />
              <span className="text-sm leading-relaxed flex-1">
                <strong className="font-semibold uppercase">{opt.key}.</strong>{" "}
                {opt.text}
              </span>
              {getOptionIcon(opt.key)}
            </label>
          );
        })}
      </div>

      {/* Show correct answer hint in review mode */}
      {showAnswer && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          <strong>Đáp án đúng:</strong>{" "}
          {question.correctAnswers.map((k) => k.toUpperCase()).join(", ")}
        </div>
      )}
    </div>
  );
}
