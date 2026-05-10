"use client";

import { useEffect, useRef } from "react";
import { formatTime } from "@/lib/examUtils";
import { Clock } from "lucide-react";

type Props = {
  timeLimit: number;
  startTime: number;
  onTimeUp: () => void;
  paused?: boolean;
};

export default function ExamTimer({ timeLimit, startTime, onTimeUp, paused }: Props) {
  const callbackRef = useRef(onTimeUp);
  callbackRef.current = onTimeUp;

  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const remaining = Math.max(0, timeLimit - elapsed);

  useEffect(() => {
    if (paused || remaining <= 0) return;
    const interval = setInterval(() => {
      const e = Math.floor((Date.now() - startTime) / 1000);
      const r = Math.max(0, timeLimit - e);
      if (r <= 0) {
        clearInterval(interval);
        callbackRef.current();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLimit, startTime, paused, remaining]);

  const isWarning = remaining <= 20 * 60 && remaining > 10 * 60;
  const isDanger = remaining <= 10 * 60;

  const colorClass = isDanger
    ? "text-red-600"
    : isWarning
    ? "text-orange-500"
    : "text-gray-700";

  return (
    <div className={`flex items-center gap-1.5 font-mono font-semibold text-lg ${colorClass}`}>
      <Clock
        size={18}
        className={isDanger ? "animate-pulse" : ""}
      />
      <span className={isDanger ? "animate-pulse" : ""}>
        {/* Force re-render every second */}
        <TimerDisplay timeLimit={timeLimit} startTime={startTime} />
      </span>
    </div>
  );
}

function TimerDisplay({ timeLimit, startTime }: { timeLimit: number; startTime: number }) {
  const rafRef = useRef<number>(0);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, timeLimit - elapsed);
      if (spanRef.current) {
        spanRef.current.textContent = formatTime(remaining);
      }
      rafRef.current = window.setTimeout(update, 500);
    };
    update();
    return () => clearTimeout(rafRef.current);
  }, [timeLimit, startTime]);

  const initial = Math.max(0, timeLimit - Math.floor((Date.now() - startTime) / 1000));
  return <span ref={spanRef}>{formatTime(initial)}</span>;
}
