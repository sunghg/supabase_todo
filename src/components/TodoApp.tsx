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
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="border-b border-white/5 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <Check className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <h1 className="text-lg font-bold">Todo Flow</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:inline">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Stats */}
        <StatsBar todos={todos} allTodos={todos} />

        {/* Progress bar */}
        <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-300">진행률</span>
            <span className="text-sm text-emerald-400 font-semibold">{rate}%</span>
          </div>
          <div className="h-2.5 bg-slate-700/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${rate}%` }}
            />
          </div>
        </div>

        {/* Add todo */}
        <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="새 할 일을 입력하세요"
              className="flex-1 px-3 py-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
            />
            <select
              value={newCategoryId}
              onChange={(e) => setNewCategoryId(e.target.value)}
              className="px-3 py-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-emerald-400 transition-colors"
            >
              <option value="">카테고리 없음</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button
              onClick={handleAdd}
              className="px-4 py-2.5 bg-emerald-500 text-white rounded-lg font-medium text-sm hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </div>
          {addError && <p className="text-xs text-rose-400">{addError}</p>}
        </div>

        {/* Controls */}
        <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="할 일 검색..."
                className="w-full pl-10 pr-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-emerald-400 transition-colors"
            >
              <option value="all">전체</option>
              <option value="done">완료</option>
              <option value="undone">미완료</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-emerald-400 transition-colors"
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
              className="px-3 py-2 bg-slate-900/50 border border-white/10 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-emerald-400 transition-colors"
            >
              <option value="newest">최신순</option>
              <option value="oldest">오래된순</option>
              <option value="undone-first">미완료 우선</option>
              <option value="done-first">완료 우선</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={refresh} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-700/40 hover:bg-slate-700/70 rounded-lg text-slate-300 transition-colors">
              <RefreshCw className="w-3.5 h-3.5" /> 새로고침
            </button>
            <button onClick={resetFilters} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-700/40 hover:bg-slate-700/70 rounded-lg text-slate-300 transition-colors">
              <RotateCcw className="w-3.5 h-3.5" /> 필터 초기화
            </button>
            <button onClick={() => setShowCalendar((s) => !s)} className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${showCalendar ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/40 hover:bg-slate-700/70 text-slate-300'}`}>
              <CalendarDays className="w-3.5 h-3.5" /> 달력
            </button>
            <button onClick={handleExport} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-700/40 hover:bg-slate-700/70 rounded-lg text-slate-300 transition-colors">
              <Download className="w-3.5 h-3.5" /> CSV 내보내기
            </button>
          </div>

          {/* Bulk actions */}
          <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5">
            <button onClick={() => bulkComplete(true)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-colors">
              <CheckCheck className="w-3.5 h-3.5" /> 보이는 항목 모두 완료
            </button>
            <button onClick={() => bulkComplete(false)} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-700/40 hover:bg-slate-700/70 text-slate-300 rounded-lg transition-colors">
              <Square className="w-3.5 h-3.5" /> 모두 완료 해제
            </button>
            <button onClick={bulkDeleteDone} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors">
              <XCircle className="w-3.5 h-3.5" /> 완료 항목 일괄 삭제
            </button>
          </div>
        </div>

        {/* Calendar + Categories sidebar */}
        {showCalendar && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CalendarView todos={todos} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">카테고리 관리</h3>
              </div>
              <CategoryManager categories={categories} todos={todos} onCategoriesChange={refresh} />
            </div>
          </div>
        )}

        {/* Always-visible category manager when calendar hidden */}
        {!showCalendar && (
          <div className="bg-slate-800/40 border border-white/5 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-white">카테고리 관리</h3>
            </div>
            <CategoryManager categories={categories} todos={todos} onCategoriesChange={refresh} />
          </div>
        )}

        {/* Date stats */}
        {dateStats && (
          <div className="flex items-center gap-4 text-xs text-slate-400 bg-amber-500/5 border border-amber-500/10 rounded-lg px-4 py-2.5">
            <span className="font-medium text-amber-400">{selectedDate}</span>
            <span>전체 {dateStats.total}</span>
            <span className="text-emerald-400">완료 {dateStats.done}</span>
            <span className="text-slate-300">미완료 {dateStats.undone}</span>
          </div>
        )}

        {/* Todo list */}
        <div className="space-y-2">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <ListTodo className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">표시할 할 일이 없습니다</p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="group flex items-center gap-3 bg-slate-800/40 border border-white/5 rounded-xl px-4 py-3 hover:border-white/10 transition-colors"
              >
                <button
                  onClick={() => toggleTodo(todo)}
                  className={`shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    todo.is_done
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-slate-600 hover:border-emerald-400'
                  }`}
                >
                  {todo.is_done && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm transition-all ${todo.is_done ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                    {todo.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500">
                      {new Date(todo.created_at).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      todo.category
                        ? 'bg-slate-700/50 text-slate-300'
                        : 'bg-slate-800 text-slate-500'
                    }`}>
                      {todo.category?.name ?? '카테고리 없음'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all shrink-0"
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
