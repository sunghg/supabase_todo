import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TodoWithCategory } from '../lib/supabase';

type Props = {
  todos: TodoWithCategory[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MONTHS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function toDateStr(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CalendarView({ todos, selectedDate, onSelectDate }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startWeekday = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const todayStr = toDateStr(today);

  // Group todos by date
  const byDate = new Map<string, { total: number; done: number }>();
  for (const t of todos) {
    const d = t.created_at.slice(0, 10);
    const entry = byDate.get(d) ?? { total: 0, done: 0 };
    entry.total++;
    if (t.is_done) entry.done++;
    byDate.set(d, entry);
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] p-1.5 text-[#191919] transition-colors hover:bg-[#f0ede7]">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h3 className="text-sm font-semibold text-[#191919]">
          {viewYear}년 {MONTHS[viewMonth]}
        </h3>
        <button onClick={nextMonth} className="rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] p-1.5 text-[#191919] transition-colors hover:bg-[#f0ede7]">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-xs font-medium text-[#756f67] py-1">{w}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} />;
          const dateStr = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
          const info = byDate.get(dateStr);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          const allDone = info && info.total > 0 && info.total === info.done;
          const hasSome = info && info.total > 0;

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(isSelected ? null : dateStr)}
              className={`relative aspect-square rounded-lg border border-transparent text-xs flex flex-col items-center justify-center transition-all ${
                isSelected
                  ? 'bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/30'
                  : allDone
                  ? 'bg-emerald-500/15 text-[#2f6754] hover:bg-emerald-500/25'
                  : hasSome
                  ? 'bg-[#f7f5f1] text-[#191919] hover:bg-[#e7ede8]'
                  : 'bg-white text-[#756f67] hover:bg-[#f0ede7]'
              } ${isToday && !isSelected ? 'ring-1 ring-emerald-400/50' : ''}`}
            >
              <span>{day}</span>
              {hasSome && !isSelected && (
                <span className={`absolute bottom-1 w-1 h-1 rounded-full ${allDone ? 'bg-emerald-400' : 'bg-[#756f67]'}`} />
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-[#756f67]">선택: {selectedDate}</span>
          <button
            onClick={() => onSelectDate(null)}
            className="text-xs text-[#2f6754] hover:text-[#1e4d35]"
          >
            날짜 해제
          </button>
        </div>
      )}
    </div>
  );
}
