type Props = {
  answered: number;
  total: number;
};

export default function ProgressBar({ answered, total }: Props) {
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="bg-[#005B99] h-2 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm text-gray-600 whitespace-nowrap font-medium">
        {answered}/{total} câu
      </span>
    </div>
  );
}
