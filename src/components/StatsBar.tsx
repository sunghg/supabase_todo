import { CheckCircle2, Circle, TrendingUp, CalendarCheck } from 'lucide-react';
import type { TodoWithCategory } from '../lib/supabase';

type Props = {
  todos: TodoWithCategory[];
  allTodos: TodoWithCategory[];
};

export default function StatsBar({ todos, allTodos }: Props) {
  const total = todos.length;
  const done = todos.filter((t) => t.is_done).length;
  const rate = total > 0 ? Math.round((done / total) * 100) : 0;

  // "모든 할 일을 완료한 날짜 수" - based on all todos
  const fullyCompletedDates = (() => {
    const byDate = new Map<string, { total: number; done: number }>();
    for (const t of allTodos) {
      const d = t.created_at.slice(0, 10);
      const entry = byDate.get(d) ?? { total: 0, done: 0 };
      entry.total++;
      if (t.is_done) entry.done++;
      byDate.set(d, entry);
    }
    let count = 0;
    for (const v of byDate.values()) {
      if (v.total > 0 && v.total === v.done) count++;
    }
    return count;
  })();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
        <div className="flex items-center gap-2 text-[#756f67] mb-1">
          <Circle className="w-4 h-4" />
          <span className="text-xs font-medium">전체</span>
        </div>
        <p className="text-2xl font-bold text-[#191919]">{total}</p>
      </div>
      <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
        <div className="flex items-center gap-2 text-[#756f67] mb-1">
          <CheckCircle2 className="w-4 h-4 text-[#2f6754]" />
          <span className="text-xs font-medium">완료</span>
        </div>
        <p className="text-2xl font-bold text-[#2f6754]">{done}</p>
      </div>
      <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
        <div className="flex items-center gap-2 text-[#756f67] mb-1">
          <TrendingUp className="w-4 h-4 text-[#2f6754]" />
          <span className="text-xs font-medium">완료율</span>
        </div>
        <p className="text-2xl font-bold text-[#2f6754]">{rate}%</p>
      </div>
      <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
        <div className="flex items-center gap-2 text-[#756f67] mb-1">
          <CalendarCheck className="w-4 h-4 text-[#d2991b]" />
          <span className="text-xs font-medium">완료한 날</span>
        </div>
        <p className="text-2xl font-bold text-[#d2991b]">{fullyCompletedDates}</p>
      </div>
    </div>
  );
}
