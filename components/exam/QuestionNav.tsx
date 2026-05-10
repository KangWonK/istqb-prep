type Props = {
  total: number;
  current: number;
  answeredIds: string[];
  flaggedIds: string[];
  questionIds: string[];
  onJump: (index: number) => void;
};

export default function QuestionNav({
  total,
  current,
  answeredIds,
  flaggedIds,
  questionIds,
  onJump,
}: Props) {
  const answeredSet = new Set(answeredIds);
  const flaggedSet = new Set(flaggedIds);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Điều hướng câu hỏi
      </p>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-[#005B99] inline-block" /> Đã làm
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-yellow-400 inline-block" /> Đánh dấu
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-200 inline-block" /> Chưa làm
        </span>
      </div>

      <div className="grid grid-cols-8 gap-1">
        {Array.from({ length: total }, (_, i) => {
          const id = questionIds[i];
          const isAnswered = answeredSet.has(id);
          const isFlagged = flaggedSet.has(id);
          const isCurrent = i === current;

          let bg = "bg-gray-100 text-gray-600";
          if (isAnswered) bg = "bg-[#005B99] text-white";
          if (isFlagged) bg = "bg-yellow-400 text-white";
          if (isCurrent)
            bg = isAnswered
              ? "bg-[#003f6b] text-white ring-2 ring-offset-1 ring-[#005B99]"
              : isFlagged
              ? "bg-yellow-500 text-white ring-2 ring-offset-1 ring-yellow-400"
              : "bg-gray-300 text-gray-800 ring-2 ring-offset-1 ring-gray-400";

          return (
            <button
              key={i}
              onClick={() => onJump(i)}
              className={`h-7 w-full rounded text-xs font-medium transition-all ${bg} hover:opacity-80`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
