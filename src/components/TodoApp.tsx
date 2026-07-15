import { useMemo, useState } from 'react';
import {
  Plus, Trash2, Check, Search, RefreshCw, LogOut, Download,
  CheckCheck, Square, XCircle, RotateCcw, SlidersHorizontal,
  CalendarDays, ListTodo,
} from 'lucide-react';import { useAuth } from '../context/AuthContext';
import { useTodoData } from '../hooks/useTodoData';
import { supabase } from '../lib/supabase';
import CategoryManager from './CategoryManager';
import StatsBar from './StatsBar';
import CalendarView from './CalendarView';
import { exportCsv } from '../lib/csv';
import type { TodoWithCategory } from '../lib/supabase';

type StatusFilter = 'all' | 'done' | 'undone';
type SortKey = 'newest' | 'oldest' | 'undone-first' | 'done-first';

export default function TodoApp() {
  const { user, signOut } = useAuth();
  const { categories, todos, loading, refresh } = useTodoData(user?.id);

  const [newTitle, setNewTitle] = useState('');
  const [newCategoryId, setNewCategoryId] = useState<string>('');
  const [addError, setAddError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('newest');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  // --- Derived: filtered + sorted todos ---
  const filteredTodos = useMemo(() => {
    let result = [...todos];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }
    if (statusFilter === 'done') result = result.filter((t) => t.is_done);
    if (statusFilter === 'undone') result = result.filter((t) => !t.is_done);

    if (categoryFilter === 'none') {
      result = result.filter((t) => t.category_id === null);
    } else if (categoryFilter !== 'all') {
      result = result.filter((t) => t.category_id === Number(categoryFilter));
    }

    if (selectedDate) {
      result = result.filter((t) => t.created_at.slice(0, 10) === selectedDate);
    }

    switch (sortKey) {
      case 'newest':
        result.sort((a, b) => b.created_at.localeCompare(a.created_at));
        break;
      case 'oldest':
        result.sort((a, b) => a.created_at.localeCompare(b.created_at));
        break;
      case 'undone-first':
        result.sort((a, b) => Number(a.is_done) - Number(b.is_done));
        break;
      case 'done-first':
        result.sort((a, b) => Number(b.is_done) - Number(a.is_done));
        break;
    }
    return result;
  }, [todos, search, statusFilter, categoryFilter, sortKey, selectedDate]);

  // --- Date-specific stats (when a date is selected) ---
  const dateStats = useMemo(() => {
    if (!selectedDate) return null;
    const dayTodos = todos.filter((t) => t.created_at.slice(0, 10) === selectedDate);
    return {
      total: dayTodos.length,
      done: dayTodos.filter((t) => t.is_done).length,
      undone: dayTodos.filter((t) => !t.is_done).length,
    };
  }, [todos, selectedDate]);

  // --- Actions ---
  const handleAdd = async () => {
    const title = newTitle.trim();
    if (!title) return;

    // 중복 미완료 할 일 등록 방지
    const dup = todos.some((t) => !t.is_done && t.title.toLowerCase() === title.toLowerCase());
    if (dup) {
      setAddError('같은 제목의 미완료 할 일이 이미 존재합니다.');
      return;
    }
    setAddError(null);

    const categoryId = newCategoryId ? Number(newCategoryId) : null;
    const { error } = await supabase
      .from('todos')
      .insert({ title, category_id: categoryId, user_id: user?.id });

    if (error) {
      setAddError(error.message);
      return;
    }
    setNewTitle('');
    setNewCategoryId('');
    await refresh();
  };

  const toggleTodo = async (todo: TodoWithCategory) => {
    const { error } = await supabase.from('todos').update({ is_done: !todo.is_done }).eq('id', todo.id);
    if (!error) await refresh();
  };

  const deleteTodo = async (id: string) => {
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (!error) await refresh();
  };

  const bulkComplete = async (done: boolean) => {
    const ids = filteredTodos.map((t) => t.id);
    if (ids.length === 0) return;
    const { error } = await supabase.from('todos').update({ is_done: done }).in('id', ids);
    if (!error) await refresh();
  };

  const bulkDeleteDone = async () => {
    const doneIds = filteredTodos.filter((t) => t.is_done).map((t) => t.id);
    if (doneIds.length === 0) return;
    const { error } = await supabase.from('todos').delete().in('id', doneIds);
    if (!error) await refresh();
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setSortKey('newest');
    setSelectedDate(null);
  };

  const handleExport = () => {
    const name = selectedDate
      ? `todos_${selectedDate}.csv`
      : `todos_${new Date().toISOString().slice(0, 10)}.csv`;
    exportCsv(filteredTodos, name);
  };

  const doneCount = filteredTodos.filter((t) => t.is_done).length;
  const rate = filteredTodos.length > 0 ? Math.round((doneCount / filteredTodos.length) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-[#2f6754] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#191919]">
      <header className="sticky top-0 z-10 border-b border-[#d9d4cc] bg-[#f7f5f1]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2f6754]">
              <Check className="h-5 w-5 text-white" strokeWidth={3} />
            </div>
            <h1 className="font-['Cormorant_Garamond'] text-lg font-semibold tracking-[0.08em]">Todo Flow</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#756f67] sm:inline">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 text-sm text-[#756f67] transition-colors hover:text-[#a54b43]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <StatsBar todos={todos} allTodos={todos} />

        <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-[#756f67]">진행률</span>
            <span className="text-sm font-semibold text-[#2f6754]">{rate}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#f0ede7]">
            <div
              className="h-full rounded-full bg-[#2f6754] transition-all duration-500 ease-out"
              style={{ width: `${rate}%` }}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-[20px] border border-[#d9d4cc] bg-[#f0ede7] p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="새 할 일을 입력하세요"
              className="flex-1 rounded-lg border border-[#d9d4cc] bg-white px-3 py-2.5 text-sm text-[#191919] placeholder-[#756f67] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
            />
            <select
              value={newCategoryId}
              onChange={(e) => setNewCategoryId(e.target.value)}
              className="rounded-lg border border-[#d9d4cc] bg-white px-3 py-2.5 text-sm text-[#191919] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
            >
              <option value="">카테고리 없음</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button
              onClick={handleAdd}
              className="flex items-center justify-center gap-1 rounded-lg border border-[#191919] bg-[#191919] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </div>
          {addError && <p className="text-xs text-[#a54b43]">{addError}</p>}
        </div>

        <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)] space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="할 일 검색..."
                className="w-full rounded-lg border border-[#d9d4cc] bg-white py-2 pl-10 pr-3 text-sm text-[#191919] placeholder-[#756f67] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-lg border border-[#d9d4cc] bg-white px-3 py-2 text-sm text-[#191919] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
            >
              <option value="all">전체</option>
              <option value="done">완료</option>
              <option value="undone">미완료</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[#d9d4cc] bg-white px-3 py-2 text-sm text-[#191919] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
            >
              <option value="all">모든 카테고리</option>
              <option value="none">카테고리 없음</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-lg border border-[#d9d4cc] bg-white px-3 py-2 text-sm text-[#191919] shadow-sm transition-colors focus:border-[#2f6754] focus:outline-none"
            >
              <option value="newest">최신순</option>
              <option value="oldest">오래된순</option>
              <option value="undone-first">미완료 우선</option>
              <option value="done-first">완료 우선</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={refresh} className="flex items-center gap-1 rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] px-3 py-1.5 text-xs text-[#191919] transition-colors hover:bg-[#f0ede7]">
              <RefreshCw className="w-3.5 h-3.5" /> 새로고침
            </button>
            <button onClick={resetFilters} className="flex items-center gap-1 rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] px-3 py-1.5 text-xs text-[#191919] transition-colors hover:bg-[#f0ede7]">
              <RotateCcw className="w-3.5 h-3.5" /> 필터 초기화
            </button>
            <button onClick={() => setShowCalendar((s) => !s)} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs transition-colors ${showCalendar ? 'bg-[#2f6754] text-white' : 'border border-[#d9d4cc] bg-[#f7f5f1] text-[#191919] hover:bg-[#f0ede7]'}`}>
              <CalendarDays className="w-3.5 h-3.5" /> 달력
            </button>
            <button onClick={handleExport} className="flex items-center gap-1 rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] px-3 py-1.5 text-xs text-[#191919] transition-colors hover:bg-[#f0ede7]">
              <Download className="w-3.5 h-3.5" /> CSV 내보내기
            </button>
          </div>

          {/* Bulk actions */}
          <div className="flex flex-wrap gap-2 border-t border-[#d9d4cc] pt-1">
            <button onClick={() => bulkComplete(true)} className="flex items-center gap-1 rounded-lg bg-[#e7f1ec] px-3 py-1.5 text-xs text-[#234c3e] transition-colors hover:bg-[#dcebe2]">
              <CheckCheck className="w-3.5 h-3.5" /> 보이는 항목 모두 완료
            </button>
            <button onClick={() => bulkComplete(false)} className="flex items-center gap-1 rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] px-3 py-1.5 text-xs text-[#191919] transition-colors hover:bg-[#f0ede7]">
              <Square className="w-3.5 h-3.5" /> 모두 완료 해제
            </button>
            <button onClick={bulkDeleteDone} className="flex items-center gap-1 rounded-lg bg-[#f8e8e6] px-3 py-1.5 text-xs text-[#833931] transition-colors hover:bg-[#f2ddd8]">
              <XCircle className="w-3.5 h-3.5" /> 완료 항목 일괄 삭제
            </button>
          </div>
        </div>

        {/* Calendar + Categories sidebar */}
        {showCalendar && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CalendarView todos={todos} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
              <div className="flex items-center gap-2 mb-3">
                <SlidersHorizontal className="w-4 h-4 text-[#756f67]" />
                <h3 className="text-sm font-semibold text-[#191919]">카테고리 관리</h3>
              </div>
              <CategoryManager categories={categories} todos={todos} onCategoriesChange={refresh} />
            </div>
          </div>
        )}

        {/* Always-visible category manager when calendar hidden */}
        {!showCalendar && (
          <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 p-4 shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
            <div className="mb-3 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#756f67]" />
              <h3 className="text-sm font-semibold text-[#191919]">카테고리 관리</h3>
            </div>
            <CategoryManager categories={categories} todos={todos} onCategoriesChange={refresh} />
          </div>
        )}

        {/* Date stats */}
        {dateStats && (
          <div className="flex items-center gap-4 rounded-lg border border-[#d9d4cc] bg-[#f7f5f1] px-4 py-2.5 text-xs text-[#756f67]">
            <span className="font-medium text-[#2f6754]">{selectedDate}</span>
            <span>전체 {dateStats.total}</span>
            <span className="text-[#2f6754]">완료 {dateStats.done}</span>
            <span className="text-[#191919]">미완료 {dateStats.undone}</span>
          </div>
        )}

        {/* Todo list */}
        <div className="space-y-2">
          {filteredTodos.length === 0 ? (
            <div className="rounded-[20px] border border-[#d9d4cc] bg-white/90 py-12 text-center text-[#756f67] shadow-[0_16px_40px_rgba(31,29,25,0.07)]">
              <ListTodo className="mx-auto mb-2 h-10 w-10 opacity-50" />
              <p className="text-sm">표시할 할 일이 없습니다</p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="group flex items-center gap-3 rounded-[20px] border border-[#d9d4cc] bg-white/90 px-4 py-3 shadow-[0_16px_40px_rgba(31,29,25,0.07)] transition-colors hover:border-[#aaa39a]"
              >
                <button
                  onClick={() => toggleTodo(todo)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                    todo.is_done
                      ? 'border-[#2f6754] bg-[#2f6754]'
                      : 'border-[#191919] hover:border-[#2f6754]'
                  }`}
                >
                  {todo.is_done && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm transition-all ${todo.is_done ? 'line-through text-[#756f67]' : 'text-[#191919]'}`}>
                    {todo.title}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="text-xs text-[#756f67]">
                      {new Date(todo.created_at).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-xs ${
                      todo.category
                        ? 'bg-[#f0ede7] text-[#5f574f]'
                        : 'bg-[#faf8f5] text-[#756f67]'
                    }`}>
                      {todo.category?.name ?? '카테고리 없음'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="shrink-0 text-[#756f67] opacity-0 transition-all hover:text-[#a54b43] group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
